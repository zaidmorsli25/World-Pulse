import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES } from "@/data/figures";
import { lessonOpen, startLesson } from "@/lib/game/career";
import { newPlayer } from "@/lib/game/engine";

describe("Lebanon disarmament lesson", () => {
  const sec = COURSES.find((c) => c.id === "war-and-deterrence")!;
  const lesson = sec.lessons.find((l) => l.id === "sec-lebanon-arms")!;
  const text = [...lesson.sections.flatMap((s) => s.paras), ...lesson.caseStudy!.paras].join(" ");

  it("is a news lesson in the security course with 5 questions", () => {
    expect(lesson).toBeDefined();
    expect(lesson.timely).toBe("2026-12-20");
    expect(lesson.questions).toHaveLength(5);
  });

  it("teaches the facts its quiz asks about", () => {
    expect(text).toContain("Hezbollah kept its arms, saying it needed them to fight Israel's occupation");
    expect(text).toContain("banning Hezbollah's military activities and demanding that it surrender its weapons");
    expect(text).toContain("Israel says it will only withdraw once Hezbollah is disarmed");
    expect(text).toContain("ruled out disarming Hezbollah by force");
    expect(text).toContain("more than 2 thirds of Shia disagreed");
    const poll = lesson.questions.find((x) => x.prompt.includes("Gallup"))!;
    expect(poll.choices[poll.answer]).toContain("most Shia disagree");
  });

  it("uses numerals, not spelled-out small numbers", () => {
    const all = [lesson.hook, text, ...lesson.takeaways, ...lesson.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ");
    expect(all).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });

  it("opens for a new player without finishing the course", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    const p = newPlayer("u1", "tester", now).state;
    expect(lessonOpen(p, sec, lesson.id)).toBe(true);
    expect(() => startLesson(p, sec, lesson, now)).not.toThrow();
  });
});

describe("Lebanon profile and leaders", () => {
  it("links Lebanon to its president, prime minister and Hezbollah's leader", () => {
    const lbn = COUNTRY_PROFILES.LBN;
    expect(lbn.headOfState).toBe("joseph-aoun");
    expect(lbn.headOfGovernment).toBe("nawaf-salam");
    expect(lbn.otherFigures).toContain("naim-qassem");
    for (const id of ["joseph-aoun", "nawaf-salam", "naim-qassem"]) {
      expect(FIGURES.find((f) => f.id === id)?.country).toBe("LBN");
    }
  });
});

describe("Philippines vice-president update", () => {
  it("names Marcos's nominee in the impeachment lesson", () => {
    const pow = COURSES.find((c) => c.id === "power-and-elections")!;
    const lesson = pow.lessons.find((l) => l.id === "pow-impeachment-philippines")!;
    expect(lesson.caseStudy!.paras.join(" ")).toContain("Vicente Sotto III");
  });
});
