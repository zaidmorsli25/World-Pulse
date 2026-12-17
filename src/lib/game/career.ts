/**
 * Analyst career engine (Dec 2026). Pure functions like the rest of the engine: they take the
 * player state and return a new state, ledger entries and celebration events. Content (lessons,
 * news events) is passed in by the caller so this module never pulls answer keys into the
 * browser bundle.
 */
import type { CareerState, Category, Confidence, CountryMastery, LedgerEntry, NewsEvent, PlayerState, WeekLog } from "../types";
import { DESKS, DESKS_BY_ID, deskOf, MAJOR_BONUS, MAJOR_COOLDOWN_DAYS, masteryOf, type DeskId } from "./desks";
import { dayKey, entry, GameError, localNow, settle, type EngineResult } from "./engine";
import { gradeExercise, gradeFieldReport, reportRewards, exerciseRewards, type FieldReportInput, type Grade } from "../learn/grade";
import type { Course, Lesson } from "../learn/types";
import { CATALOG } from "./catalog";
import { FIGURES_BY_ID } from "@/data/figures";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const noEvents = () => ({ achievements: [] as string[], coins: 0, xp: 0 });

export function emptyCareer(day: string): CareerState {
  return {
    deskXp: {},
    lessons: {},
    pendingLesson: null,
    certs: {},
    reports: {},
    cards: {},
    today: { day, lessons: 0, reviews: 0, reviewPaid: 0, reports: 0, drills: 0, drillRuns: {}, chests: [] },
    drillBest: {},
    stats: { lessons: 0, reports: 0, reportPoints: 0, bestReport: 0, reviews: 0, drills: 0, chests: 0, exercises: 0 },
  };
}

/** Returns the player's career, creating it and rolling the day over as needed (mutates `s`). */
export function career(s: PlayerState, now: Date): CareerState {
  const day = dayKey(now);
  if (!s.career) s.career = emptyCareer(day);
  const c = s.career;
  // fill fields added after a save was created
  const base = emptyCareer(day);
  for (const k of Object.keys(base) as (keyof CareerState)[]) if (c[k] === undefined) (c as unknown as Record<string, unknown>)[k] = base[k];
  c.stats = { ...base.stats, ...c.stats };
  if (c.today.day !== day) c.today = base.today;
  return c;
}

/** Read-only view for the UI (never mutates). */
export const careerOf = (p: PlayerState, now: Date = localNow()): CareerState => career(clone(p), now);

// ---------------------------------------------------------------- learner profile

/** Counts one answer toward a demonstrated-accuracy tally (a desk id or a skill). */
export function tally(c: CareerState, key: string, right: boolean) {
  const a = (c.acc ??= {});
  const t = (a[key] ??= { r: 0, t: 0 });
  t.t += 1;
  if (right) t.r += 1;
}

/** Records whether the player was right at the confidence they stated. */
export function calibrate(c: CareerState, conf: Confidence, right: boolean) {
  const k = (c.calib ??= {});
  const t = (k[conf] ??= { r: 0, t: 0 });
  t.t += 1;
  if (right) t.r += 1;
}

export const MAX_COUNTRIES_TRACKED = 260;

/** Counts one answer toward a country's mastery profile. */
export function countryTally(c: CareerState, id: string, aspect: keyof CountryMastery, right: boolean) {
  if (!/^[A-Z]{3}$/.test(id)) return;
  const all = (c.countries ??= {});
  if (!all[id] && Object.keys(all).length >= MAX_COUNTRIES_TRACKED) return;
  const m = (all[id] ??= {});
  const t = (m[aspect] ??= { r: 0, t: 0 });
  t.t += 1;
  if (right) t.r += 1;
}

/** The 4 things a player can show they know about a country, in the order they are usually learned. */
export const MASTERY_ASPECTS: { id: keyof CountryMastery; label: string; how: string }[] = [
  { id: "geo", label: "Location", how: "Name it in a map check" },
  { id: "facts", label: "Capital", how: "Recall its capital on a review card" },
  { id: "news", label: "Current events", how: "Answer questions on a story about it" },
  { id: "people", label: "Leaders", how: "Recall one of its leaders on a review card" },
];
/** 0 to 4 stars: one for each aspect answered right at least once. */
export function countryStars(m: CountryMastery | undefined): number {
  return MASTERY_ASPECTS.filter((a) => (m?.[a.id]?.r ?? 0) > 0).length;
}

