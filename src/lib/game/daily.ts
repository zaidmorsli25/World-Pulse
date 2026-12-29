/**
 * The Daily 5: the same 5 questions for every player each day (a capital, a border, a leader
 * and 2 analyst challenges), and the weekly league that ranks players by the XP they earned.
 * Questions are built from the day's date alone, so the server and the offline demo agree.
 */
import { capitalGivesItselfAway } from "./capitals";
import { neighboursOf } from "./neighbours";
import countries from "@/data/generated/countries.json";
import { CHALLENGES } from "@/data/challenges";
import { FIGURES } from "@/data/figures";
import { seeded, shuffled } from "../learn/newsLesson";
import type { LedgerEntry, PlayerState } from "../types";
import { career, logWeek, tally, weekKey, addDeskXp, countryTally } from "./career";
import { dayKey, entry, GameError, settle, type EngineResult } from "./engine";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

export interface DailyQuestion {
  kind: "capital" | "border" | "leader" | "analyst" | "flag";
  /** shown very large above the prompt (a flag) */
  big?: string;
  /** small line above the question */
  label: string;
  context?: string;
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
  /** what the answer adds to: a desk for XP, and a country for the atlas */
  desk: string;
  country?: string;
}
export type PublicDailyQuestion = Omit<DailyQuestion, "answer" | "why">;
export const DAILY_SIZE = 5;
export const DAILY_REWARD = { coins: 6, xp: 5, perfectCoins: 20 };

interface CountryRow {
  id: string;
  name: string;
  flag: string;
  capital: string | null;
  region: string | null;
  subregion: string | null;
  borders: string[];
  independent?: boolean;
  unMember?: boolean;
  areaKm2?: number | null;
}
export const ALL = countries as CountryRow[];
export const STATES = ALL.filter((c) => c.independent !== false && c.unMember !== false && c.capital);
/** countries fit for a capital question: the capital is not in the country's own name */
export const CAPITAL_STATES = STATES.filter((c) => !capitalGivesItselfAway(c));
export const BY_ID = new Map(ALL.map((c) => [c.id, c]));
const LEADER_ROLES = new Set(["head_of_state", "head_of_government", "head_of_state_and_government", "monarch"]);
/** leaders fit for "Who holds this office?": "King of X" gives itself away when only 1 choice is called King */
export const LEADERS = FIGURES.filter((f) => LEADER_ROLES.has(f.role) && f.country && BY_ID.has(f.country) && !/^(King|Queen) /.test(f.name));

export function place<T>(right: T, wrong: T[], rnd: () => number): { choices: T[]; answer: number } {
  const choices = shuffled([right, ...wrong.slice(0, 3)], rnd);
  return { choices, answer: choices.indexOf(right) };
}

/** Today's 5 questions. `day` is a day key such as "2026-12-14". */
export function dailyQuiz(day: string): DailyQuestion[] {
  const rnd = seeded(`daily:${day}`);
  const pick = <T>(list: T[]) => list[Math.floor(rnd() * list.length)];
  const out: DailyQuestion[] = [];

  // 1. capital
  const c = pick(CAPITAL_STATES);
  const sameRegion = shuffled(STATES.filter((x) => x.id !== c.id && x.region === c.region && x.capital !== c.capital), rnd);
  const cap = place(c.capital!, sameRegion.map((x) => x.capital!), rnd);
  out.push({ kind: "capital", label: "Capitals", prompt: `What is the capital of ${c.name}?`, ...cap, why: `${c.capital} is the capital of ${c.name}.`, desk: "diplomacy", country: c.id });

  // 2. border
  const withBorders = STATES.filter((x) => x.borders.filter((b) => BY_ID.get(b)?.independent !== false).length >= 2 && x.id !== c.id);
  const b = pick(withBorders);
  const neighbour = BY_ID.get(pick(b.borders.filter((id) => STATES.some((s) => s.id === id))) ?? "") ?? null;
  if (neighbour) {
    const not = shuffled(STATES.filter((x) => x.id !== b.id && !b.borders.includes(x.id) && x.region === b.region), rnd);
    const br = place(neighbour.name, not.map((x) => x.name), rnd);
    out.push({ kind: "border", label: "Neighbours", prompt: `Which of these countries shares a border with ${b.name}?`, ...br, why: `${neighbour.name} borders ${b.name}. ${b.name} has ${neighboursOf(b, BY_ID).length} land neighbours.`, desk: "diplomacy", country: b.id });
  }

  // 3. leader
  const l = pick(LEADERS);
  const home = BY_ID.get(l.country!)!;
  const others = shuffled(LEADERS.filter((x) => x.id !== l.id && x.country !== l.country), rnd);
  const ld = place(l.name, others.map((x) => x.name), rnd);
  out.push({ kind: "leader", label: "Leaders", prompt: `Who holds this office: ${l.position}?`, ...ld, why: `${l.name} is ${l.position}.`, desk: "power", country: home.id });

  // 4 and 5 (and a spare if the border question could not be built): analyst challenges
  const pool = shuffled(CHALLENGES, rnd);
  for (const ch of pool) {
    if (out.length >= DAILY_SIZE) break;
    out.push({ kind: "analyst", label: ch.concept, context: ch.scenario, prompt: ch.question, choices: ch.choices, answer: ch.answer, why: ch.why, desk: ch.desk });
  }
  return out;
}

