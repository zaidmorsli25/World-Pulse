/**
 * Pure game engine. Every function takes the current player state and returns a new state
 * plus ledger entries. The server is the only place these run for real accounts, so coin and
 * XP maths can never be manipulated from the browser.
 */
import { AVATAR_LIMITS, REQUIRED_AVATAR_KEYS } from "./avatarOptions";
import { REWARDS, RANKS, SKILL_REWARDS } from "../config";
import { LESSON_DEPTHS } from "../types";
import type {
  AvatarConfig,
  Category,
  Confidence,
  DailyCounters,
  LessonDepth,
  GameEvents,
  LedgerEntry,
  LedgerKind,
  NewsEvent,
  PlayerState,
  Quiz,
  QuizAttempt,
} from "../types";
import { ACHIEVEMENTS } from "./achievements";
import { CATALOG, CATALOG_BY_ID, MAX_DISPLAY, STARTER_ITEMS } from "./catalog";
import { MISSIONS_BY_ID, pickMissions } from "./missions";
import { levelFromXp } from "./progression";
import countries from "@/data/generated/countries.json";
import { connectQuiz, type PublicTrend } from "../trends";
import { deskOf, masteryOf } from "./desks";
import { addCard, addDeskXp, calibrate, career, collectNewsCards, countryTally, logWeek, syncMission, tally } from "./career";

const REGION_BY_ID = new Map((countries as { id: string; region: string | null }[]).map((c) => [c.id, c.region]));
const COUNTRY_IDS = new Set(REGION_BY_ID.keys());
const CAPITAL_BY_ID = new Map((countries as { id: string; capital: string | null; independent?: boolean }[]).filter((c) => c.independent !== false).map((c) => [c.id, c.capital]));