/**
 * Ticks off the steps of today's mission that other systems have completed: a story step when
 * its lesson was banked at the planned depth, a review step when its cards have been reviewed,
 * a lesson or drill step when that was done today. Mutates `s`.
 */
export function syncMission(s: PlayerState, now: Date) {
  const c = s.career;
  const m = c?.mission;
  const day = dayKey(now);
  if (!c || !m || m.day !== day || m.claimed) return;
  const rank = (d?: string) => ["quick", "standard", "deep"].indexOf(d ?? "");
  for (const step of m.steps) {
    if (step.done) continue;
    if (step.kind === "story") {
      const rec = s.quizRecords[step.quizId];
      step.done = !!rec && (!rec.partial || rank(rec.depth) >= rank(step.depth));
    } else if (step.kind === "review") step.done = step.cards.every((id) => !c.cards[id] || c.cards[id].due > day);
    else if (step.kind === "lesson") step.done = !!c.lessons[step.lessonId];
    else if (step.kind === "drill") step.done = c.today.day === day && (c.today.drillRuns[step.drillId] ?? 0) > 0;
  }
}

/** ISO week of the player's local day, e.g. "2026-W51". */
export function weekKey(now: Date): string {
  const d = new Date(Date.parse(dayKey(now)));
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - dow + 3); // Thursday of this week decides the year
  const jan4 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d.getTime() - jan4.getTime()) / 86400000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export const emptyWeek = (): WeekLog => ({ xp: 0, stories: 0, lessons: 0, reviews: 0, recall: 0, right: 0, answered: 0, missions: 0, minutes: 0, days: [] });

/** Adds to this week's log (weekly report and leagues). Keeps the 6 most recent weeks. */
export function logWeek(s: PlayerState, now: Date, add: Partial<Omit<WeekLog, "days">>) {
  const c = career(s, now);
  const weeks = (c.weeks ??= {});
  const key = weekKey(now);
  const w = (weeks[key] ??= emptyWeek());
  for (const [k, v] of Object.entries(add) as [keyof Omit<WeekLog, "days">, number][]) w[k] = (w[k] ?? 0) + (v ?? 0);
  const day = dayKey(now);
  if (!w.days.includes(day)) w.days.push(day);
  const keys = Object.keys(weeks).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 6))) delete weeks[k];
}

/** Adds desk XP, applying the specialisation bonus. Returns the desk XP actually added. */
export function addDeskXp(s: PlayerState, desk: DeskId, xp: number, now: Date): number {
  if (xp <= 0) return 0;
  const c = career(s, now);
  const gain = Math.round(xp * (c.major?.desk === desk ? 1 + MAJOR_BONUS : 1));
  c.deskXp[desk] = (c.deskXp[desk] ?? 0) + gain;
  return gain;
}

/** Highest-mastery desks first. */
export function deskStandings(p: PlayerState) {
  const c = p.career;
  return DESKS.map((d) => ({ desk: d, m: masteryOf(c?.deskXp[d.id] ?? 0) })).sort((a, b) => b.m.xp - a.m.xp);
}

/** The title shown under the player's name: their specialisation's title once they reach mastery 2. */
export function careerTitle(p: PlayerState): string | null {
  const major = p.career?.major?.desk as DeskId | undefined;
  if (!major) return null;
  const d = DESKS_BY_ID.get(major)!;
  const m = masteryOf(p.career?.deskXp[major] ?? 0);
  return m.level >= 2 ? `${m.name === "Master" ? "Master " : ""}${d.title}` : `${d.short} trainee`;
}

