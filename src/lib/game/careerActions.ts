// One entry point for every career action, shared by the server route and the in-browser demo
// backend. Content lookups are injected so this file never imports the Academy answer keys.
import type { Confidence, LessonDepth, NewsEvent, PlayerState, Quiz } from "../types";
import type { FieldReportInput } from "../learn/grade";
import type { Course, Lesson } from "../learn/types";
import type { Challenge } from "@/data/challenges";
import { buildExercises } from "../learn/newsLesson";
import { answerLesson, chooseMajor, completeLesson, finishDrill, openChest, reviewCard, startLesson, submitExercise, submitReport } from "./career";
import { bankQuiz, dayKey, GameError, lessonQuestions, type EngineResult } from "./engine";
import { answerDaily, claimLeague, dailyProgress, dailyQuiz, toPublicDaily } from "./daily";
import { answerChallenge, claimMissionReward, ensureMission, finishMissionMap, savePrefs, skipMissionReview, type MissionContext } from "./mission";
import { guessMystery } from "./mystery";
import { playChapter, type StoryInput } from "./story";

export type CareerAction =
  | { action: "major"; desk: string }
  | { action: "lesson_start"; lessonId: string }
  | { action: "lesson_answer"; lessonId: string; index: number; choice: number }
  | { action: "lesson_complete"; lessonId: string }
  | { action: "exercise"; lessonId: string; text: string }
  | { action: "report"; eventId: string; report: FieldReportInput }
  | { action: "review"; cardId: string; choiceId: string; confidence?: Confidence }
  | { action: "drill"; drillId: string; score: number; missed?: string[] }
  | { action: "chest"; chest: string }
  | { action: "mystery"; guess: string }
  | ({ action: "story" } & StoryInput)
  /** banks the answers of a news lesson at the given depth (Quick, Standard or Deep) */
  | { action: "news_bank"; quizId: string; depth: LessonDepth; practice?: string[]; confidence?: Record<string, Confidence> }
  /** builds or refreshes today's mission; `minutes` changes the daily commitment */
  | { action: "mission"; minutes?: number }
  | { action: "mission_map"; found: Record<string, boolean> }
  | { action: "mission_claim" }
  | { action: "mission_skip" }
  | { action: "daily" }
  | { action: "daily_answer"; index: number; choice: number }
  | { action: "league" }
  | { action: "league_claim" }
  | { action: "challenge"; id: string; choice: number; confidence?: Confidence }
  | { action: "prefs"; interests?: string[]; familiarity?: number; minutes?: number; onboarded?: boolean; social?: "open" | "off" };

export interface CareerContext {
  findLesson: (id: string) => { course: Course; lesson: Lesson } | null;
  findEvent: (id: string) => NewsEvent | null;
  findQuiz?: (id: string) => Quiz | null;
  findChallenge?: (id: string) => Challenge | null;
  /** everything today's mission is built from */
  mission?: MissionContext;
  /** the player's place in last week's league, read from shared storage by the caller */
  league?: { lastWeek: { week: string; place: number; total?: number } | null };
}

export type CareerResult = EngineResult & { data: Record<string, unknown> };