export class GameError extends Error {
  constructor(
    public code: string,
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

/**
 * The game's clock. A day starts at the player's own midnight: the browser sends its UTC offset
 * with every request and the server wraps the real time in a GameClock that carries it. Every
 * timestamp written to a save is still true UTC; only dayKey() looks at the offset.
 */
export class GameClock extends Date {
  offsetMin: number;
  constructor(ms: number, offsetMin = 0) {
    super(ms);
    this.offsetMin = Number.isFinite(offsetMin) ? Math.max(-720, Math.min(840, Math.round(offsetMin))) : 0;
  }
}
/** The current time on this device's own clock (browser code; the server builds its clock from the request). */
export const localNow = () => new GameClock(Date.now(), -new Date().getTimezoneOffset());
export const dayKey = (d: Date) => new Date(d.getTime() + ((d as GameClock).offsetMin ?? 0) * 60_000).toISOString().slice(0, 10);
/** Whole days from day key `a` to day key `b` (negative when b is earlier). */
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function emptyDaily(day: string): DailyCounters {
  return { day, briefingsCompleted: 0, newCountries: 0, diplomacyQuizzes: 0, perfectQuizzes: 0, continents: [], figuresViewed: 0, economyBriefings: 0, correctAnswers: 0 };
}

export function newPlayer(userId: string, username: string, now: Date): { state: PlayerState; ledger: LedgerEntry[] } {
  const day = dayKey(now);
  const state: PlayerState = {
    userId,
    username,
    avatar: { skin: 2, hair: 0, hairColor: 1, backdrop: 0 },
    coins: REWARDS.signupCoins,
    xp: 0,
    streak: { count: 0, best: 0, lastActiveDay: null, shields: 1 },
    quizRecords: {},
    inventory: [...STARTER_ITEMS],
    equipped: { outfit: "outfit-casual", background: "bg-basement", desk: "desk-folding", wallmap: "map-poster", monitor: "mon-laptop", bookshelf: "shelf-crate", plant: "plant-fern", rug: "rug-woven", display: [] },
    achievements: {},
    countriesExplored: [],
    figuresViewed: [],
    briefingsRead: [],
    categoryQuizzes: {},
    daily: emptyDaily(day),
    missions: { day, ids: pickMissions(userId, day), claimed: [] },
    stats: { quizzesCompleted: 0, perfectQuizzes: 0, correctAnswers: 0, questionsAnswered: 0 },
    createdAt: now.toISOString(),
    version: 0,
  };
  return { state, ledger: [entry(userId, "signup", REWARDS.signupCoins, 0, null, "Welcome bonus", now)] };
}

export function entry(userId: string, kind: LedgerKind, coins: number, xp: number, ref: string | null, note: string, now: Date): LedgerEntry {
  return { id: uid(), userId, kind, coins, xp, ref, note, at: now.toISOString() };
}

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** Ledger kinds that count as learning for the daily streak. */
const ACTIVE_KINDS = new Set<LedgerKind>(["quiz", "lesson", "report", "review", "drill", "course", "story", "practice", "expedition", "challenge", "daily", "duel"]);

export interface EngineResult {
  state: PlayerState;
  ledger: LedgerEntry[];
  events: GameEvents;
}

/** Applies XP/coins, then rank rewards and achievements, collecting celebration events. */
export function settle(before: PlayerState, s: PlayerState, ledger: LedgerEntry[], now: Date): EngineResult {
  const events: GameEvents = { achievements: [], coins: 0, xp: 0 };
  // any paid piece of learning counts as today's activity for the streak
  if (ledger.some((l) => ACTIVE_KINDS.has(l.kind))) ledger.push(...markActive(s, now));
  syncMission(s, now);
  // Achievements can cascade (e.g. "Collector" after a rank reward), so loop until stable.
  // Starter items added after a player signed up (e.g. the potted fern) arrive once, already placed.
  for (const id of STARTER_ITEMS) {
    if (s.inventory.includes(id)) continue;
    s.inventory.push(id);
    const item = CATALOG_BY_ID.get(id)!;
    const slot = item.slot as Exclude<typeof item.slot, "display">;
    if (item.slot !== "display" && !s.equipped[slot]) s.equipped[slot] = id;
  }
  for (let guard = 0; guard < 5; guard++) {
    let changed = false;
    // Rank rewards
    const lvl = levelFromXp(s.xp);
    for (const item of CATALOG) {
      if (item.rankReward && lvl.rankIndex >= item.minRank && !s.inventory.includes(item.id)) {
        s.inventory.push(item.id);
        changed = true;
      }
      // desk mastery rewards
      if (item.deskReward && !s.inventory.includes(item.id) && masteryOf(s.career?.deskXp[item.deskReward.desk] ?? 0).level >= item.deskReward.level) {
        s.inventory.push(item.id);
        events.items = [...(events.items ?? []), item.id];
        changed = true;
      }
    }
    for (const a of ACHIEVEMENTS) {
      if (!s.achievements[a.id] && a.progress(s) >= a.target) {
        s.achievements[a.id] = now.toISOString();
        s.coins += a.coins;
        s.xp += a.xp;
        ledger.push(entry(s.userId, "achievement", a.coins, a.xp, a.id, `Achievement: ${a.name}`, now));
        events.achievements.push(a.id);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const a = levelFromXp(before.xp);
  const b = levelFromXp(s.xp);
  if (b.level > a.level) events.levelUp = { from: a.level, to: b.level };
  if (b.rankIndex > a.rankIndex) events.rankUp = { from: RANKS[a.rankIndex].name, to: RANKS[b.rankIndex].name };
  events.coins = s.coins - before.coins;
  events.xp = s.xp - before.xp;
  s.version = before.version + 1;
  return { state: s, ledger, events };
}

/** Streak shields a player can hold at once. */
export const MAX_SHIELDS = 2;

/**
 * What the streak looks like right now, without changing anything. The streak counts days on
 * which the player finished a piece of learning (see markActive), not days they opened the game.
 * A missed day is covered by a streak shield; a longer gap ends the streak (nothing else is lost).
 */
export function streakView(p: PlayerState, now: Date) {
  const today = dayKey(now);
  const last = p.streak.lastActiveDay;
  const gap = last ? daysBetween(last, today) : 99;
  const doneToday = gap <= 0;
  const missed = Math.max(0, gap - 1);
  const alive = doneToday || missed <= p.streak.shields;
  return {
    /** the streak as it stands (0 once it has lapsed) */
    count: alive ? p.streak.count : 0,
    doneToday,
    /** shields that will be spent the next time the player is active */
    shieldsNeeded: doneToday ? 0 : alive ? missed : 0,
    lapsed: !alive && p.streak.count > 0,
    best: p.streak.best,
    shields: p.streak.shields,
  };
}

/**
 * Records that the player finished a piece of learning today (a lesson, quiz, review, drill or
 * mission step). The first one each day extends the streak and pays the daily streak bonus.
 * Mutates `s`; returns ledger entries to add.
 */
export function markActive(s: PlayerState, now: Date): LedgerEntry[] {
  const today = dayKey(now);
  const last = s.streak.lastActiveDay;
  if (last && daysBetween(last, today) <= 0) return [];
  const v = streakView(s, now);
  if (!last || v.lapsed || v.count === 0) s.streak.count = 1;
  else {
    s.streak.shields -= v.shieldsNeeded;
    s.streak.count += 1;
  }
  if (s.streak.count % 7 === 0) s.streak.shields = Math.min(MAX_SHIELDS, s.streak.shields + 1);
  s.streak.best = Math.max(s.streak.best, s.streak.count);
  s.streak.lastActiveDay = today;
  if (s.streak.count <= 1) return [];
  const bonus = REWARDS.streakDailyCoins + Math.min(20, Math.floor(s.streak.count / 7) * 5);
  s.coins += bonus;
  return [entry(s.userId, "streak", bonus, 0, today, `Daily streak day ${s.streak.count}`, now)];
}

/**
 * Called on every authenticated load. Rolls daily counters and missions over to the new day.
 * (The streak itself moves in markActive, when the player actually learns something.)
 */
export function touchDaily(p: PlayerState, now: Date): EngineResult {
  const today = dayKey(now);
  if (p.daily.day === today && p.missions.day === today) return { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 } };
  const s = clone(p);
  if (s.daily.day !== today) s.daily = emptyDaily(today);
  if (s.missions.day !== today) s.missions = { day: today, ids: pickMissions(s.userId, today), claimed: [] };
  return settle(p, s, [], now);
}

export interface QuizOutcome extends EngineResult {
  correct: number;
  total: number;
  perfect: boolean;
  firstCompletion: boolean;
  improved: boolean;
  results: { correct: boolean; answerIndex: number }[];
  attempt: QuizAttempt;
  /** every question of the quiz is now banked */
  done: boolean;
  /** XP paid for practice exercises and for finishing the lesson (included in the XP total) */
  practiceXp: number;
}

export function gradeQuiz(quiz: Quiz, answers: number[]) {
  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) throw new GameError("bad_answers", "Answer every question before submitting.");
  return quiz.questions.map((q, i) => ({ correct: answers[i] === q.answerIndex, answerIndex: q.answerIndex }));
}

export interface AnswerResult extends EngineResult {
  correct: boolean;
  answerIndex: number;
  explanation: string;
  context?: string;
  locked: boolean;
}

/**
 * Records the player's answer to one question and reveals the explanation. The first answer to
 * each question is locked in, so revealing the explanation cannot be used to change answers.
 */
export function answerQuestion(p: PlayerState, quiz: Quiz, index: number, choice: number, now: Date): AnswerResult {
  const q = quiz.questions[index];
  if (!q) throw new GameError("bad_question", "Unknown question.");
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.choices.length) throw new GameError("bad_choice", "Invalid choice.");
  const s = clone(p);
  if (!s.pendingQuiz || s.pendingQuiz.quizId !== quiz.id || s.pendingQuiz.answers.length !== quiz.questions.length) {
    const rec = s.quizRecords[quiz.id];
    const banked = rec?.partial && rec.answers?.length === quiz.questions.length ? rec.answers : null;
    s.pendingQuiz = { quizId: quiz.id, answers: banked ? [...banked] : quiz.questions.map(() => null) };
  }
  const existing = s.pendingQuiz.answers[index];
  const locked = existing !== null && existing !== undefined;
  const final = locked ? (existing as number) : choice;
  s.pendingQuiz.answers[index] = final;
  const res = locked ? { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 } } : settle(p, s, [], now);
  return { ...res, correct: final === q.answerIndex, answerIndex: q.answerIndex, explanation: q.explanation, context: q.context, locked };
}

/** True when a quiz is finished for good, so playing it again is unpaid practice. */
export const isReplay = (p: PlayerState, quizId: string) => !!p.quizRecords[quizId] && !p.quizRecords[quizId].partial;

/**
 * Starts (or resumes) a quiz. A first attempt that is already in progress is resumed rather than
 * reset, so a player cannot peek at explanations, restart and then answer perfectly for rewards.
 * A quiz that was partly banked by a Quick or Standard lesson resumes with those answers locked.
 * Completed quizzes can be replayed freely as practice.
 */
export function startQuiz(p: PlayerState, quiz: Quiz, now: Date): EngineResult & { resumed: (number | null)[] | null } {
  const pending = p.pendingQuiz;
  const n = quiz.questions.length;
  const rec = p.quizRecords[quiz.id];
  const banked = rec?.partial && rec.answers?.length === n ? rec.answers : null;
  if (pending && pending.quizId === quiz.id && pending.answers.length === n && (!rec || rec.partial)) {
    return { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 }, resumed: pending.answers };
  }
  const s = clone(p);
  s.pendingQuiz = { quizId: quiz.id, answers: banked ? [...banked] : quiz.questions.map(() => null) };
  return { ...settle(p, s, [], now), resumed: banked ? [...banked] : null };
}

