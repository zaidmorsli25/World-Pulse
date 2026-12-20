import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES } from "@/data/figures";
import { lessonOpen, startLesson } from "@/lib/game/career";
import { newPlayer } from "@/lib/game/engine";

describe("Black Sea shipping lesson", () => {
  const sec = COURSES.find((c) => c.id === "war-and-deterrence")!;
  const lesson = sec.lessons.find((l) => l.id === "sec-black-sea")!;
  const text = lesson.sections.flatMap((s) => s.paras).join(" ");

  it("is a news lesson in the security course with 5 questions", () => {
    expect(lesson).toBeDefined();
    expect(lesson.timely).toBe("2026-12-18");
    expect(lesson.questions).toHaveLength(5);
  });

  it("teaches the facts its quiz asks about", () => {
    expect(text).toContain("Turkey, Romania and Bulgaria");
    expect(text).toContain("1936 Montreux Convention");
    expect(text).toContain("were listed as empty");
    expect(text).toContain("a wrong accusation against a nuclear power is costly");
    const nato = lesson.questions.find((x) => x.prompt.includes("NATO members"))!;
    expect(nato.choices[nato.answer]).toBe("Turkey, Romania and Bulgaria");
    const weak = lesson.questions.find((x) => x.prompt.includes("weakens"))!;
    expect(weak.choices[weak.answer]).toContain("empty");
  });

  it("opens for a new player without finishing the course", () => {
    const now = new Date("2026-12-20T12:00:00Z");
    const p = newPlayer("u1", "tester", now).state;
    expect(lessonOpen(p, sec, lesson.id)).toBe(true);
    expect(() => startLesson(p, sec, lesson, now)).not.toThrow();
  });
});

describe("Romania profile", () => {
  it("links Romania to its president", () => {
    expect(COUNTRY_PROFILES.ROU.headOfState).toBe("nicusor-dan");
    const dan = FIGURES.find((f) => f.id === "nicusor-dan")!;
    expect(dan.country).toBe("ROU");
    expect(dan.role).toBe("head_of_state");
  });
});