/** Desk reward items the player has earned but not yet received (granted in settle()). */
export function deskRewardsDue(p: PlayerState): string[] {
  const out: string[] = [];
  for (const item of CATALOG) {
    if (!item.deskReward || p.inventory.includes(item.id)) continue;
    if (masteryOf(p.career?.deskXp[item.deskReward.desk] ?? 0).level >= item.deskReward.level) out.push(item.id);
  }
  return out;
}

// ---------------------------------------------------------------- specialisation

export function chooseMajor(p: PlayerState, desk: string, now: Date): EngineResult {
  if (!DESKS_BY_ID.has(desk as DeskId)) throw new GameError("bad_desk", "Unknown desk.");
  const s = clone(p);
  const c = career(s, now);
  if (c.major?.desk === desk) return { state: p, ledger: [], events: noEvents() };
  if (c.major) {
    const days = (now.getTime() - Date.parse(c.major.since)) / 86400000;
    if (days < MAJOR_COOLDOWN_DAYS) throw new GameError("major_cooldown", `You can switch specialisation again in ${Math.ceil(MAJOR_COOLDOWN_DAYS - days)} day(s).`);
  }
  c.major = { desk, since: now.toISOString() };
  return settle(p, s, [], now);
}

// ---------------------------------------------------------------- Academy lessons

export const LESSON_REWARDS: Record<"recall" | "inference" | "critical", { coins: number; xp: number }> = {
  recall: { coins: 12, xp: 10 },
  inference: { coins: 18, xp: 14 },
  critical: { coins: 25, xp: 18 },
};
export const LESSON_PERFECT = { coins: 25, xp: 20 };
export const COURSE_COMPLETE = { coins: 150, xp: 120 };

/** A lesson is open once the one before it in the course has been completed; lessons on current news are always open. */
export function lessonOpen(p: PlayerState, course: { lessons: Pick<Course["lessons"][number], "id" | "timely">[] }, lessonId: string): boolean {
  const i = course.lessons.findIndex((l) => l.id === lessonId);
  if (i <= 0) return i === 0;
  if (course.lessons[i].timely) return true;
  return !!p.career?.lessons[course.lessons[i - 1].id];
}

/**
 * Version of the Academy's answer layout. Bumped when lesson choices were reordered (2026-12-05),
 * so a half-finished lesson saved under the old order starts fresh instead of showing answers
 * against the wrong choices.
 */
export const LESSON_LAYOUT = 2;

function pendingFor(p: PlayerState, lesson: Lesson) {
  const pend = p.career?.pendingLesson;
  return pend && pend.id === lesson.id && pend.layout === LESSON_LAYOUT && pend.answers.length === lesson.questions.length ? pend : null;
}

export function startLesson(p: PlayerState, course: Course, lesson: Lesson, now: Date): EngineResult & { resumed: (number | null)[] | null; replay: boolean } {
  if (!lessonOpen(p, course, lesson.id)) throw new GameError("lesson_locked", "Finish the previous lesson in this course first.");
  const replay = !!p.career?.lessons[lesson.id];
  const pend = pendingFor(p, lesson);
  if (pend && !replay) return { state: p, ledger: [], events: noEvents(), resumed: pend.answers, replay };
  const s = clone(p);
  career(s, now).pendingLesson = { id: lesson.id, answers: lesson.questions.map(() => null), layout: LESSON_LAYOUT };
  return { ...settle(p, s, [], now), resumed: null, replay };
}

export function answerLesson(p: PlayerState, lesson: Lesson, index: number, choice: number, now: Date): EngineResult & { correct: boolean; answer: number; why: string } {
  const q = lesson.questions[index];
  if (!q) throw new GameError("bad_question", "Unknown question.");
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) throw new GameError("bad_choice", "Invalid choice.");
  const s = clone(p);
  const c = career(s, now);
  const pend = pendingFor(s, lesson) ?? (c.pendingLesson = { id: lesson.id, answers: lesson.questions.map(() => null), layout: LESSON_LAYOUT });
  const prev = pend.answers[index];
  const final = prev ?? choice;
  pend.answers[index] = final;
  const res = prev !== null && prev !== undefined ? { state: p, ledger: [], events: noEvents() } : settle(p, s, [], now);
  return { ...res, correct: final === q.answer, answer: q.answer, why: q.why };
}

