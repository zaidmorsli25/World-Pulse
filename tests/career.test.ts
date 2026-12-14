import { describe, expect, it } from "vitest";
import { buildDemoContent } from "@/data/demo/events";
import { COURSES, findLesson, toPublicCourses } from "@/data/academy";
import { COURSE_TOTAL, LESSON_TOTAL } from "@/data/academy/count";
import { BLOCS, CHOKEPOINTS, CLAIMS } from "@/data/drills";
import { CATALOG } from "@/lib/game/catalog";
import {
  answerLesson,
  completeLesson,
  DRILL_PAID_RUNS,
  dossierTasks,
  finishDrill,
  openChest,
  reviewCard,
  REVIEW_PAID_PER_DAY,
  startLesson,
  submitExercise,
  submitReport,
} from "@/lib/game/career";
import { runCareer } from "@/lib/game/careerActions";
import { answerQuestion, completeQuiz, GameError, newPlayer, purchase, startQuiz } from "@/lib/game/engine";
import { masteryOf, MASTERY_XP } from "@/lib/game/desks";
import { distanceAndBearing, guessMystery, MYSTERY_MAX_GUESSES, MYSTERY_REWARDS, mysteryClues, mysteryTarget } from "@/lib/game/mystery";
import { gradeExercise, gradeFieldReport, looksLikeWriting } from "@/lib/learn/grade";
import type { PlayerState } from "@/lib/types";

const T0 = new Date("2026-06-10T09:00:00Z");
const content = buildDemoContent(T0);
const fresh = () => newPlayer("u1", "tester", T0).state;
const ctx = { findLesson, findEvent: (id: string) => content.events.find((e) => e.id === id) ?? null };

function passLesson(p: PlayerState, lessonId: string, right = true): PlayerState {
  const { course, lesson } = findLesson(lessonId)!;
  let s = startLesson(p, course, lesson, T0).state;
  lesson.questions.forEach((q, i) => (s = answerLesson(s, lesson, i, right ? q.answer : (q.answer + 1) % q.choices.length, T0).state));
  return completeLesson(s, course, lesson, T0).state;
}

function finishNewsQuiz(p: PlayerState, idx = 0): PlayerState {
  const quiz = content.quizzes[idx];
  let s = startQuiz(p, quiz, T0).state;
  quiz.questions.forEach((q, i) => (s = answerQuestion(s, quiz, i, q.answerIndex, T0).state));
  const event = content.events.find((e) => e.id === quiz.eventId);
  return completeQuiz(s, quiz, quiz.category, T0, event).state;
}

describe("academy content", () => {
  it("has well-formed lessons and the browser-safe totals match", () => {
    expect(COURSES).toHaveLength(COURSE_TOTAL);
    const lessons = COURSES.flatMap((c) => c.lessons);
    expect(lessons).toHaveLength(LESSON_TOTAL);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    for (const l of lessons) {
      expect(l.questions.length).toBe(5);
      for (const q of l.questions) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
        expect(new Set(q.choices).size).toBe(q.choices.length);
        expect(q.why.length).toBeGreaterThan(10);
      }
      expect(l.keyTerms.length).toBeGreaterThan(0);
    }
  });

  it("spreads right answers across all choice positions, so always picking B can't pass", () => {
    const counts = [0, 0, 0, 0];
    for (const l of COURSES.flatMap((c) => c.lessons)) for (const q of l.questions) counts[q.answer]!++;
    const total = counts.reduce((a, b) => a + b, 0);
    for (const n of counts) expect(n / total).toBeLessThan(0.35);
    for (const n of counts) expect(n / total).toBeGreaterThan(0.15);
  });

  it("keeps each answer key pointing at the same text after the choices are reordered", () => {
    const { lesson } = findLesson("pow-reading")!;
    expect(lesson.questions[0]!.choices[lesson.questions[0]!.answer]).toBe("About plus or minus 3 points");
    expect(toPublicCourses().find((c) => c.id === "power-and-elections")!.lessons.find((l) => l.id === "pow-reading")!.questions[0]!.choices).toEqual(lesson.questions[0]!.choices);
  });

  it("starts a half-finished lesson saved under the old choice order afresh", () => {
    const { course, lesson } = findLesson("tc-bluf")!;
    const p = fresh();
    p.career = { ...startLesson(p, course, lesson, T0).state.career!, pendingLesson: { id: lesson.id, answers: lesson.questions.map(() => 1) } };
    const r = startLesson(p, course, lesson, T0);
    expect(r.resumed).toBeNull();
    expect(r.state.career!.pendingLesson!.answers.every((a) => a === null)).toBe(true);
    expect(() => completeLesson(p, course, lesson, T0)).toThrow();
  });

  it("never sends answer keys to the browser", () => {
    const json = JSON.stringify(toPublicCourses());
    expect(json).not.toContain('"answer"');
    expect(json).not.toContain('"why"');
  });
});

