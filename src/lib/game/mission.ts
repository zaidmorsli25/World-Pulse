/**
 * Today's mission: one guided session a day that fits the time the player committed to.
 * The plan is built once per day on the server and saved with the player, so leaving and coming
 * back resumes at the exact step. A typical 5-minute plan:
 *   review a few due cards, learn the day's biggest story, find its countries on the map,
 *   learn a second story, solve one analyst challenge, collect the reward.
 * Every step reuses an existing system (intel cards, news lessons, drills, Academy lessons), so
 * finishing a step also counts toward the dossier, daily missions and desk mastery, once.
 */
import countries from "@/data/generated/countries.json";
import type { Challenge } from "@/data/challenges";
import { seeded, shuffled } from "../learn/newsLesson";
import type { Confidence, DailyMission, LedgerEntry, LessonDepth, MissionStep, NewsEvent, PlayerState } from "../types";
import { LESSON_DEPTHS } from "../types";
import { calibrate, career, countryTally, DRILLS, dueCards, logWeek, streakMultiplier, syncMission, tally, addDeskXp } from "./career";
import { DESKS_BY_ID, deskOf, type DeskId } from "./desks";
import { dayKey, entry, GameError, settle, type EngineResult } from "./engine";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const noEvents = () => ({ achievements: [] as string[], coins: 0, xp: 0 });

export interface Commitment {
  minutes: number;
  name: string;
  blurb: string;
  reviews: number;
  /** depth of each story step, in order */
  stories: LessonDepth[];
  /** countries in the map step (0 = no map step) */
  map: number;
  lesson: boolean;
  drill: boolean;
}

export const COMMITMENTS: Commitment[] = [
  { minutes: 3, name: "Casual", blurb: "1 story and a challenge", reviews: 3, stories: ["quick"], map: 0, lesson: false, drill: false },
  { minutes: 5, name: "Regular", blurb: "2 stories, the map and a challenge", reviews: 4, stories: ["quick", "quick"], map: 3, lesson: false, drill: false },
  { minutes: 10, name: "Serious", blurb: "3 stories, one in depth", reviews: 6, stories: ["standard", "quick", "quick"], map: 4, lesson: false, drill: false },
  { minutes: 15, name: "Dedicated", blurb: "2 stories in depth and an Academy lesson", reviews: 8, stories: ["standard", "standard"], map: 5, lesson: true, drill: false },
  { minutes: 20, name: "Expert", blurb: "The full workout, with a drill", reviews: 10, stories: ["standard", "standard", "quick"], map: 5, lesson: true, drill: true },
];
export const DEFAULT_MINUTES = 5;
export const commitmentFor = (minutes?: number) => COMMITMENTS.find((c) => c.minutes === minutes) ?? COMMITMENTS.find((c) => c.minutes === DEFAULT_MINUTES)!;

/** Seconds each kind of step usually takes (measured in play-testing), for the time-left estimate. */
export function stepSeconds(s: MissionStep): number {
  switch (s.kind) {
    case "review":
      return 8 * s.cards.length;
    case "story":
      return s.depth === "quick" ? 85 : s.depth === "standard" ? 190 : 360;
    case "map":
      return 12 * s.countries.length;
    case "challenge":
      return 60;
    case "lesson":
      return 300;
    case "drill":
      return 75;
  }
}
export const missionSecondsLeft = (m: DailyMission) => m.steps.filter((s) => !s.done).reduce((n, s) => n + stepSeconds(s), 0) + (m.claimed ? 0 : 10);

export const missionReward = (minutes: number) => ({ coins: 20 + 6 * minutes, xp: 15 + 4 * minutes });
export const CHALLENGE_REWARD = { coins: 15, xp: 12, tryXp: 4 };
export const MAP_XP_EACH = 3;

export interface MissionContext {
  /** stories on the world map right now */
  events: NewsEvent[];
  challenges: Challenge[];
  /** the next Academy lesson the player can take, if any */
  nextLesson: (p: PlayerState) => { id: string; title: string } | null;
}

interface CountryRow {
  id: string;
  region: string | null;
  independent?: boolean;
  unMember?: boolean;
}
const MAPPABLE = (countries as CountryRow[]).filter((c) => c.independent !== false && c.unMember !== false);
const MAPPABLE_IDS = new Set(MAPPABLE.map((c) => c.id));

const depthRank = (d?: LessonDepth) => (d ? LESSON_DEPTHS.indexOf(d) : -1);