export interface LessonOutcome extends EngineResult {
  correct: number;
  total: number;
  coins: number;
  xp: number;
  first: boolean;
  courseDone: boolean;
  results: { correct: boolean; answer: number }[];
}

export function completeLesson(p: PlayerState, course: Course, lesson: Lesson, now: Date): LessonOutcome {
  const pend = pendingFor(p, lesson);
  if (!pend || pend.answers.some((a) => a === null || a === undefined)) throw new GameError("incomplete", "Answer every question first.");
  const s = clone(p);
  const c = career(s, now);
  const answers = pend.answers as number[];
  const results = lesson.questions.map((q, i) => ({ correct: answers[i] === q.answer, answer: q.answer }));
  const correct = results.filter((r) => r.correct).length;
  const total = lesson.questions.length;
  const first = !c.lessons[lesson.id];
  c.pendingLesson = null;
  let coins = 0;
  let xp = 0;
  const ledger: LedgerEntry[] = [];
  let courseDone = false;
  if (first) {
    for (let i = 0; i < results.length; i++) {
      if (!results[i].correct) continue;
      const k = LESSON_REWARDS[lesson.questions[i].skill];
      coins += k.coins;
      xp += k.xp;
    }
    if (correct === total) {
      coins += LESSON_PERFECT.coins;
      xp += LESSON_PERFECT.xp;
    }
    // finishing a lesson is worth something even with a rough score
    xp += 10;
    c.lessons[lesson.id] = { at: now.toISOString(), correct, total, coins, xp };
    results.forEach((r, i) => {
      tally(c, course.desk, r.correct);
      tally(c, lesson.questions[i].skill, r.correct);
    });
    logWeek(s, now, { xp, lessons: 1, right: correct, answered: total });
    c.stats.lessons += 1;
    c.today.lessons += 1;
    s.coins += coins;
    s.xp += xp;
    addDeskXp(s, course.desk, xp, now);
    ledger.push(entry(s.userId, "lesson", coins, xp, lesson.id, `Lesson: ${lesson.title} (${correct}/${total})`, now));
    // the lesson's key terms become intel cards
    lesson.keyTerms.forEach((_, i) => addCard(c, `L:${lesson.id}:${i}`, now, { d: course.desk }));
    if (course.lessons.every((l) => c.lessons[l.id]) && !c.certs[course.id]) {
      courseDone = true;
      c.certs[course.id] = now.toISOString();
      s.coins += COURSE_COMPLETE.coins;
      s.xp += COURSE_COMPLETE.xp;
      addDeskXp(s, course.desk, COURSE_COMPLETE.xp, now);
      ledger.push(entry(s.userId, "course", COURSE_COMPLETE.coins, COURSE_COMPLETE.xp, course.id, `Course certificate: ${course.title}`, now));
    }
  } else if (correct > c.lessons[lesson.id].correct) {
    c.lessons[lesson.id] = { ...c.lessons[lesson.id], correct };
  }
  return { ...settle(p, s, ledger, now), correct, total, coins: coins + (courseDone ? COURSE_COMPLETE.coins : 0), xp: xp + (courseDone ? COURSE_COMPLETE.xp : 0), first, courseDone, results };
}

export const MAX_EXERCISE_TRIES = 3;

