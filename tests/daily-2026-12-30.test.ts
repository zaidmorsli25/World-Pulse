import { describe, expect, it } from "vitest";
import { COURSES, findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES_BY_ID } from "@/data/figures";
import { CHAPTERS } from "@/data/story";
import { trapTarget } from "@/lib/client/focusTrap";

describe("the Tab key stays inside an open window", () => {
  const controls = ["close", "answer", "next"];
  it("wraps at both ends", () => {
    expect(trapTarget(controls, "next", true, false)).toBe("close");
    expect(trapTarget(controls, "close", true, true)).toBe("next");
  });
  it("lets the browser move focus in the middle", () => {
    expect(trapTarget(controls, "answer", true, false)).toBeNull();
    expect(trapTarget(controls, "answer", true, true)).toBeNull();
  });
  it("pulls focus back from a button hidden behind the window", () => {
    expect(trapTarget(controls, "map marker", false, false)).toBe("close");
    expect(trapTarget(controls, "map marker", false, true)).toBe("next");
    expect(trapTarget(controls, null, false, false)).toBe("close");
  });
  it("has nowhere to go without controls", () => expect(trapTarget([], null, false, false)).toBeNull());
});

describe("Academy", () => {
  it("the longest answer is right in fewer than half of the questions", () => {
    const qs = COURSES.flatMap((c) => c.lessons.flatMap((l) => l.questions));
    const longest = qs.filter((q) => q.choices[q.answer]!.length === Math.max(...q.choices.map((c) => c.length)));
    expect(longest.length / qs.length).toBeLessThan(0.5);
  });

  it("the use-of-force lesson teaches what its quiz asks and uses numerals", () => {
    const l = findLesson("dip-use-of-force")!.lesson;
    const text = [l.hook, ...l.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...l.caseStudy!.paras].join(" ");
    for (const s of ["Self-defence", "Security Council approval", "instant, overwhelming", "Very few accept a preventive strike", "including 1 about its own actions", "judge the argument and the speaker separately"]) expect(text).toContain(s);
    expect([text, ...l.takeaways, ...l.questions.flatMap((q) => [q.prompt, ...q.choices, q.why])].join(" ")).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/i);
  });

  it("lessons that point to the new lesson use its real title", () => {
    const title = findLesson("dip-use-of-force")!.lesson.title;
    for (const id of ["hs-cuba", "hum-ihl"]) expect(JSON.stringify(findLesson(id)!.lesson)).toContain(title);
  });
});

it("Haiti, El Salvador, Finland and Slovakia have profiles with their own leaders", () => {
  for (const id of ["HTI", "SLV", "FIN", "SVK"]) {
    const p = COUNTRY_PROFILES[id]!;
    const leaders = [p.headOfState, p.headOfGovernment].filter(Boolean);
    expect(leaders.length, id).toBeGreaterThan(0);
    for (const x of leaders) expect(FIGURES_BY_ID.get(x!)?.country).toBe(id);
  }
});

it("Story Mode writes numbers as numerals", () => {
  expect(JSON.stringify(CHAPTERS)).not.toMatch(/\b(two|three|nine) (of|big|cities|neighbours|powers|great|tankers|operators)\b/i);
});