export function runCareer(p: PlayerState, a: CareerAction, ctx: CareerContext, now: Date): CareerResult {
  const lesson = () => {
    const l = "lessonId" in a ? ctx.findLesson(a.lessonId) : null;
    if (!l) throw new GameError("unknown_lesson", "That lesson doesn't exist.", 404);
    return l;
  };
  switch (a.action) {
    case "major":
      return { ...chooseMajor(p, a.desk, now), data: {} };
    case "lesson_start": {
      const { course, lesson: l } = lesson();
      const r = startLesson(p, course, l, now);
      return { ...r, data: { resumed: r.resumed, replay: r.replay } };
    }
    case "lesson_answer": {
      const r = answerLesson(p, lesson().lesson, a.index, a.choice, now);
      return { ...r, data: { correct: r.correct, answer: r.answer, why: r.why } };
    }
    case "lesson_complete": {
      const { course, lesson: l } = lesson();
      const r = completeLesson(p, course, l, now);
      return { ...r, data: { correct: r.correct, total: r.total, coins: r.coins, xp: r.xp, first: r.first, courseDone: r.courseDone, results: r.results } };
    }
    case "exercise": {
      const { course, lesson: l } = lesson();
      const r = submitExercise(p, course, l, a.text, now);
      return { ...r, data: { grade: r.grade, coins: r.coins, xp: r.xp } };
    }
    case "report": {
      const e = ctx.findEvent(a.eventId);
      if (!e) throw new GameError("unknown_event", "That story is no longer on the map.", 404);
      const r = submitReport(p, e, a.report, now);
      return { ...r, data: { grade: r.grade, coins: r.coins, xp: r.xp } };
    }
    case "review": {
      const r = reviewCard(p, a.cardId, a.choiceId, now, a.confidence);
      return { ...r, data: { correct: r.correct, box: r.box, mastered: r.mastered, nextDays: r.nextDays, fromBox: r.fromBox } };
    }
    case "drill": {
      const r = finishDrill(p, a.drillId, a.score, now, a.missed);
      return { ...r, data: { coins: r.coins, xp: r.xp, best: r.best, added: r.added } };
    }
    case "chest": {
      const r = openChest(p, a.chest, now);
      return { ...r, data: { coins: r.coins, xp: r.xp, item: r.item } };
    }
    case "mystery": {
      const r = guessMystery(p, a.guess, now);
      return { ...r, data: { correct: r.correct, done: r.done, coins: r.coins, xp: r.xp, target: r.target } };
    }
    case "news_bank": {
      const quiz = ctx.findQuiz?.(a.quizId);
      if (!quiz) throw new GameError("unknown_quiz", "That story is no longer on the map.", 404);
      const e = ctx.findEvent(quiz.eventId) ?? undefined;
      const confidence: Record<number, Confidence> = {};
      for (const [k, v] of Object.entries(a.confidence ?? {})) confidence[Number(k)] = v;
      const r = bankQuiz(p, quiz, quiz.category, now, e, {
        need: lessonQuestions(quiz, a.depth),
        depth: a.depth,
        practice: e ? { valid: buildExercises(e).map((x) => x.id), right: a.practice ?? [] } : undefined,
        confidence,
      });
      return { ...r, data: { correct: r.correct, total: r.total, perfect: r.perfect, firstCompletion: r.firstCompletion, coins: r.attempt.coins, xp: r.attempt.xp, results: r.results, done: r.done, practiceXp: r.practiceXp } };
    }
    case "mission": {
      if (!ctx.mission) throw new GameError("unavailable", "Today's mission isn't available right now.");
      const r = ensureMission(p, ctx.mission, a.minutes, now);
      // the text of the mission's challenges (never their answers)
      const ids = (r.state.career?.mission?.steps ?? []).flatMap((x) => (x.kind === "challenge" ? [x.id] : []));
      const challenges = ids.map((id) => ctx.findChallenge?.(id)).filter((c): c is Challenge => !!c).map(({ id, desk, concept, scenario, question, choices }) => ({ id, desk, concept, scenario, question, choices }));
      return { ...r, data: { challenges } };
    }
    case "mission_map": {
      const r = finishMissionMap(p, a.found, now);
      return { ...r, data: { xp: r.xp, right: r.right, total: r.total } };
    }
    case "daily": {
      const qs = dailyQuiz(dayKey(now));
      const progress = dailyProgress(p, now);
      // answers are revealed only for questions already answered
      return { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 }, data: { day: dayKey(now), questions: toPublicDaily(qs), progress, answers: qs.slice(0, progress.length).map((q) => ({ answer: q.answer, why: q.why })) } };
    }
    case "daily_answer": {
      const r = answerDaily(p, a.index, a.choice, now);
      return { ...r, data: { correct: r.correct, answer: r.answer, why: r.why, result: r.result, done: r.done, coins: r.coins, xp: r.xp, bonus: r.bonus } };
    }
    case "league":
    case "league_claim": {
      // standings live in shared storage, which only the caller can reach
      if (!ctx.league) throw new GameError("unavailable", "The league isn't available right now.");
      if (a.action === "league") return { state: p, ledger: [], events: { achievements: [], coins: 0, xp: 0 }, data: {} };
      const last = ctx.league.lastWeek;
      if (!last) throw new GameError("no_result", "You did not take part in last week's league.");
      const r = claimLeague(p, last.week, last.place, now, last.total ?? 0);
      return { ...r, data: { coins: r.coins, place: last.place, promoted: r.promoted, tier: r.tier } };
    }
    case "mission_skip":
      return { ...skipMissionReview(p, now), data: {} };
    case "mission_claim": {
      const r = claimMissionReward(p, now);
      return { ...r, data: { coins: r.coins, xp: r.xp, streak: r.streak } };
    }
    case "challenge": {
      const ch = ctx.findChallenge?.(a.id);
      if (!ch) throw new GameError("unknown_challenge", "That challenge doesn't exist.", 404);
      const r = answerChallenge(p, ch, a.choice, a.confidence, now);
      return { ...r, data: { correct: r.correct, answer: r.answer, why: r.why, concept: r.concept, coins: r.coins, xp: r.xp, first: r.first } };
    }
    case "prefs":
      return { ...savePrefs(p, a, now), data: {} };
    case "story": {
      const r = playChapter(p, { chapterId: a.chapterId, choices: a.choices, intel: a.intel, warmup: a.warmup, reflection: a.reflection }, now);
      return { state: r.state, ledger: r.ledger, events: r.events, data: { ...r.outcome } };
    }
  }
}