export function submitExercise(p: PlayerState, course: Course, lesson: Lesson, text: string, now: Date): EngineResult & { grade: Grade; coins: number; xp: number } {
  if (!lesson.exercise) throw new GameError("no_exercise", "This lesson has no exercise.");
  const rec = p.career?.lessons[lesson.id];
  if (!rec) throw new GameError("lesson_first", "Finish the lesson quiz first.");
  if ((rec.exercise ?? 0) >= 50) throw new GameError("exercise_done", "You already passed this exercise.");
  if ((rec.exerciseTries ?? 0) >= MAX_EXERCISE_TRIES) throw new GameError("exercise_tries", `You've used all ${MAX_EXERCISE_TRIES} attempts on this exercise.`);
  if (text.length > 2500) throw new GameError("too_long", "Keep it under 2,500 characters.");
  const lessonText = lesson.sections.flatMap((x) => [x.heading, ...x.paras, ...(x.bullets ?? [])]).join(" ") + " " + (lesson.caseStudy?.paras.join(" ") ?? "");
  const grade = gradeExercise(lesson.exercise, text, lessonText);
  const s = clone(p);
  const c = career(s, now);
  const r = c.lessons[lesson.id];
  r.exerciseTries = (r.exerciseTries ?? 0) + 1;
  r.exercise = Math.max(r.exercise ?? 0, grade.score);
  const { coins, xp } = exerciseRewards(grade.score);
  const ledger: LedgerEntry[] = [];
  if (coins || xp) {
    s.coins += coins;
    s.xp += xp;
    addDeskXp(s, course.desk, xp, now);
    addDeskXp(s, "tradecraft", Math.round(xp / 2), now);
    ledger.push(entry(s.userId, "lesson", coins, xp, lesson.id, `Exercise: ${lesson.title} (${grade.score}/100)`, now));
  }
  if (grade.score >= 50) c.stats.exercises += 1;
  return { ...settle(p, s, ledger, now), grade, coins, xp };
}

// ---------------------------------------------------------------- field reports

export function submitReport(p: PlayerState, event: NewsEvent, input: FieldReportInput, now: Date): EngineResult & { grade: Grade; coins: number; xp: number } {
  if (!p.quizRecords[event.quizId]) throw new GameError("quiz_first", "Finish this story's quiz before filing a report.");
  if (p.career?.reports[event.id]) throw new GameError("report_filed", "You already filed a report on this story.");
  const grade = gradeFieldReport(event, input);
  const s = clone(p);
  const c = career(s, now);
  const { coins, xp } = reportRewards(grade.score);
  const desk = deskOf(event.category as Category);
  c.reports[event.id] = {
    at: now.toISOString(),
    title: event.title,
    desk,
    score: grade.score,
    letter: grade.letter,
    coins,
    xp,
    bluf: input.bluf.slice(0, 300),
    outlook: input.outlook.slice(0, 300),
    confidence: input.confidence,
  };
  // keep saves small: only the 60 most recent reports keep their text
  const ids = Object.keys(c.reports).sort((a, b) => c.reports[b].at.localeCompare(c.reports[a].at));
  for (const id of ids.slice(60)) c.reports[id] = { ...c.reports[id], bluf: "", outlook: "" };
  c.stats.reports += 1;
  c.stats.reportPoints += grade.score;
  c.stats.bestReport = Math.max(c.stats.bestReport, grade.score);
  c.today.reports += 1;
  s.coins += coins;
  s.xp += xp;
  addDeskXp(s, desk, xp, now);
  addDeskXp(s, "tradecraft", Math.round(xp / 2), now);
  return { ...settle(p, s, [entry(s.userId, "report", coins, xp, event.id, `Field report ${grade.letter} (${grade.score}/100): ${event.title}`, now)], now), grade, coins, xp };
}

// ---------------------------------------------------------------- intel cards (spaced repetition)

/** Days until the next review for each Leitner box (index = box). */
export const BOX_DAYS = [0, 1, 2, 4, 8, 16, 35];
export const MASTERED_BOX = 5;
export const REVIEW_PAID_PER_DAY = 30;
export const REVIEW_REWARD = { coins: 2, xp: 4 };
export const MASTER_REWARD = { coins: 10, xp: 10 };
export const MAX_NEWS_CARDS = 400;

const addDays = (day: string, n: number) => dayKey(new Date(Date.parse(day) + n * 86400000));

export function addCard(c: CareerState, id: string, now: Date, extra: { t?: string; m?: string; d?: string } = {}) {
  if (c.cards[id]) return false;
  c.cards[id] = { box: 1, due: dayKey(now), seen: 0, right: 0, ...extra };
  return true;
}

export const cardSlug = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

