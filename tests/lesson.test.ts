import { describe, expect, it } from "vitest";
import { CHALLENGES } from "@/data/challenges";
import { buildDemoContent } from "@/data/demo/events";
import { nextLessonFor } from "@/data/academy";
import { SKILL_REWARDS } from "@/lib/config";
import { reviewCard, weekKey } from "@/lib/game/career";
import { runCareer, type CareerContext } from "@/lib/game/careerActions";
import { answerQuestion, bankQuiz, completeQuiz, GameClock, isReplay, lessonQuestions, LESSON_FINISH_XP, newPlayer, PRACTICE_XP, startQuiz } from "@/lib/game/engine";
import { answerChallenge, buildMission, claimMissionReward, COMMITMENTS, ensureMission, finishMissionMap, missionReward } from "@/lib/game/mission";
import { buildExercises, buildLesson, isSensitive, lessonMinutes, splitHeadline } from "@/lib/learn/newsLesson";
import type { PlayerState, Quiz } from "@/lib/types";

const T0 = new Date("2026-06-10T09:00:00Z");
const demo = buildDemoContent(T0);
const fresh = () => newPlayer("u1", "tester", T0).state;
const quizOf = (eventId: string) => demo.quizzes.find((q) => q.eventId === eventId)!;
const ctx: CareerContext = {
  findLesson: () => null,
  findEvent: (id) => demo.events.find((e) => e.id === id) ?? null,
  findQuiz: (id) => demo.quizzes.find((q) => q.id === id) ?? null,
  findChallenge: (id) => CHALLENGES.find((c) => c.id === id) ?? null,
  mission: { events: demo.events, challenges: CHALLENGES, nextLesson: nextLessonFor },
};

function answer(p: PlayerState, q: Quiz, idx: number[], right = true): PlayerState {
  let s = startQuiz(p, q, T0).state;
  for (const i of idx) s = answerQuestion(s, q, i, right ? q.questions[i].answerIndex : (q.questions[i].answerIndex + 1) % q.questions[i].choices.length, T0).state;
  return s;
}

describe("news lessons", () => {
  it("splits long headlines into a headline and a subtitle, and leaves short ones alone", () => {
    expect(splitHeadline("Canada and India conclude a free trade deal, resetting ties after years of tension")).toEqual({ head: "Canada and India conclude a free trade deal", sub: "Resetting ties after years of tension" });
    expect(splitHeadline("OPEC+ ministers agree to keep oil output unchanged").sub).toBeNull();
    expect(splitHeadline("Earthquake in China's Gansu province kills at least 1,200 people in freezing weather").head).toContain("1,200");
  });

  it("builds the same exercises every time, each with a valid answer", () => {
    for (const e of demo.events) {
      const a = buildExercises(e);
      expect(buildExercises(e)).toEqual(a);
      expect(new Set(a.map((x) => x.id)).size).toBe(a.length);
      for (const x of a) {
        if (x.kind === "locate") {
          expect(x.countryIds.length).toBe(4);
          expect(e.countries).toContain(x.countryIds[x.answer]);
        }
        if (x.kind === "term" || x.kind === "gap") expect(x.choices[x.answer]).toBeTruthy();
        if (x.kind === "order") expect([...x.order].sort()).toEqual(x.items.map((_, i) => i));
        if (x.kind === "match") expect([...x.pairs].sort()).toEqual(x.left.map((_, i) => i));
      }
    }
  });

  it("asks 1 question in a Quick lesson, up to 3 in Standard and all of them in Deep", () => {
    for (const q of demo.quizzes) {
      expect(lessonQuestions(q, "quick").length).toBe(1);
      expect(lessonQuestions(q, "standard").length).toBe(Math.min(3, q.questions.length));
      expect(lessonQuestions(q, "deep").length).toBe(q.questions.length);
    }
  });

  it("keeps a Quick lesson short and makes each depth longer than the last", () => {
    for (const e of demo.events) {
      const q = quizOf(e.id);
      const quick = buildLesson(e, "quick", lessonQuestions(q, "quick"));
      const std = buildLesson(e, "standard", lessonQuestions(q, "standard"));
      const deep = buildLesson(e, "deep", lessonQuestions(q, "deep"));
      expect(quick[0].kind).toBe("headline");
      expect(lessonMinutes(quick)).toBeLessThanOrEqual(2);
      expect(std.length).toBeGreaterThan(quick.length);
      expect(deep.length).toBeGreaterThanOrEqual(std.length);
      // every question the depth asks appears exactly once
      expect(std.filter((c) => c.kind === "question").map((c) => (c.kind === "question" ? c.index : -1))).toEqual(lessonQuestions(q, "standard"));
    }
  });

  it("treats conflict and disaster stories as sensitive", () => {
    expect(isSensitive({ category: "conflict", title: "x", briefing: demo.events[0].briefing })).toBe(true);
    expect(isSensitive({ category: "economy", title: "Earthquake kills 62 in Gansu", briefing: { ...demo.events[0].briefing, whatHappened: [] } })).toBe(true);
    expect(isSensitive({ category: "economy", title: "Central bank holds rates", briefing: { ...demo.events[0].briefing, whatHappened: [] } })).toBe(false);
  });
});

