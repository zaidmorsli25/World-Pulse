import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/academy";
import { lessonOpen, startLesson } from "@/lib/game/career";
import { newPlayer } from "@/lib/game/engine";

describe("Japan defence lesson", () => {
  const sec = COURSES.find((c) => c.id === "war-and-deterrence")!;
  const lesson = sec.lessons.find((l) => l.id === "sec-japan-defence")!;
  const text = lesson.sections.flatMap((s) => s.paras).join(" ");

  it("is the last security lesson, marked as news, with 5 questions", () => {
    expect(lesson).toBeDefined();
    expect(sec.lessons.at(-1)!.id).toBe("sec-japan-defence");
    expect(lesson.timely).toBe("2026-12-18");
    expect(lesson.questions).toHaveLength(5);
  });

  it("teaches the facts its quiz asks about", () => {
    expect(text).toContain("Article 9");
    expect(text).toContain("3% of the economy by 2031");
    expect(text).toContain("threat to Japan's survival");
    expect(text).toContain("do not carry nuclear weapons");
    const goal = lesson.questions.find((x) => x.prompt.includes("spending goal"))!;
    expect(goal.choices[goal.answer]).toContain("2031");
  });

  it("opens for a new player without finishing the course", () => {
    const now = new Date("2026-12-19T12:00:00Z");
    const p = newPlayer("u1", "tester", now).state;
    expect(lessonOpen(p, sec, lesson.id)).toBe(true);
    expect(() => startLesson(p, sec, lesson, now)).not.toThrow();
  });
});

describe("central banks lesson covers Japan's rate rises", () => {
  const eco = COURSES.find((c) => c.lessons.some((l) => l.id === "eco-centralbanks"))!;
  const lesson = eco.lessons.find((l) => l.id === "eco-centralbanks")!;
  it("explains the Bank of Japan's December 2026 rise and the carry trade", () => {
    const text = lesson.sections.flatMap((s) => s.paras).join(" ");
    expect(text).toContain("from 1.25% to 1.5%");
    expect(lesson.keyTerms.some((k) => k.term === "Carry trade")).toBe(true);
  });
});