/** Collects a briefing's key terms as intel cards (called when its quiz is first completed). */
export function collectNewsCards(s: PlayerState, event: Pick<NewsEvent, "category" | "briefing">, now: Date) {
  const c = career(s, now);
  for (const k of event.briefing.keyTerms ?? []) {
    if (!k.term || !k.meaning) continue;
    addCard(c, `N:${cardSlug(k.term)}`, now, { t: k.term.slice(0, 60), m: k.meaning.slice(0, 220), d: deskOf(event.category) });
  }
  const news = Object.keys(c.cards).filter((id) => id.startsWith("N:"));
  if (news.length > MAX_NEWS_CARDS) {
    // drop the most-mastered news cards first
    news
      .sort((a, b) => c.cards[b].box - c.cards[a].box)
      .slice(0, news.length - MAX_NEWS_CARDS)
      .forEach((id) => delete c.cards[id]);
  }
}

export function dueCards(p: PlayerState, now: Date = localNow()): string[] {
  const day = dayKey(now);
  return Object.entries(p.career?.cards ?? {})
    .filter(([, v]) => v.due <= day)
    .sort((a, b) => a[1].box - b[1].box || a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);
}

/**
 * Reviews one due card. A right answer moves the card up a box (longer gap before the next
 * review); a wrong one sends it back to box 1. Stated confidence tunes the schedule: a certain,
 * correct answer skips a box, while a correct guess stays put and comes back sooner.
 */
export function reviewCard(p: PlayerState, cardId: string, choiceId: string, now: Date, confidence?: Confidence): EngineResult & { correct: boolean; box: number; mastered: boolean; nextDays: number; fromBox: number } {
  const card = p.career?.cards[cardId];
  if (!card) throw new GameError("unknown_card", "That card isn't in your collection.", 404);
  const day = dayKey(now);
  if (card.due > day) throw new GameError("not_due", "This card isn't due for review yet.");
  const s = clone(p);
  const c = career(s, now);
  const k = c.cards[cardId];
  const correct = choiceId === cardId;
  k.seen += 1;
  const fromBox = k.box;
  const wasMastered = k.box >= MASTERED_BOX;
  if (correct) {
    k.right += 1;
    const step = confidence === "sure" ? 2 : confidence === "guess" ? 0 : 1;
    k.box = Math.min(6, Math.max(k.box, 1) + step);
  } else k.box = 1;
  const nextDays = correct ? Math.max(1, BOX_DAYS[k.box]) : 1;
  k.due = addDays(day, nextDays);
  c.today.reviews += 1;
  c.stats.reviews += 1;
  const desk = (k.d as DeskId) ?? "tradecraft";
  tally(c, desk, correct);
  if (confidence) calibrate(c, confidence, correct);
  if (cardId.startsWith("C:")) countryTally(c, cardId.slice(2), "facts", correct);
  if (cardId.startsWith("F:")) {
    const home = FIGURES_BY_ID.get(cardId.slice(2))?.country;
    if (home) countryTally(c, home, "people", correct);
  }
  let coins = 0;
  let xp = 0;
  if (correct && c.today.reviewPaid < REVIEW_PAID_PER_DAY) {
    c.today.reviewPaid += 1;
    coins += REVIEW_REWARD.coins;
    xp += REVIEW_REWARD.xp;
  }
  const mastered = !wasMastered && k.box >= MASTERED_BOX;
  if (mastered) {
    coins += MASTER_REWARD.coins;
    xp += MASTER_REWARD.xp;
  }
  logWeek(s, now, { xp, reviews: 1, recall: correct ? 1 : 0 });
  const ledger: LedgerEntry[] = [];
  if (coins || xp) {
    s.coins += coins;
    s.xp += xp;
    addDeskXp(s, desk, xp, now);
    ledger.push(entry(s.userId, "review", coins, xp, cardId, mastered ? "Intel card mastered" : "Intel card review", now));
  }
  return { ...settle(p, s, ledger, now), correct, box: k.box, mastered, nextDays, fromBox };
}