/**
 * The questions a lesson of each depth asks, as indexes into the quiz. Quick asks 1 (a recall
 * question if there is one), Standard asks up to 3 (one per skill where possible), Deep asks all.
 */
export function lessonQuestions(quiz: { questions: { skill?: string }[] }, depth: LessonDepth): number[] {
  const qs = quiz.questions;
  const all = qs.map((_, i) => i);
  if (depth === "deep" || qs.length <= 1) return all;
  const first = (skill: string) => qs.findIndex((q) => (q.skill ?? "recall") === skill);
  if (depth === "quick") return [Math.max(0, first("recall"))];
  const picks = new Set<number>();
  for (const k of ["recall", "inference", "critical"]) if (first(k) >= 0) picks.add(first(k));
  for (const i of all) if (picks.size < Math.min(3, qs.length)) picks.add(i);
  return [...picks].sort((x, y) => x - y);
}

/** Coins a lesson of this depth can pay on a first run (its questions all right; the perfect bonus only when it covers the whole quiz). */
export function lessonMaxCoins(quiz: { questions: { skill?: "recall" | "inference" | "critical" }[] }, depth: LessonDepth): number {
  const idx = lessonQuestions(quiz, depth);
  const sum = idx.reduce((n, i) => n + SKILL_REWARDS[quiz.questions[i].skill ?? "recall"].coins, 0);
  return sum + (idx.length === quiz.questions.length && idx.length > 0 ? REWARDS.perfectBonusCoins : 0);
}