describe("banking a lesson", () => {
  const e = demo.events[0];
  const quiz = quizOf(e.id);
  const need = lessonQuestions(quiz, "quick");

  it("pays the banked question once, counts the story as read and leaves the rest open", () => {
    const s = answer(fresh(), quiz, need);
    const r = bankQuiz(s, quiz, quiz.category, T0, e, { need, depth: "quick" });
    const k = SKILL_REWARDS[quiz.questions[need[0]].skill ?? "recall"];
    const paid = r.ledger.find((l) => l.kind === "quiz")!;
    expect(paid.coins).toBe(k.coins);
    expect(paid.xp).toBe(k.xp + LESSON_FINISH_XP);
    expect(r.done).toBe(false);
    expect(r.state.quizRecords[quiz.id].partial).toBe(true);
    expect(r.state.quizRecords[quiz.id].depth).toBe("quick");
    expect(r.state.briefingsRead).toContain(e.id);
    expect(r.state.stats.quizzesCompleted).toBe(1);
    expect(isReplay(r.state, quiz.id)).toBe(false);
    // banking again pays nothing more
    const again = bankQuiz(r.state, quiz, quiz.category, T0, e, { need, depth: "quick" });
    expect(again.ledger.find((l) => l.kind === "quiz")).toBeUndefined();
    expect(again.state.coins).toBe(r.state.coins);
  });

  it("refuses to bank before the lesson's questions are answered", () => {
    expect(() => bankQuiz(startQuiz(fresh(), quiz, T0).state, quiz, quiz.category, T0, e, { need, depth: "quick" })).toThrow(/Answer every question/);
  });

  it("locks banked answers, then pays only the remaining questions when the quiz is finished", () => {
    const wrongFirst = answer(fresh(), quiz, need, false);
    const banked = bankQuiz(wrongFirst, quiz, quiz.category, T0, e, { need, depth: "quick" }).state;
    // the banked wrong answer cannot be changed by starting over
    const resumed = startQuiz(banked, quiz, T0);
    expect(resumed.resumed?.[need[0]]).not.toBeNull();
    const locked = answerQuestion(resumed.state, quiz, need[0], quiz.questions[need[0]].answerIndex, T0);
    expect(locked.locked).toBe(true);
    expect(locked.correct).toBe(false);
    const rest = quiz.questions.map((_, i) => i).filter((i) => !need.includes(i));
    const all = answer(banked, quiz, rest);
    const done = completeQuiz(all, quiz, quiz.category, T0, e);
    const expected = rest.reduce((n, i) => n + SKILL_REWARDS[quiz.questions[i].skill ?? "recall"].coins, 0);
    expect(done.ledger.find((l) => l.kind === "quiz")!.coins).toBe(expected); // no perfect bonus: one answer was wrong
    expect(done.done).toBe(true);
    expect(done.state.quizRecords[quiz.id].partial).toBeUndefined();
    expect(done.state.stats.quizzesCompleted).toBe(1);
    expect(isReplay(done.state, quiz.id)).toBe(true);
  });

  it("pays the perfect bonus when a quiz banked in parts ends with every answer right", () => {
    const one = bankQuiz(answer(fresh(), quiz, need), quiz, quiz.category, T0, e, { need, depth: "quick" }).state;
    const rest = quiz.questions.map((_, i) => i).filter((i) => !need.includes(i));
    const done = completeQuiz(answer(one, quiz, rest), quiz, quiz.category, T0, e);
    expect(done.perfect).toBe(true);
    const total = done.state.quizRecords[quiz.id].coinsAwarded;
    expect(total).toBe(quiz.questions.reduce((n, q) => n + SKILL_REWARDS[q.skill ?? "recall"].coins, 0) + 40);
  });

  it("credits each practice exercise once and ignores ids the story does not have", () => {
    const valid = buildExercises(e).map((x) => x.id);
    const s = answer(fresh(), quiz, need);
    const r = bankQuiz(s, quiz, quiz.category, T0, e, { need, depth: "quick", practice: { valid, right: [valid[0], "made-up", valid[0]] } });
    expect(r.practiceXp).toBe(PRACTICE_XP + LESSON_FINISH_XP);
    const again = bankQuiz(r.state, quiz, quiz.category, T0, e, { need, depth: "quick", practice: { valid, right: [valid[0]] } });
    expect(again.practiceXp).toBe(0);
  });

  it("works through the career action used by the lesson screen", () => {
    const s = answer(fresh(), quiz, lessonQuestions(quiz, "standard"));
    const r = runCareer(s, { action: "news_bank", quizId: quiz.id, depth: "standard", practice: ["locate"], confidence: { [lessonQuestions(quiz, "standard")[0]]: "sure" } }, ctx, T0);
    expect(r.state.quizRecords[quiz.id].depth).toBe("standard");
    expect(r.state.career?.calib?.sure?.t).toBe(1);
    expect(r.state.career?.acc).toBeTruthy();
    expect(Object.values(r.state.career!.weeks!)[0].stories).toBe(1);
  });
});