describe("lessons", () => {
  it("pays on the first completion only and records a certificate when a course is done", () => {
    const course = COURSES[0];
    let p = fresh();
    const before = p.coins;
    for (const l of course.lessons) p = passLesson(p, l.id);
    expect(p.coins).toBeGreaterThan(before);
    expect(p.career!.certs[course.id]).toBeTruthy();
    const again = passLesson(p, course.lessons[0].id);
    expect(again.coins).toBe(p.coins);
  });

  it("locks the first answer so a question cannot be retried for credit", () => {
    const { course, lesson } = findLesson(COURSES[0].lessons[0].id)!;
    let s = startLesson(fresh(), course, lesson, T0).state;
    const q = lesson.questions[0];
    s = answerLesson(s, lesson, 0, (q.answer + 1) % q.choices.length, T0).state;
    const retry = answerLesson(s, lesson, 0, q.answer, T0);
    expect(retry.correct).toBe(false);
    expect(retry.state).toBe(s);
  });

  it("refuses to complete a lesson whose quiz is unfinished", () => {
    const { course, lesson } = findLesson(COURSES[0].lessons[0].id)!;
    const s = startLesson(fresh(), course, lesson, T0).state;
    expect(() => completeLesson(s, course, lesson, T0)).toThrow(GameError);
  });
});

describe("written work grading (no AI)", () => {
  const { course, lesson } = findLesson(COURSES.flatMap((c) => c.lessons).find((l) => l.exercise)!.id)!;
  const ex = lesson.exercise!;

  it("rejects gibberish", () => {
    expect(looksLikeWriting("asdf asdf asdf qwer qwer qwer zxcv zxcv").ok).toBe(false);
    expect(gradeExercise(ex, "asdf asdf asdf qwer qwer qwer zxcv zxcv zxcv asdf", "").score).toBeLessThan(20);
  });

  it("rewards a reasoned answer that uses the lesson's concepts", () => {
    const concepts = ex.concepts.map((c) => c.stems[0]).join(", ");
    const text = `I think the key factors are ${concepts}. This matters because each one changes the incentives of the actors involved, and therefore the likely outcome. However, there is a counter-argument: the evidence is mixed, and on the other hand leaders may act for domestic reasons. Overall, the balance of evidence suggests a cautious judgement, although new information could change it.`;
    const g = gradeExercise(ex, text, "");
    expect(g.score).toBeGreaterThanOrEqual(50);
  });

  it("pays at most 3 attempts per exercise", () => {
    let p = passLesson(fresh(), lesson.id);
    for (let k = 0; k < 3; k++) p = submitExercise(p, course, lesson, "too short", T0).state;
    expect(() => submitExercise(p, course, lesson, "too short again", T0)).toThrow(GameError);
  });

  it("grades a field report and allows one per story, after its quiz", () => {
    const event = content.events.find((e) => e.id === content.quizzes[0].eventId)!;
    const input = {
      bluf: "The talks are likely to stall because neither side can accept the other's core demand.",
      evidence: ["w0", "b0"],
      analysis: "Because both governments face elections, compromise is costly. However, outside pressure from allies could push them back to the table, and the economy is a strong incentive to settle.",
      outlook: "Expect a pause rather than a breakdown over the next month.",
      confidence: "likely" as const,
      signpost: "A joint statement after the next round of talks.",
      gains: [],
      loses: [],
    };
    expect(() => submitReport(fresh(), event, input, T0)).toThrow(GameError);
    const p = finishNewsQuiz(fresh());
    const r = submitReport(p, event, input, T0);
    expect(r.grade.score).toBeGreaterThan(gradeFieldReport(event, { ...input, bluf: "", analysis: "", outlook: "", signpost: "", evidence: [] }).score);
    expect(r.coins).toBeGreaterThan(0);
    expect(() => submitReport(r.state, event, input, T0)).toThrow(GameError);
  });
});