/** XP for each practice exercise of a news lesson answered correctly (paid once per exercise). */
export const PRACTICE_XP = 4;
/** XP for finishing a Quick lesson, so even the shortest session moves the bar. */
export const LESSON_FINISH_XP = 5;

export interface BankOptions {
  /** question indexes that must be answered before banking; "all" finishes the quiz */
  need: number[] | "all";
  depth?: LessonDepth;
  /** practice exercises the player got right in this lesson (ids from buildExercises) */
  practice?: { valid: string[]; right: string[] };
  /** how sure the player said they were, by question index */
  confidence?: Record<number, Confidence>;
}

/**
 * Banks the answers locked in so far. Rewards: each correct answer pays by its skill (20 coins +
 * 10 XP for recall, more for inference and critical thinking), +40/+30 when every question of the
 * quiz is right. Each question pays once: a Quick or Standard lesson banks its few questions and
 * the story counts as read; the remaining questions pay when they are answered later.
 * Anti-farming: once every question is banked, replays are free practice and never pay.
 * Grading uses the answers locked in by answerQuestion(), never answers sent at submit time.
 */
export function bankQuiz(p: PlayerState, quiz: Quiz, category: Category, now: Date, event: Pick<NewsEvent, "category" | "briefing" | "countries"> | undefined, opts: BankOptions): QuizOutcome {
  const pending = p.pendingQuiz;
  const n = quiz.questions.length;
  const prev = p.quizRecords[quiz.id];
  const replay = !!prev && !prev.partial;
  const need = opts.need === "all" || replay ? quiz.questions.map((_, i) => i) : opts.need;
  const got = pending && pending.quizId === quiz.id && pending.answers.length === n ? pending.answers : null;
  const banked = prev?.partial && prev.answers?.length === n ? prev.answers : quiz.questions.map(() => null);
  const merged = quiz.questions.map((_, i) => banked[i] ?? got?.[i] ?? null);
  if (need.some((i) => merged[i] === null || merged[i] === undefined)) throw new GameError("incomplete_quiz", "Answer every question before finishing.");
  const results = quiz.questions.map((q, i) => ({ correct: merged[i] !== null && merged[i] === q.answerIndex, answerIndex: merged[i] === null ? -1 : q.answerIndex }));
  const answered = merged.filter((a) => a !== null).length;
  const correct = results.filter((r) => r.correct).length;
  const done = answered === n;
  const perfect = done && correct === n;
  const s = clone(p);
  const prevBest = prev?.bestCorrect ?? 0;
  const firstCompletion = !prev;
  const fresh = replay ? [] : quiz.questions.map((_, i) => i).filter((i) => banked[i] === null && merged[i] !== null);
  let coins = 0;
  let xp = 0;
  for (const i of fresh) {
    if (!results[i].correct) continue;
    const k = SKILL_REWARDS[quiz.questions[i].skill ?? "recall"];
    coins += k.coins;
    xp += k.xp;
  }
  if (!replay && perfect) {
    coins += REWARDS.perfectBonusCoins;
    xp += REWARDS.perfectBonusXp;
  }
  // practice exercises: a little XP each, once
  const credited = new Set(prev?.ex ?? []);
  let practiceXp = 0;
  if (!replay && opts.practice) {
    const valid = new Set(opts.practice.valid);
    for (const id of opts.practice.right) {
      if (!valid.has(id) || credited.has(id)) continue;
      credited.add(id);
      practiceXp += PRACTICE_XP;
    }
  }
  if (firstCompletion) practiceXp += LESSON_FINISH_XP;
  xp += practiceXp;
  s.coins += coins;
  s.xp += xp;
  s.pendingQuiz = done ? null : { quizId: quiz.id, answers: merged };
  const depthRank = (d?: LessonDepth) => (d ? LESSON_DEPTHS.indexOf(d) : -1);
  const depth = done ? "deep" : depthRank(opts.depth) > depthRank(prev?.depth) ? opts.depth : prev?.depth;
  s.quizRecords[quiz.id] = {
    bestCorrect: Math.max(replay ? prevBest : 0, correct),
    total: n,
    attempts: (prev?.attempts ?? 0) + (replay || firstCompletion ? 1 : 0),
    perfect: !!prev?.perfect || perfect,
    coinsAwarded: (prev?.coinsAwarded ?? 0) + coins,
    xpAwarded: (prev?.xpAwarded ?? 0) + xp,
    firstCompletedAt: prev?.firstCompletedAt ?? now.toISOString(),
    lastAttemptAt: now.toISOString(),
    ...(done ? {} : { partial: true, answers: merged }),
    ...(depth ? { depth } : {}),
    ...(credited.size ? { ex: [...credited] } : {}),
  };
  const freshRight = fresh.filter((i) => results[i].correct).length;
  s.stats.questionsAnswered += replay ? n : fresh.length;
  s.stats.correctAnswers += replay ? correct : freshRight;
  if (firstCompletion) {
    s.stats.quizzesCompleted += 1;
    s.categoryQuizzes[category] = (s.categoryQuizzes[category] ?? 0) + 1;
    if (!s.briefingsRead.includes(quiz.eventId)) s.briefingsRead.push(quiz.eventId);
    s.daily.briefingsCompleted += 1;
    if (category === "diplomacy") s.daily.diplomacyQuizzes += 1;
    if (["economy", "trade", "energy", "sanctions"].includes(category)) s.daily.economyBriefings += 1;
    if (event) collectNewsCards(s, event, now);
  }
  if (perfect && !prev?.perfect) {
    s.stats.perfectQuizzes += 1;
    if (!replay) s.daily.perfectQuizzes += 1;
  }
  if (!replay) {
    s.daily.correctAnswers += freshRight;
    // analyst career: the story's desk gains mastery, critical-thinking answers train tradecraft
    const desk = deskOf(category);
    addDeskXp(s, desk, xp, now);
    const critical = fresh.filter((i) => results[i].correct && quiz.questions[i].skill === "critical").length;
    if (critical) addDeskXp(s, "tradecraft", critical * 8, now);
    const c = career(s, now);
    for (const i of fresh) {
      const q = quiz.questions[i];
      tally(c, desk, results[i].correct);
      tally(c, q.type === "map" || q.type === "country_id" ? "geo" : (q.skill ?? "recall"), results[i].correct);
      const conf = opts.confidence?.[i];
      if (conf) calibrate(c, conf, results[i].correct);
      for (const id of event?.countries.slice(0, 3) ?? []) countryTally(c, id, "news", results[i].correct);
    }
    logWeek(s, now, { xp, right: freshRight, answered: fresh.length, stories: firstCompletion ? 1 : 0 });
  }
  const ledger: LedgerEntry[] = [];
  if (coins || xp) ledger.push(entry(s.userId, "quiz", coins, xp, quiz.id, done ? `Quiz ${correct}/${n}${perfect ? " (perfect)" : ""}` : `Lesson ${correct}/${answered}`, now));
  if (!replay) ledger.push(...markActive(s, now));
  const settled = settle(p, s, ledger, now);
  const attempt: QuizAttempt = { id: uid(), userId: s.userId, quizId: quiz.id, eventId: quiz.eventId, answers: merged.map((a) => a ?? -1), correct, total: n, coins, xp, at: now.toISOString() };
  return { ...settled, correct, total: done ? n : answered, perfect, firstCompletion, improved: correct > prevBest, results, attempt, done, practiceXp };
}