export const masteredCards = (p: PlayerState) => Object.values(p.career?.cards ?? {}).filter((c) => c.box >= MASTERED_BOX).length;

// ---------------------------------------------------------------- drills (arcade training games)

export const DRILLS = [
  { id: "map-blitz", name: "Map Blitz", desk: "diplomacy", max: 10, blurb: "Find countries on a blank map against the clock." },
  { id: "capital-rush", name: "Capital Rush", desk: "diplomacy", max: 15, blurb: "Match countries to their capitals at speed." },
  { id: "whos-who", name: "Who's Who", desk: "power", max: 10, blurb: "Match world leaders to the offices they hold." },
  { id: "bloc-builder", name: "Bloc Builder", desk: "diplomacy", max: 12, blurb: "Sort countries into the alliances and blocs they belong to." },
  { id: "chokepoint-run", name: "Chokepoint Run", desk: "energy", max: 8, blurb: "Name the straits and canals the world's trade squeezes through." },
  { id: "claim-check", name: "Claim Check", desk: "tradecraft", max: 10, blurb: "Fact, allegation, opinion or prediction? Sort the statements fast." },
  { id: "flag-frenzy", name: "Flag Frenzy", desk: "diplomacy", max: 12, blurb: "Name the country from its flag before the timer runs out." },
  { id: "border-patrol", name: "Border Patrol", desk: "security", max: 10, blurb: "Who are a country's neighbours? Pick the one that shares a border." },
  { id: "size-up", name: "Size Up", desk: "economy", max: 12, blurb: "Two countries, one question: which has more people, the bigger economy or more land?" },
  { id: "trade-routes", name: "Trade Routes", desk: "energy", max: 10, blurb: "Who digs, grows or ships the things the world runs on? Name the biggest supplier." },
  { id: "headline-detective", name: "Headline Detective", desk: "tradecraft", max: 8, blurb: "Read the facts, then pick the 1 headline that reports them without spin." },
  { id: "before-after", name: "Before or After", desk: "diplomacy", max: 12, blurb: "Two turning points of world history. Which came first?" },
  { id: "odd-one-out", name: "Odd One Out", desk: "diplomacy", max: 10, blurb: "3 countries share a link. Find the 1 that does not belong." },
  { id: "chart-room", name: "Chart Room", desk: "economy", max: 8, blurb: "Read a chart and answer what it really shows, the way analysts do." },
  { id: "leader-lineup", name: "Leader Lineup", desk: "power", max: 10, blurb: "Who leads where, which country a leader belongs to and how each country is governed." },
  { id: "news-recap", name: "News Recap", desk: "tradecraft", max: 8, blurb: "How much of this week's news stuck? Match facts and terms to their stories." },
] as const;
export type DrillId = (typeof DRILLS)[number]["id"];
export const DRILL_PAID_RUNS = 3;

export function finishDrill(p: PlayerState, drillId: string, score: number, now: Date, missed: string[] = []): EngineResult & { coins: number; xp: number; best: boolean; added: number } {
  const d = DRILLS.find((x) => x.id === drillId);
  if (!d) throw new GameError("unknown_drill", "Unknown drill.", 404);
  if (!Number.isInteger(score) || score < 0 || score > d.max) throw new GameError("bad_score", "Invalid score.");
  const s = clone(p);
  const c = career(s, now);
  const runs = c.today.drillRuns[drillId] ?? 0;
  c.today.drillRuns[drillId] = runs + 1;
  c.today.drills += 1;
  c.stats.drills += 1;
  const best = score > (c.drillBest[drillId] ?? -1);
  if (best) c.drillBest[drillId] = score;
  // leaders missed in a drill join the review cards, so they come back until they stick
  let added = 0;
  for (const id of new Set(missed)) if (FIGURES_BY_ID.has(id) && addCard(c, `F:${id}`, now, { d: "power" })) added += 1;
  let coins = 0;
  let xp = 0;
  if (runs < DRILL_PAID_RUNS) {
    const ratio = score / d.max;
    coins = Math.round(16 * ratio);
    xp = Math.round(4 + 22 * ratio);
  }
  const ledger: LedgerEntry[] = [];
  if (coins || xp) {
    s.coins += coins;
    s.xp += xp;
    addDeskXp(s, d.desk as DeskId, xp, now);
    ledger.push(entry(s.userId, "drill", coins, xp, drillId, `Drill: ${d.name} ${score}/${d.max}`, now));
  }
  return { ...settle(p, s, ledger, now), coins, xp, best: best && score > 0, added };
}