describe("intel cards", () => {
  it("collects cards from news quizzes and moves them up a box when answered right", () => {
    const p = finishNewsQuiz(fresh());
    const ids = Object.keys(p.career!.cards);
    expect(ids.length).toBeGreaterThan(0);
    const r = reviewCard(p, ids[0], ids[0], T0);
    expect(r.correct).toBe(true);
    expect(r.state.career!.cards[ids[0]].box).toBeGreaterThan(p.career!.cards[ids[0]].box);
    const wrong = reviewCard(p, ids[0], "nope", T0);
    expect(wrong.correct).toBe(false);
    expect(wrong.state.career!.cards[ids[0]].box).toBe(1);
  });

  it("caps paid reviews per day", () => {
    let p = finishNewsQuiz(fresh());
    const due = p.career!.cards[Object.keys(p.career!.cards)[0]];
    for (let k = 0; k < REVIEW_PAID_PER_DAY + 5; k++) p.career!.cards[`F:test-${k}`] = { ...due };
    let paid = 0;
    for (let k = 0; k < REVIEW_PAID_PER_DAY + 5; k++) {
      const id = `F:test-${k}`;
      const r = reviewCard(p, id, id, T0);
      if (r.events.coins > 0) paid++;
      p = r.state;
    }
    expect(paid).toBeLessThanOrEqual(REVIEW_PAID_PER_DAY);
  });
});

describe("drills, dossier and chests", () => {
  it("validates scores and stops paying after the daily runs", () => {
    expect(() => finishDrill(fresh(), "capital-rush", 99, T0)).toThrow(GameError);
    let p = fresh();
    const pays: number[] = [];
    for (let k = 0; k < DRILL_PAID_RUNS + 1; k++) {
      const r = finishDrill(p, "capital-rush", 10, T0);
      pays.push(r.coins);
      p = r.state;
    }
    expect(pays.slice(0, DRILL_PAID_RUNS).every((c) => c > 0)).toBe(true);
    expect(pays[DRILL_PAID_RUNS]).toBe(0);
    expect(p.career!.drillBest["capital-rush"]).toBe(10);
  });

  it("opens the silver chest after 3 tasks, once a day", () => {
    let p = fresh();
    expect(() => openChest(p, "silver", T0)).toThrow(GameError);
    p = finishDrill(p, "map-blitz", 5, T0).state;
    p = passLesson(p, COURSES[0].lessons[0].id);
    for (const id of Object.keys(p.career!.cards).slice(0, 10)) p = reviewCard(p, id, id, T0).state;
    expect(dossierTasks(p, T0).filter((t) => t.done >= t.target).length).toBeGreaterThanOrEqual(3);
    const r = openChest(p, "silver", T0);
    expect(r.coins).toBeGreaterThan(0);
    expect(() => openChest(r.state, "silver", T0)).toThrow(GameError);
    expect(() => openChest(r.state, "gold", T0)).toThrow(GameError);
  });

  it("dispatches actions through the shared career runner", () => {
    const r = runCareer(fresh(), { action: "drill", drillId: "claim-check", score: 7 }, ctx, T0);
    expect(r.events.coins).toBeGreaterThan(0);
  });
});