/** Finishes a quiz: every question must be answered. See bankQuiz for the reward rules. */
export function completeQuiz(p: PlayerState, quiz: Quiz, category: Category, now: Date, event?: Pick<NewsEvent, "category" | "briefing" | "countries">): QuizOutcome {
  return bankQuiz(p, quiz, category, now, event, { need: "all" });
}

export function purchase(p: PlayerState, itemId: string, now: Date): EngineResult {
  const item = CATALOG_BY_ID.get(itemId);
  if (!item) throw new GameError("unknown_item", "That item does not exist.", 404);
  if (p.inventory.includes(itemId)) throw new GameError("owned", "You already own this item.");
  if (item.rankReward) throw new GameError("rank_reward", "This item is awarded automatically when you reach its rank.");
  if (item.deskReward) throw new GameError("desk_reward", "This item is awarded for desk mastery. Level up that desk to earn it.");
  if (item.chestOnly) throw new GameError("chest_only", "This collectible is only found in gold dossier chests.");
  const rank = levelFromXp(p.xp).rankIndex;
  if (rank < item.minRank) throw new GameError("rank_locked", `Reach the rank of ${RANKS[item.minRank].name} to unlock this item.`, 403);
  if (p.coins < item.price) throw new GameError("insufficient_funds", "Not enough coins yet. Complete more briefings to earn some!", 402);
  const s = clone(p);
  s.coins -= item.price;
  s.inventory.push(itemId);
  return settle(p, s, [entry(s.userId, "purchase", -item.price, 0, itemId, `Bought ${item.name}`, now)], now);
}

