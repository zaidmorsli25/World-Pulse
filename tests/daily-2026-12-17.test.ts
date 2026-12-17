import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/academy";
import { lessonOpen, startLesson } from "@/lib/game/career";
import { newPlayer } from "@/lib/game/engine";

describe("lessons on current news", () => {
  const economy = COURSES.find((c) => c.id === "global-economy")!;
  const lesson = economy.lessons.find((l) => l.id === "eco-india-trade-pivot")!;

  it("adds the India trade pivot lesson as the last economy lesson, marked as news", () => {
    expect(lesson).toBeDefined();
    expect(economy.lessons.at(-1)!.id).toBe("eco-india-trade-pivot");
    expect(lesson.timely).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(lesson.questions).toHaveLength(5);
    const q = lesson.questions.find((x) => x.prompt.includes("2019"))!;
    expect(q.choices[q.answer]).toBe("RCEP");
  });

  it("opens news lessons without finishing earlier lessons, but keeps normal lessons in order", () => {
    const p = newPlayer("u1", "tester", new Date("2026-12-17T12:00:00Z")).state;
    expect(lessonOpen(p, economy, "eco-india-trade-pivot")).toBe(true);
    expect(lessonOpen(p, economy, economy.lessons[0].id)).toBe(true);
    expect(lessonOpen(p, economy, economy.lessons[1].id)).toBe(false);
    const diplomacy = COURSES.find((c) => c.id === "how-diplomacy-works")!;
    expect(lessonOpen(p, diplomacy, "dip-g20-miami")).toBe(true);
  });

  it("lets a new player start a news lesson on the server", () => {
    const p = newPlayer("u1", "tester", new Date("2026-12-17T12:00:00Z")).state;
    expect(() => startLesson(p, economy, lesson, new Date("2026-12-17T12:00:00Z"))).not.toThrow();
    expect(() => startLesson(newPlayer("u2", "tester2", new Date("2026-12-17T12:00:00Z")).state, economy, economy.lessons[2], new Date("2026-12-17T12:00:00Z"))).toThrow(/previous lesson/);
  });
});