/** Stories for the mission: unread first, ranked by importance with a lift for the player's interests. */
function pickStories(p: PlayerState, events: NewsEvent[], want: LessonDepth[], taken: Set<string>): Extract<MissionStep, { kind: "story" }>[] {
  const interests = new Set(p.career?.prefs?.interests ?? []);
  const score = (e: NewsEvent) => e.importance.score + (interests.has(deskOf(e.category)) ? 14 : 0);
  const fresh = events.filter((e) => !p.quizRecords[e.quizId] && !taken.has(e.id)).sort((a, b) => score(b) - score(a));
  // stories read only in brief can be picked up again at the next depth
  const deeper = events.filter((e) => p.quizRecords[e.quizId]?.partial && !taken.has(e.id)).sort((a, b) => score(b) - score(a));
  const out: Extract<MissionStep, { kind: "story" }>[] = [];
  for (const depth of want) {
    const e = fresh.shift();
    if (e) {
      out.push({ kind: "story", eventId: e.id, quizId: e.quizId, title: e.title, depth, done: false });
      continue;
    }
    const d = deeper.shift();
    if (!d) break;
    const next = LESSON_DEPTHS[Math.min(2, depthRank(p.quizRecords[d.quizId].depth ?? "quick") + 1)];
    out.push({ kind: "story", eventId: d.id, quizId: d.quizId, title: d.title, depth: next, done: false });
  }
  return out;
}

function pickChallenge(p: PlayerState, pool: Challenge[], prefer: DeskId[], avoid: Set<string>, rnd: () => number): Challenge | null {
  const seen = p.career?.challenges ?? {};
  const open = pool.filter((c) => !(c.id in seen) && !avoid.has(c.id));
  // then the ones missed before, so mistakes come back
  const missed = pool.filter((c) => seen[c.id] === 0 && !avoid.has(c.id));
  const from = open.length ? open : missed.length ? missed : pool.filter((c) => !avoid.has(c.id));
  if (!from.length) return null;
  const liked = from.filter((c) => prefer.includes(c.desk));
  const list = liked.length ? liked : from;
  return list[Math.floor(rnd() * list.length)];
}

function pickMapCountries(p: PlayerState, stories: NewsEvent[], n: number, rnd: () => number): string[] {
  if (n <= 0) return [];
  const out: string[] = [];
  for (const e of stories) for (const id of e.countries) if (MAPPABLE_IDS.has(id) && !out.includes(id) && out.length < Math.min(n, 3)) out.push(id);
  // fill with countries the player has not shown they can find yet
  const known = p.career?.countries ?? {};
  const weak = shuffled(MAPPABLE.filter((c) => !out.includes(c.id) && !(known[c.id]?.geo?.r ?? 0)), rnd);
  for (const c of weak) if (out.length < n) out.push(c.id);
  return out;
}

/** Builds today's plan for the player's commitment. */
export function buildMission(p: PlayerState, ctx: MissionContext, minutes: number, now: Date): DailyMission {
  const plan = commitmentFor(minutes);
  const day = dayKey(now);
  const rnd = seeded(`mission:${p.userId}:${day}`);
  const steps: MissionStep[] = [];
  const due = dueCards(p, now).slice(0, plan.reviews);
  if (due.length) steps.push({ kind: "review", cards: due, done: false });
  const stories = pickStories(p, ctx.events, plan.stories, new Set());
  const storyEvents = stories.map((s) => ctx.events.find((e) => e.id === s.eventId)!).filter(Boolean);
  const prefer = [...storyEvents.map((e) => deskOf(e.category)), ...((p.career?.prefs?.interests ?? []) as DeskId[])];
  const used = new Set<string>();
  const challenge = () => {
    const c = pickChallenge(p, ctx.challenges, prefer, used, rnd);
    if (!c) return;
    used.add(c.id);
    steps.push({ kind: "challenge", id: c.id, done: false });
  };
  if (stories[0]) steps.push(stories[0]);
  const map = pickMapCountries(p, storyEvents, plan.map, rnd);
  if (map.length) steps.push({ kind: "map", countries: map, done: false });
  for (const s of stories.slice(1)) steps.push(s);
  challenge();
  // a thin news day still gets a full session: challenges stand in for missing stories
  for (let i = stories.length; i < plan.stories.length; i++) challenge();
  if (plan.lesson) {
    const l = ctx.nextLesson(p);
    if (l) steps.push({ kind: "lesson", lessonId: l.id, title: l.title, done: false });
  }
  if (plan.drill) {
    const d = DRILLS[Math.floor(rnd() * DRILLS.length)];
    steps.push({ kind: "drill", drillId: d.id, done: false });
  }
  return { day, minutes: plan.minutes, steps, startedAt: now.toISOString() };
}