export function equip(p: PlayerState, itemId: string | null, slot: string, now: Date): EngineResult {
  const s = clone(p);
  if (slot === "display") {
    if (!itemId) throw new GameError("bad_item", "Choose a collectible.");
    const item = CATALOG_BY_ID.get(itemId);
    if (!item || item.slot !== "display") throw new GameError("bad_item", "That item is not a collectible.");
    if (!s.inventory.includes(itemId)) throw new GameError("not_owned", "You do not own this item.", 403);
    const shelf = s.equipped.display ?? [];
    if (shelf.includes(itemId)) s.equipped.display = shelf.filter((x) => x !== itemId);
    else {
      if (shelf.length >= MAX_DISPLAY) throw new GameError("shelf_full", `Your display shelf holds ${MAX_DISPLAY} models. Remove one first.`);
      s.equipped.display = [...shelf, itemId];
    }
    return settle(p, s, [], now);
  }
  const valid = ["outfit", "headwear", "accessory", "background", "desk", "wallmap", "monitor", "bookshelf", "flag", "globe", "plant", "lamp", "rug", "pet"] as const;
  type V = (typeof valid)[number];
  if (!valid.includes(slot as V)) throw new GameError("bad_slot", "Unknown slot.");
  if (itemId === null) {
    if (["outfit", "background", "desk"].includes(slot)) throw new GameError("required_slot", "This slot always needs an item.");
    delete s.equipped[slot as V];
    return settle(p, s, [], now);
  }
  const item = CATALOG_BY_ID.get(itemId);
  if (!item || item.slot !== slot) throw new GameError("bad_item", "That item does not fit this slot.");
  if (!s.inventory.includes(itemId)) throw new GameError("not_owned", "You do not own this item.", 403);
  s.equipped[slot as V] = itemId;
  return settle(p, s, [], now);
}

export function exploreCountry(p: PlayerState, countryId: string, now: Date): EngineResult {
  if (!COUNTRY_IDS.has(countryId)) throw new GameError("unknown_country", "Unknown country.", 404);
  if (p.countriesExplored.includes(countryId)) return { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 } };
  const s = clone(p);
  s.countriesExplored.push(countryId);
  s.daily.newCountries += 1;
  const region = REGION_BY_ID.get(countryId);
  if (region && !s.daily.continents.includes(region)) s.daily.continents.push(region);
  s.xp += REWARDS.exploreCountryXp;
  if (CAPITAL_BY_ID.get(countryId)) addCard(career(s, now), `C:${countryId}`, now, { d: "diplomacy" });
  return settle(p, s, [entry(s.userId, "explore", 0, REWARDS.exploreCountryXp, countryId, "Explored a new country", now)], now);
}