// ---------------------------------------------------------------- daily dossier

export interface DossierTask {
  id: "news" | "lesson" | "review" | "report" | "drill";
  label: string;
  hint: string;
  done: number;
  target: number;
}

export function dossierTasks(p: PlayerState, now: Date = localNow()): DossierTask[] {
  const c = careerOf(p, now);
  const cards = Object.keys(c.cards).length;
  const daily = p.daily.day === dayKey(now) ? p.daily.briefingsCompleted : 0;
  return [
    { id: "news", label: "Complete 2 news briefings", hint: "Read today's stories and pass their quizzes.", done: Math.min(2, daily), target: 2 },
    { id: "lesson", label: "Finish an Academy lesson", hint: "Build the background knowledge behind the headlines.", done: Math.min(1, c.today.lessons), target: 1 },
    { id: "review", label: cards ? `Review ${Math.min(10, cards)} intel cards` : "Review intel cards", hint: "Spaced review moves facts into long-term memory.", done: Math.min(Math.max(1, Math.min(10, cards)), c.today.reviews), target: Math.max(1, Math.min(10, cards)) },
    { id: "report", label: "File a field report", hint: "Write your own analysis of a story you've read.", done: Math.min(1, c.today.reports), target: 1 },
    { id: "drill", label: "Run a training drill", hint: "Map, capitals, leaders, blocs and chokepoints.", done: Math.min(1, c.today.drills), target: 1 },
  ];
}

export const CHESTS = {
  silver: { need: 3, coins: 45, xp: 35, label: "Silver dossier" },
  gold: { need: 5, coins: 90, xp: 70, label: "Gold dossier" },
} as const;
export type ChestId = keyof typeof CHESTS;

/** Collectibles that only come from gold dossier chests. */
export const chestPool = () => CATALOG.filter((i) => i.chestOnly);

function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
    h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

export const streakMultiplier = (p: PlayerState) => 1 + Math.min(0.5, Math.max(0, p.streak.count - 1) * 0.05);

export function openChest(p: PlayerState, chest: string, now: Date): EngineResult & { coins: number; xp: number; item: string | null } {
  const def = CHESTS[chest as ChestId];
  if (!def) throw new GameError("bad_chest", "Unknown chest.");
  const done = dossierTasks(p, now).filter((t) => t.done >= t.target).length;
  if (done < def.need) throw new GameError("chest_locked", `Complete ${def.need} dossier tasks to open this chest.`);
  const s = clone(p);
  const c = career(s, now);
  if (c.today.chests.includes(chest)) throw new GameError("chest_opened", "You already opened this chest today.");
  const rnd = seeded(`${p.userId}:${c.today.day}:${chest}`);
  const mult = streakMultiplier(p);
  const coins = Math.round((def.coins + Math.floor(rnd() * def.coins * 0.8)) * mult);
  const xp = Math.round(def.xp * mult);
  let item: string | null = null;
  if (chest === "gold") {
    const pool = chestPool().filter((i) => !s.inventory.includes(i.id));
    // 35% chance of a chest-only collectible, guaranteed on every 4th gold chest
    if (pool.length && (rnd() < 0.35 || (c.stats.chests + 1) % 4 === 0)) {
      item = pool[Math.floor(rnd() * pool.length)].id;
      s.inventory.push(item);
    }
  }
  c.today.chests.push(chest);
  c.stats.chests += 1;
  s.coins += coins;
  s.xp += xp;
  return { ...settle(p, s, [entry(s.userId, "dossier", coins, xp, `${c.today.day}:${chest}`, `${def.label}${item ? " + collectible" : ""}`, now)], now), coins, xp, item };
}