/**
 * Makes sure the player has a mission for today (building it if needed) and that its unfinished
 * story steps still point at stories on the map. Changing the commitment rebuilds the plan only
 * while nothing has been done yet; after that the new commitment starts tomorrow.
 */
export function ensureMission(p: PlayerState, ctx: MissionContext, minutes: number | undefined, now: Date): EngineResult {
  const s = clone(p);
  const c = career(s, now);
  const day = dayKey(now);
  if (minutes !== undefined) {
    if (!COMMITMENTS.some((k) => k.minutes === minutes)) throw new GameError("bad_commitment", "Pick 3, 5, 10, 15 or 20 minutes.");
    c.prefs = { ...c.prefs, minutes };
  }
  const want = c.prefs?.minutes ?? DEFAULT_MINUTES;
  const cur = c.mission?.day === day ? c.mission : null;
  if (!cur || (cur.minutes !== want && !cur.claimed && !cur.steps.some((x) => x.done))) {
    c.mission = buildMission(s, ctx, want, now);
  } else if (!cur.claimed) {
    // swap out stories that left the map since the plan was made
    const live = new Set(ctx.events.map((e) => e.id));
    const taken = new Set(cur.steps.flatMap((x) => (x.kind === "story" ? [x.eventId] : [])));
    cur.steps = cur.steps.flatMap((x): MissionStep[] => {
      if (x.kind !== "story" || x.done || live.has(x.eventId)) return [x];
      const [swap] = pickStories(s, ctx.events, [x.depth], taken);
      if (swap) taken.add(swap.eventId);
      return swap ? [swap] : [];
    });
  }
  syncMission(s, now);
  if (JSON.stringify(s.career) === JSON.stringify(p.career)) return { state: p, ledger: [], events: noEvents() };
  return settle(p, s, [], now);
}

function stepAt<K extends MissionStep["kind"]>(c: ReturnType<typeof career>, day: string, kind: K, match: (s: Extract<MissionStep, { kind: K }>) => boolean) {
  if (c.mission?.day !== day) return null;
  return (c.mission.steps.find((s) => s.kind === kind && !s.done && match(s as Extract<MissionStep, { kind: K }>)) as Extract<MissionStep, { kind: K }> | undefined) ?? null;
}

/** The map step: the player was asked to find each country; `found` says which they got first try. */
export function finishMissionMap(p: PlayerState, found: Record<string, boolean>, now: Date): EngineResult & { xp: number; right: number; total: number } {
  const s = clone(p);
  const c = career(s, now);
  const step = stepAt(c, dayKey(now), "map", () => true);
  if (!step) throw new GameError("no_step", "That step is already done.");
  let right = 0;
  for (const id of step.countries) {
    const ok = found[id] === true;
    if (ok) right += 1;
    countryTally(c, id, "geo", ok);
    tally(c, "geo", ok);
  }
  step.done = true;
  step.score = right;
  const xp = right * MAP_XP_EACH;
  s.xp += xp;
  addDeskXp(s, "diplomacy", xp, now);
  logWeek(s, now, { xp, right, answered: step.countries.length });
  const ledger: LedgerEntry[] = [entry(s.userId, "practice", 0, xp, "mission-map", `Map challenge ${right}/${step.countries.length}`, now)];
  return { ...settle(p, s, ledger, now), xp, right, total: step.countries.length };
}