export function viewFigure(p: PlayerState, figureId: string, validIds: Set<string>, now: Date): EngineResult {
  if (!validIds.has(figureId)) throw new GameError("unknown_figure", "Unknown political figure.", 404);
  if (p.figuresViewed.includes(figureId)) return { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 } };
  const s = clone(p);
  s.figuresViewed.push(figureId);
  s.daily.figuresViewed += 1;
  addCard(career(s, now), `F:${figureId}`, now, { d: "power" });
  return settle(p, s, [], now);
}

export function claimMission(p: PlayerState, missionId: string, now: Date): EngineResult {
  const def = MISSIONS_BY_ID.get(missionId);
  if (!def || !p.missions.ids.includes(missionId)) throw new GameError("unknown_mission", "That mission is not active today.", 404);
  if (p.missions.claimed.includes(missionId)) throw new GameError("claimed", "Reward already claimed.");
  if (def.progress(p.daily) < def.target) throw new GameError("incomplete", "Mission not complete yet.");
  const s = clone(p);
  s.missions.claimed.push(missionId);
  s.coins += def.coins;
  s.xp += def.xp;
  return settle(p, s, [entry(s.userId, "mission", def.coins, def.xp, missionId, `Mission: ${def.title}`, now)], now);
}

export { AVATAR_LIMITS };

export function updateAvatar(p: PlayerState, avatar: AvatarConfig, now: Date): EngineResult {
  const next: Record<string, number> = {};
  for (const k of Object.keys(AVATAR_LIMITS) as (keyof typeof AVATAR_LIMITS)[]) {
    const v = avatar[k];
    if (v === undefined && !(REQUIRED_AVATAR_KEYS as readonly string[]).includes(k)) continue;
    if (!Number.isInteger(v) || v! < 0 || v! >= AVATAR_LIMITS[k]) throw new GameError("bad_avatar", "Invalid avatar option.");
    next[k] = v!;
  }
  const s = clone(p);
  s.avatar = next as unknown as AvatarConfig;
  return settle(p, s, [], now);
}

export const USERNAME_RE = /^[A-Za-z0-9_.-]{3,20}$/;

// ---------------------------------------------------------------- trend books (HQ library)

export const TREND_REWARDS = {
  followXp: 10,
  quizCoinsPerCorrect: 8,
  quizXpPerCorrect: 10,
  quizPerfectCoins: 15,
  predictionCoins: 30,
  predictionXp: 25,
  /** for taking part in a prediction you got wrong */
  predictionTryXp: 5,
  /** each followed trend beyond the first adds 10% to book rewards, up to +50% */
  followBonusStep: 0.1,
  followBonusMax: 0.5,
} as const;

/** Reward multiplier for book rewards: following more trends earns more. */
export function followBonus(p: PlayerState): number {
  const n = Object.values(p.trendBooks ?? {}).filter((b) => b.following).length;
  return 1 + Math.min(TREND_REWARDS.followBonusMax, Math.max(0, n - 1) * TREND_REWARDS.followBonusStep);
}

/** Pages in a trend's book: one per linked story the player has read (finished its quiz). */
export function trendPages(p: PlayerState, t: PublicTrend): string[] {
  return t.links.filter((l) => p.briefingsRead.includes(l.eventId)).map((l) => l.eventId);
}

/** The connect-the-dots quiz opens once every story of the trend still on the map is read (and at least 2). */
export function connectQuizOpen(p: PlayerState, t: PublicTrend): boolean {
  const read = new Set(trendPages(p, t));
  return read.size >= 2 && t.links.filter((l) => l.live).every((l) => read.has(l.eventId));
}

export function followTrend(p: PlayerState, t: PublicTrend, follow: boolean, now: Date): EngineResult {
  const s = clone(p);
  s.trendBooks = s.trendBooks ?? {};
  const book = s.trendBooks[t.id];
  if (!follow) {
    if (book) book.following = false;
    return settle(p, s, [], now);
  }
  if (t.status !== "active" && !book) throw new GameError("trend_retired", "This trend has ended, so it can't be followed any more.");
  const ledger: LedgerEntry[] = [];
  const b = book ?? { followedAt: now.toISOString(), following: true };
  b.following = true;
  if (!b.followRewarded) {
    b.followRewarded = true;
    s.xp += TREND_REWARDS.followXp;
    ledger.push(entry(s.userId, "trend", 0, TREND_REWARDS.followXp, t.id, `Followed trend: ${t.name}`, now));
  }
  s.trendBooks[t.id] = b;
  return settle(p, s, ledger, now);
}

