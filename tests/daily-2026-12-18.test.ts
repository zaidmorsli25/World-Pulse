import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/academy";
import { lessonOpen, startLesson } from "@/lib/game/career";
import { newPlayer } from "@/lib/game/engine";

describe("Philippines impeachment lesson", () => {
  const power = COURSES.find((c) => c.id === "power-and-elections")!;
  const lesson = power.lessons.find((l) => l.id === "pow-impeachment-philippines")!;

  it("is the last power lesson, marked as news, with 5 questions", () => {
    expect(lesson).toBeDefined();
    expect(power.lessons.at(-1)!.id).toBe("pow-impeachment-philippines");
    expect(lesson.timely).toBe("2026-12-17");
    expect(lesson.questions).toHaveLength(5);
  });

  it("teaches the vote math its quiz asks about", () => {
    const text = lesson.sections.flatMap((s) => s.paras).join(" ");
    expect(text).toContain("15 senators voted guilty");
    expect(text).toContain("needed 14 votes");
    expect(text).toContain("16");
    const q = lesson.questions.find((x) => x.prompt.includes("all 24"))!;
    expect(q.choices[q.answer]).toMatch(/16/);
  });

  it("opens for a new player without finishing the course", () => {
    const now = new Date("2026-12-18T12:00:00Z");
    const p = newPlayer("u1", "tester", now).state;
    expect(lessonOpen(p, power, lesson.id)).toBe(true);
    expect(() => startLesson(p, power, lesson, now)).not.toThrow();
  });
});