/** Answers an analyst challenge. The first answer is the one that counts; later tries are practice. */
export function answerChallenge(p: PlayerState, ch: Challenge, choice: number, confidence: Confidence | undefined, now: Date): EngineResult & { correct: boolean; answer: number; why: string; concept: string; coins: number; xp: number; first: boolean } {
  if (!Number.isInteger(choice) || choice < 0 || choice >= ch.choices.length) throw new GameError("bad_choice", "Invalid choice.");
  const s = clone(p);
  const c = career(s, now);
  const seen = (c.challenges ??= {});
  const first = !(ch.id in seen);
  const correct = choice === ch.answer;
  let coins = 0;
  let xp = 0;
  const improved = seen[ch.id] === 0 && correct;
  if (first) {
    seen[ch.id] = correct ? 1 : 0;
    coins = correct ? CHALLENGE_REWARD.coins : 0;
    xp = correct ? CHALLENGE_REWARD.xp : CHALLENGE_REWARD.tryXp;
    tally(c, ch.desk, correct);
    tally(c, "critical", correct);
    if (confidence) calibrate(c, confidence, correct);
  } else if (improved) {
    // getting a missed challenge right later still shows learning
    seen[ch.id] = 1;
    xp = CHALLENGE_REWARD.tryXp;
  }
  const step = stepAt(c, dayKey(now), "challenge", (x) => x.id === ch.id);
  if (step) {
    step.done = true;
    step.correct = correct;
  }
  const ledger: LedgerEntry[] = [];
  if (coins || xp) {
    s.coins += coins;
    s.xp += xp;
    addDeskXp(s, ch.desk, xp, now);
    logWeek(s, now, { xp, right: correct ? 1 : 0, answered: first ? 1 : 0 });
    ledger.push(entry(s.userId, "challenge", coins, xp, ch.id, `Analyst challenge: ${ch.concept}`, now));
  }
  const settled = first || improved || step ? settle(p, s, ledger, now) : { state: p, ledger: [], events: noEvents() };
  return { ...settled, correct, answer: ch.answer, why: ch.why, concept: ch.concept, coins, xp, first };
}

/** Skips today's review step when its cards cannot be shown (for example the lesson they came from was retired). */
export function skipMissionReview(p: PlayerState, now: Date): EngineResult {
  const s = clone(p);
  const c = career(s, now);
  const step = stepAt(c, dayKey(now), "review", () => true);
  if (!step) return { state: p, ledger: [], events: noEvents() };
  step.done = true;
  return settle(p, s, [], now);
}

/** Collects the reward for finishing every step of today's mission. */
export function claimMissionReward(p: PlayerState, now: Date): EngineResult & { coins: number; xp: number; streak: number } {
  const s = clone(p);
  const c = career(s, now);
  syncMission(s, now);
  const m = c.mission;
  if (!m || m.day !== dayKey(now)) throw new GameError("no_mission", "Start today's mission first.");
  if (m.claimed) throw new GameError("claimed", "You already collected today's reward.");
  if (m.steps.some((x) => !x.done)) throw new GameError("incomplete", "Finish every step of the mission first.");
  const base = missionReward(m.minutes);
  const mult = streakMultiplier(s);
  const coins = Math.round(base.coins * mult);
  const xp = Math.round(base.xp * mult);
  m.claimed = { at: now.toISOString(), coins, xp };
  c.missionStats = { done: (c.missionStats?.done ?? 0) + 1, lastDay: m.day };
  s.coins += coins;
  s.xp += xp;
  logWeek(s, now, { xp, missions: 1, minutes: m.minutes });
  const r = settle(p, s, [entry(s.userId, "expedition", coins, xp, m.day, `Daily mission complete (${m.minutes} min)`, now)], now);
  return { ...r, coins, xp, streak: r.state.streak.count };
}

/** Desk ids a player may pick as interests in onboarding. */
export const INTEREST_IDS = [...DESKS_BY_ID.keys()];

export function savePrefs(p: PlayerState, prefs: { interests?: string[]; familiarity?: number; minutes?: number; onboarded?: boolean; social?: "open" | "off"; textSize?: number }, now: Date): EngineResult {
  const s = clone(p);
  const c = career(s, now);
  const next = { ...c.prefs };
  if (prefs.interests) next.interests = [...new Set(prefs.interests.filter((i) => DESKS_BY_ID.has(i as DeskId)))].slice(0, 8);
  if (prefs.familiarity !== undefined) next.familiarity = Math.max(0, Math.min(3, Math.round(prefs.familiarity)));
  if (prefs.minutes !== undefined) {
    if (!COMMITMENTS.some((k) => k.minutes === prefs.minutes)) throw new GameError("bad_commitment", "Pick 3, 5, 10, 15 or 20 minutes.");
    next.minutes = prefs.minutes;
  }
  if (prefs.onboarded && !next.onboarded) next.onboarded = now.toISOString();
  if (prefs.social) next.social = prefs.social;
  if (prefs.textSize !== undefined) next.textSize = Math.max(0, Math.min(2, Math.round(prefs.textSize)));
  c.prefs = next;
  return settle(p, s, [], now);
}
