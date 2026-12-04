// One entry point for every career action, shared by the server route and the in-browser demo
// backend. Content lookups are injected so this file never imports the Academy answer keys.
import type { NewsEvent, PlayerState } from "../types";
import type { FieldReportInput } from "../learn/grade";
import type { Course, Lesson } from "../learn/types";
import { answerLesson, chooseMajor, completeLesson, finishDrill, openChest, reviewCard, startLesson, submitExercise, submitReport } from "./career";
import { GameError, type EngineResult } from "./engine";
import { guessMystery } from "./mystery";
import { playChapter, type StoryInput } from "./story";

export type CareerAction =
  | { action: "major"; desk: string }
  | { action: "lesson_start"; lessonId: string }
  | { action: "lesson_answer"; lessonId: string; index: number; choice: number }
  | { action: "lesson_complete"; lessonId: string }
  | { action: "exercise"; lessonId: string; text: string }
  | { action: "report"; eventId: string; report: FieldReportInput }
  | { action: "review"; cardId: string; choiceId: string }
  | { action: "drill"; drillId: string; score: number }
  | { action: "chest"; chest: string }
  | { action: "mystery"; guess: string }
  | ({ action: "story" } & StoryInput);

export interface CareerContext {
  findLesson: (id: string) => { course: Course; lesson: Lesson } | null;
  findEvent: (id: string) => NewsEvent | null;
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
      const r = reviewCard(p, a.cardId, a.choiceId, now);
      return { ...r, data: { correct: r.correct, box: r.box, mastered: r.mastered } };
    }
    case "drill": {
      const r = finishDrill(p, a.drillId, a.score, now);
      return { ...r, data: { coins: r.coins, xp: r.xp, best: r.best } };
    }
    case "chest": {
      const r = openChest(p, a.chest, now);
      return { ...r, data: { coins: r.coins, xp: r.xp, item: r.item } };
    }
    case "mystery": {
      const r = guessMystery(p, a.guess, now);
      return { ...r, data: { correct: r.correct, done: r.done, coins: r.coins, xp: r.xp, target: r.target } };
    }
    case "story": {
      const r = playChapter(p, { chapterId: a.chapterId, choices: a.choices, intel: a.intel, warmup: a.warmup, reflection: a.reflection }, now);
      return { state: r.state, ledger: r.ledger, events: r.events, data: { ...r.outcome } };
    }
  }
}