describe("today's mission", () => {
  it("builds a plan for every commitment, with more steps for longer ones", () => {
    const sizes = COMMITMENTS.map((c) => buildMission(fresh(), ctx.mission!, c.minutes, T0).steps.length);
    expect(sizes[0]).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < sizes.length; i++) expect(sizes[i]).toBeGreaterThanOrEqual(sizes[i - 1]);
    const five = buildMission(fresh(), ctx.mission!, 5, T0);
    expect(five.steps.map((s) => s.kind)).toEqual(["story", "map", "story", "challenge"]);
  });

  it("is saved once per day and resumes the same plan", () => {
    const a = ensureMission(fresh(), ctx.mission!, undefined, T0).state;
    const again = ensureMission(a, ctx.mission!, undefined, T0);
    expect(again.state).toBe(a);
    const tomorrow = ensureMission(a, ctx.mission!, undefined, new Date(T0.getTime() + 86400000)).state;
    expect(tomorrow.career!.mission!.day).toBe("2026-06-11");
  });

  it("still fills a session when there is no news", () => {
    const m = buildMission(fresh(), { ...ctx.mission!, events: [] }, 5, T0);
    expect(m.steps.filter((s) => s.kind === "challenge").length).toBe(3);
  });

  it("ticks steps off as they are done, then pays the reward once", () => {
    let p = ensureMission(fresh(), ctx.mission!, 5, T0).state;
    expect(() => claimMissionReward(p, T0)).toThrow(/Finish every step/);
    for (const step of p.career!.mission!.steps) {
      if (step.kind === "story") {
        const quiz = ctx.findQuiz!(step.quizId)!;
        const need = lessonQuestions(quiz, step.depth);
        p = bankQuiz(answer(p, quiz, need), quiz, quiz.category, T0, ctx.findEvent(step.eventId)!, { need, depth: step.depth }).state;
      } else if (step.kind === "map") {
        p = finishMissionMap(p, Object.fromEntries(step.countries.map((c) => [c, true])), T0).state;
      } else if (step.kind === "challenge") {
        const ch = ctx.findChallenge!(step.id)!;
        const r = answerChallenge(p, ch, ch.answer, "sure", T0);
        expect(r.correct).toBe(true);
        p = r.state;
      }
    }
    expect(p.career!.mission!.steps.every((s) => s.done)).toBe(true);
    const before = p.coins;
    const r = claimMissionReward(p, T0);
    expect(r.coins).toBe(missionReward(5).coins);
    expect(r.state.coins).toBeGreaterThanOrEqual(before + r.coins);
    expect(r.state.streak.count).toBe(1);
    expect(() => claimMissionReward(r.state, T0)).toThrow(/already collected/);
  });

  it("only the first answer to a challenge is paid", () => {
    const ch = CHALLENGES[0];
    const wrong = answerChallenge(fresh(), ch, (ch.answer + 1) % 4, undefined, T0);
    expect(wrong.correct).toBe(false);
    expect(wrong.coins).toBe(0);
    const retry = answerChallenge(wrong.state, ch, ch.answer, undefined, T0);
    expect(retry.coins).toBe(0);
    expect(retry.state.career!.challenges![ch.id]).toBe(1);
  });

  it("every challenge has 4 distinct choices and a valid answer, and answers are spread out", () => {
    const spots = [0, 0, 0, 0];
    for (const c of CHALLENGES) {
      expect(new Set(c.choices).size).toBe(4);
      expect(c.answer).toBeGreaterThanOrEqual(0);
      spots[c.answer]++;
    }
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    for (const n of spots) expect(n).toBeGreaterThanOrEqual(CHALLENGES.length / 10);
  });
});

describe("review confidence and weeks", () => {
  it("skips a box for a certain right answer and holds for a guess", () => {
    const base = fresh();
    base.career = { deskXp: {}, lessons: {}, certs: {}, reports: {}, cards: { "C:FRA": { box: 1, due: "2026-06-10", seen: 0, right: 0 } }, today: { day: "2026-06-10", lessons: 0, reviews: 0, reviewPaid: 0, reports: 0, drills: 0, drillRuns: {}, chests: [] }, drillBest: {}, stats: { lessons: 0, reports: 0, reportPoints: 0, bestReport: 0, reviews: 0, drills: 0, chests: 0, exercises: 0 } };
    expect(reviewCard(base, "C:FRA", "C:FRA", T0, "sure").box).toBe(3);
    expect(reviewCard(base, "C:FRA", "C:FRA", T0, "guess").box).toBe(1);
    expect(reviewCard(base, "C:FRA", "C:FRA", T0).box).toBe(2);
    expect(reviewCard(base, "C:FRA", "C:DEU", T0, "sure").state.career!.calib!.sure).toEqual({ r: 0, t: 1 });
  });
  it("names ISO weeks by the player's local day", () => {
    expect(weekKey(new Date("2026-12-14T12:00:00Z"))).toBe("2026-W51");
    expect(weekKey(new Date("2027-01-01T12:00:00Z"))).toBe("2026-W53");
    expect(weekKey(new GameClock(Date.parse("2026-12-14T02:00:00Z"), -300))).toBe("2026-W50");
  });
});