export const toPublicDaily = (qs: DailyQuestion[]): PublicDailyQuestion[] => qs.map(({ kind, label, context, prompt, choices, desk, country, big }) => ({ kind, label, context, prompt, choices, desk, country, big }));

/** The player's result so far today: one character per answered question, "1" right, "0" wrong. */
export const dailyProgress = (p: PlayerState, now: Date): string => p.career?.dailies?.[dayKey(now)] ?? "";

/** Answers the next question of today's Daily 5. Questions are answered in order, once. */
export function answerDaily(p: PlayerState, index: number, choice: number, now: Date): EngineResult & { correct: boolean; answer: number; why: string; result: string; done: boolean; coins: number; xp: number; bonus: number } {
  const day = dayKey(now);
  const qs = dailyQuiz(day);
  const s = clone(p);
  const c = career(s, now);
  const all = (c.dailies ??= {});
  const sofar = all[day] ?? "";
  if (index !== sofar.length || index >= qs.length) throw new GameError("out_of_order", "That question was already answered.");
  const q = qs[index];
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) throw new GameError("bad_choice", "Invalid choice.");
  const correct = choice === q.answer;
  const result = sofar + (correct ? "1" : "0");
  all[day] = result;
  // keep the last 30 days
  for (const k of Object.keys(all).sort().slice(0, -30)) delete all[k];
  const done = result.length >= qs.length;
  const coins = correct ? DAILY_REWARD.coins : 0;
  const xp = correct ? DAILY_REWARD.xp : 1;
  const bonus = done && !result.includes("0") ? DAILY_REWARD.perfectCoins : 0;
  s.coins += coins + bonus;
  s.xp += xp;
  addDeskXp(s, q.desk as never, xp, now);
  tally(c, q.desk, correct);
  tally(c, q.kind === "analyst" ? "critical" : q.kind === "leader" ? "recall" : "geo", correct);
  if (q.country) countryTally(c, q.country, q.kind === "leader" ? "people" : q.kind === "capital" ? "facts" : "geo", correct);
  logWeek(s, now, { xp, right: correct ? 1 : 0, answered: 1 });
  const right = result.split("").filter((x) => x === "1").length;
  const note = done ? `Daily 5: finished ${right} of ${qs.length}${bonus ? " (perfect)" : ""}` : `Daily 5: question ${index + 1}`;
  const ledger: LedgerEntry[] = [entry(s.userId, "daily", coins + bonus, xp, `${day}:${index}`, note, now)];
  return { ...settle(p, s, ledger, now), correct, answer: q.answer, why: q.why, result, done, coins, xp, bonus };
}

/* ------------------------------------------------------------------ league */

export interface LeagueEntry {
  /** display name */
  n: string;
  xp: number;
  /** rank index, for the insignia */
  r: number;
  /** league tier 0..6 */
  t?: number;
}
export type LeagueBoard = Record<string, LeagueEntry>;
export const LEAGUE_MAX = 300;

export function leagueReward(place: number): number {
  return place === 1 ? 150 : place <= 3 ? 100 : place <= 10 ? 60 : 25;
}

/** XP the player earned in the week of `now`. */
export const weekXp = (p: PlayerState, now: Date): number => p.career?.weeks?.[weekKey(now)]?.xp ?? 0;

/** Sorted standings. Ties keep the earlier name order so the list is stable. */
export function standings(board: LeagueBoard): { id: string; name: string; xp: number; rank: number; tier: number; place: number }[] {
  return Object.entries(board)
    .filter(([, e]) => e.xp > 0)
    .sort((a, b) => b[1].xp - a[1].xp || a[1].n.localeCompare(b[1].n))
    .map(([id, e], i) => ({ id, name: e.n, xp: e.xp, rank: e.r, tier: e.t ?? 0, place: i + 1 }));
}

/** Pays last week's league result, once. */
export const LEAGUE_TIERS = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ambassador", "Global Elite"] as const;
/** Finishing this high moves a player up 1 tier: the top 3, or the top 30% of a big table. */
export const promotionLine = (total: number) => Math.max(3, Math.ceil(total * 0.3));
export const tierOf = (p: PlayerState) => Math.max(0, Math.min(LEAGUE_TIERS.length - 1, p.career?.leagueTier ?? 0));

export function claimLeague(p: PlayerState, week: string, place: number, now: Date, total = 0): EngineResult & { coins: number; promoted: boolean; tier: number } {
  const s = clone(p);
  const c = career(s, now);
  if (c.leagueClaimed && c.leagueClaimed >= week) throw new GameError("claimed", "You already collected that week's reward.");
  if (week >= weekKey(now)) throw new GameError("too_early", "This week's league is still running.");
  const coins = leagueReward(place);
  c.leagueClaimed = week;
  s.coins += coins;
  const before = Math.max(0, Math.min(LEAGUE_TIERS.length - 1, c.leagueTier ?? 0));
  const promoted = place <= promotionLine(total) && before < LEAGUE_TIERS.length - 1;
  if (promoted) c.leagueTier = before + 1;
  return { ...settle(p, s, [entry(s.userId, "league", coins, 0, `league-${week}`, `Weekly league: finished ${ordinal(place)}${promoted ? `, promoted to ${LEAGUE_TIERS[before + 1]}` : ""}`, now)], now), coins, promoted, tier: c.leagueTier ?? 0 };
}

export const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th"}`;