export interface ConnectQuizOutcome extends EngineResult {
  correct: number;
  total: number;
  coins: number;
  xp: number;
  results: { id: string; correct: boolean; answer: string; explanation: string }[];
}

export function submitConnectQuiz(p: PlayerState, t: PublicTrend, all: PublicTrend[], answers: Record<string, string>, now: Date): ConnectQuizOutcome {
  const book = p.trendBooks?.[t.id];
  if (!book?.following) throw new GameError("not_following", "Follow this trend to open its book first.");
  if (!connectQuizOpen(p, t)) throw new GameError("quiz_locked", "Read every story in this trend first.");
  const qs = connectQuiz(t, all);
  if (!qs.length) throw new GameError("no_quiz", "This trend doesn't have enough stories for a quiz yet.");
  const results = qs.map((q) => ({ id: q.id, correct: answers[q.id] === q.answer, answer: q.answer, explanation: q.explanation }));
  const correct = results.filter((r) => r.correct).length;
  const total = qs.length;
  const s = clone(p);
  const b = s.trendBooks![t.id];
  let coins = 0;
  let xp = 0;
  const ledger: LedgerEntry[] = [];
  if (!b.quiz) {
    const bonus = followBonus(p);
    coins = Math.round((correct * TREND_REWARDS.quizCoinsPerCorrect + (correct === total ? TREND_REWARDS.quizPerfectCoins : 0)) * bonus);
    xp = Math.round(correct * TREND_REWARDS.quizXpPerCorrect * bonus);
    s.coins += coins;
    s.xp += xp;
    if (coins || xp) ledger.push(entry(s.userId, "trend", coins, xp, t.id, `Connect the dots ${correct}/${total}: ${t.name}`, now));
    b.quiz = { correct, total, at: now.toISOString(), coins, xp };
  } else if (correct > b.quiz.correct) {
    b.quiz = { ...b.quiz, correct, total, at: now.toISOString() };
  }
  return { ...settle(p, s, ledger, now), correct, total, coins, xp, results };
}

export function answerPrediction(p: PlayerState, t: PublicTrend, predictionId: string, choice: number, now: Date): EngineResult {
  const pr = t.predictions?.find((x) => x.id === predictionId);
  if (!pr) throw new GameError("unknown_prediction", "That prediction does not exist.", 404);
  if (!p.trendBooks?.[t.id]?.following) throw new GameError("not_following", "Follow this trend to make predictions.");
  if (pr.answer !== undefined || dayKey(now) > pr.closesAt) throw new GameError("prediction_closed", "This prediction is closed.");
  if (!Number.isInteger(choice) || choice < 0 || choice >= pr.options.length) throw new GameError("bad_choice", "Pick one of the options.");
  const s = clone(p);
  const b = s.trendBooks![t.id];
  b.predictions = b.predictions ?? {};
  if (b.predictions[predictionId]) throw new GameError("already_predicted", "You already made this prediction.");
  b.predictions[predictionId] = { choice, at: now.toISOString() };
  return settle(p, s, [], now);
}

export function claimPrediction(p: PlayerState, t: PublicTrend, predictionId: string, now: Date): EngineResult {
  const pr = t.predictions?.find((x) => x.id === predictionId);
  const mine = p.trendBooks?.[t.id]?.predictions?.[predictionId];
  if (!pr || !mine) throw new GameError("unknown_prediction", "You didn't make this prediction.", 404);
  if (pr.answer === undefined) throw new GameError("not_resolved", "We don't know what happened yet. Check back later.");
  if (mine.claimedAt) throw new GameError("claimed", "You already collected this reward.");
  const s = clone(p);
  const m = s.trendBooks![t.id].predictions![predictionId];
  const right = mine.choice === pr.answer;
  const bonus = followBonus(p);
  const coins = right ? Math.round(TREND_REWARDS.predictionCoins * bonus) : 0;
  const xp = right ? Math.round(TREND_REWARDS.predictionXp * bonus) : TREND_REWARDS.predictionTryXp;
  m.claimedAt = now.toISOString();
  m.correct = right;
  s.coins += coins;
  s.xp += xp;
  return settle(p, s, [entry(s.userId, "trend", coins, xp, `${t.id}:${predictionId}`, `Prediction ${right ? "right" : "checked"}: ${t.name}`, now)], now);
}