describe("desk mastery rewards", () => {
  it("has 3 rewards per desk that cannot be bought", () => {
    const rewards = CATALOG.filter((i) => i.deskReward);
    expect(rewards).toHaveLength(24);
    expect(() => purchase({ ...fresh(), coins: 1e6 }, rewards[0].id, T0)).toThrow(GameError);
    const chest = CATALOG.filter((i) => i.chestOnly);
    expect(chest.length).toBeGreaterThanOrEqual(10);
    expect(() => purchase({ ...fresh(), coins: 1e6 }, chest[0].id, T0)).toThrow(GameError);
  });

  it("grants a desk's level-3 reward when the desk reaches level 3", () => {
    let p = fresh();
    expect(masteryOf(MASTERY_XP[2]).level).toBe(3);
    let guard = 0;
    while (masteryOf(p.career?.deskXp.energy ?? 0).level < 3 && guard++ < 50) p = finishDrill(p, "chokepoint-run", 8, new Date(T0.getTime() + guard * 86400000)).state;
    expect(p.inventory).toContain("desk-energy-3");
  });
});

describe("drill reference data", () => {
  it("never lists a country as both a member and a non-member of a bloc", () => {
    for (const b of BLOCS) for (const id of b.near) expect(b.members).not.toContain(id);
    expect(BLOCS.find((b) => b.id === "nato")!.members).toHaveLength(32);
    expect(BLOCS.find((b) => b.id === "eu")!.members).toHaveLength(27);
    expect(BLOCS.find((b) => b.id === "asean")!.members).toHaveLength(11);
    expect(BLOCS.find((b) => b.id === "opec")!.members).toHaveLength(11);
    // the UAE quit OPEC and OPEC+ in May 2026 (BBC, 2026-04-28)
    expect(BLOCS.find((b) => b.id === "opec")!.members).not.toContain("ARE");
    expect(BLOCS.find((b) => b.id === "ecowas")!.members).toHaveLength(12);
    expect(BLOCS.find((b) => b.id === "arab-league")!.members).toHaveLength(22);
  });

  it("has enough items for a full drill round", () => {
    expect(CHOKEPOINTS.length).toBeGreaterThanOrEqual(8);
    expect(CLAIMS.length).toBeGreaterThanOrEqual(10);
  });
});

describe("mystery country", () => {
  it("is the same for everyone on a day and changes the next day", () => {
    expect(mysteryTarget("2026-12-02").id).toBe(mysteryTarget("2026-12-02").id);
    const days = Array.from({ length: 30 }, (_, i) => mysteryTarget(new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10)).id);
    expect(new Set(days).size).toBe(30);
    expect(mysteryClues("2026-12-02")).toHaveLength(MYSTERY_MAX_GUESSES);
  });

  it("pays more for fewer guesses and ends after 6 misses", () => {
    const day = T0.toISOString().slice(0, 10);
    const target = mysteryTarget(day).id;
    const first = guessMystery(fresh(), target, T0);
    expect(first.correct).toBe(true);
    expect(first.coins).toBe(MYSTERY_REWARDS[0].coins);
    expect(() => guessMystery(first.state, target, T0)).toThrow(GameError);

    const wrong = ["FRA", "BRA", "JPN", "AUS", "EGY", "CAN", "IND"].filter((x) => x !== target);
    let p = fresh();
    for (let i = 0; i < MYSTERY_MAX_GUESSES; i++) p = guessMystery(p, wrong[i], T0).state;
    expect(p.career!.today.mystery!.done).toBe(true);
    expect(p.career!.today.mystery!.solved).toBe(false);
    expect(() => guessMystery(p, target, T0)).toThrow(GameError);
  });

  it("measures distance and direction", () => {
    const d = distanceAndBearing("FRA", "DEU")!;
    expect(d.km).toBeGreaterThan(300);
    expect(d.km).toBeLessThan(1000);
    expect(distanceAndBearing("FRA", "FRA")!.km).toBe(0);
  });
});
