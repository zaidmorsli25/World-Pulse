import { describe, expect, it } from "vitest";
import { COURSES, findLesson } from "@/data/academy";
import { CHALLENGES } from "@/data/challenges";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES_BY_ID } from "@/data/figures";
import { ALL, BY_ID, dailyQuiz, LEADERS } from "@/lib/game/daily";
import { flagTwins } from "@/lib/game/flags";
import { duelQuiz } from "@/lib/game/social";

const rightIsLongest = (q: { choices: string[]; answer: number }) => q.choices[q.answer]!.length === Math.max(...q.choices.map((c) => c.length));

describe("the longest answer is not a way to win", () => {
  it("in analyst challenges the right answer is rarely the longest one", () => {
    expect(CHALLENGES.filter(rightIsLongest).length / CHALLENGES.length).toBeLessThan(0.35);
  });

  it("no Academy lesson can be passed perfectly by always picking the longest answer", () => {
    for (const l of COURSES.flatMap((c) => c.lessons)) expect(l.questions.every(rightIsLongest), l.id).toBe(false);
  });

  it("every question still has 4 different choices", () => {
    for (const q of [...CHALLENGES, ...COURSES.flatMap((c) => c.lessons.flatMap((l) => l.questions))]) expect(new Set(q.choices).size, q.choices.join()).toBe(q.choices.length);
  });
});

describe("country borders", () => {
  it("are known countries and go both ways", () => {
    // French Guiana and Gibraltar have no row of their own
    const noRow = new Set(["GUF", "GIB"]);
    for (const c of ALL) for (const b of c.borders.filter((x) => !noRow.has(x))) expect(BY_ID.get(b)?.borders ?? [], `${c.id}-${b}`).toContain(c.id);
  });

  it("a border count only counts countries (China has 14, not 16 with Hong Kong and Macau)", () => {
    let seen = 0;
    for (let i = 0; i < 3000; i++) {
      const day = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
      const q = dailyQuiz(day).find((x) => x.kind === "border" && x.country === "CHN");
      if (!q) continue;
      seen++;
      expect(q.why).toContain("has 14 land neighbours");
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("Sri Lanka is an island, and Kosovo's neighbours list it", () => {
    expect(BY_ID.get("LKA")!.borders).toEqual([]);
    for (const id of ["ALB", "MKD", "MNE", "SRB"]) expect(BY_ID.get(id)!.borders).toContain("XKX");
  });
});

describe("fair questions", () => {
  it("leader questions do not give the answer away and always name the country", () => {
    expect(LEADERS.some((l) => /^King /.test(l.name))).toBe(false);
    expect(FIGURES_BY_ID.get("li-qiang")!.position).toContain("China");
    expect(FIGURES_BY_ID.get("kim-jong-un")!.position).toContain("North Korea");
  });

  it("flag duels never offer 2 flags that look the same", () => {
    const byName = new Map(ALL.map((c) => [c.name, c.id]));
    for (let i = 0; i < 300; i++) for (const q of duelQuiz(`twins-${i}`, "flags")) for (const c of q.choices) expect(flagTwins(byName.get(c)!, q.country!), `${c} vs ${q.country}`).toBe(false);
  });
});

describe("Sudan and Cuba, 29 December 2026", () => {
  const body = (id: string) => {
    const l = findLesson(id)!.lesson;
    return [l.hook, ...l.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...l.caseStudy!.paras].join(" ");
  };

  it("the Sudan lesson teaches what its quiz asks and uses numerals", () => {
    const text = body("hs-sudan");
    for (const s of ["merge the RSF into the army", "almost all of Darfur", "a truce would have protected its gains", "neither is forced to stop", "Ethiopia denies this"]) expect(text).toContain(s);
    const l = findLesson("hs-sudan")!.lesson;
    expect([text, ...l.takeaways, ...l.questions.flatMap((q) => [q.prompt, ...q.choices, q.why])].join(" ")).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/i);
  });

  it("the Africa lesson points to a real lesson, and both lessons date the Sahel alliance the same way", () => {
    const title = body("hs-africa").match(/The lesson "([^"]+)"/)![1];
    expect(findLesson("hs-sudan")!.lesson.title).toBe(title);
    expect(body("hs-africa")).toContain("In September 2023 Mali");
    expect(body("pow-autocracy")).toContain("Alliance of Sahel States in September 2023");
  });

  it("Sudan has a profile with both rivals", () => {
    const p = COUNTRY_PROFILES.SDN!;
    for (const id of [p.headOfState!, ...p.otherFigures!]) expect(FIGURES_BY_ID.get(id)?.country).toBe("SDN");
  });

  it("the Cuba lesson covers what happened after the strike", () => {
    expect(body("hs-cuba")).toContain("cut diplomatic relations");
    expect(body("hs-cuba")).not.toContain("no public reply");
  });
});
