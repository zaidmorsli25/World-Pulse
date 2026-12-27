import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { GUIDES_BY_ID } from "@/data/explainers";
import { FIGURES_BY_ID } from "@/data/figures";
import { weekKey } from "@/lib/game/career";

describe("Yemen lesson", () => {
  const { lesson } = findLesson("hs-yemen")!;
  const body = [...lesson.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...lesson.caseStudy!.paras].join(" ");

  it("teaches the facts its quiz asks about", () => {
    expect(lesson.questions).toHaveLength(5);
    for (const s of ["In 2014 they captured Sanaa", "by pipeline to Yanbu", "straight past Yemen", "about three-quarters of the people live there"]) expect(body).toContain(s);
  });

  it("uses numerals", () => {
    const all = [lesson.hook, body, ...lesson.takeaways, ...lesson.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ");
    expect(all.replace(/three-quarters/g, "")).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });
});

describe("facts updated on 27 December 2026", () => {
  it("the Iran guide covers December and drops the November status", () => {
    const g = JSON.stringify(GUIDES_BY_ID.get("the-us-israel-war-with-iran"));
    expect(g).toContain("between 14 and 20 December");
    expect(g).not.toContain("By late November 2026");
  });

  it("the Iran profile no longer says the April ceasefire is in force", () => {
    expect(COUNTRY_PROFILES.IRN.relationships.join(" ")).toContain("ceasefire collapsed in July");
  });

  it("new profiles point to leaders of the right country", () => {
    for (const id of ["YEM", "COD"]) {
      const p = COUNTRY_PROFILES[id];
      for (const f of [p.headOfState!, ...(p.otherFigures ?? [])]) expect(FIGURES_BY_ID.get(f)?.country, f).toBe(id);
    }
  });
});

describe("weekly log at New Year", () => {
  it("keeps the last week of 2026 and the first of 2027 apart and in order", () => {
    expect(weekKey(new Date("2027-01-03T12:00:00Z"))).toBe("2026-W53");
    expect(weekKey(new Date("2027-01-04T12:00:00Z"))).toBe("2027-W01");
  });
});

describe("Back button", () => {
  // These views replace each other inside a section, so Back must be told about them.
  it.each(["map/CountryPanel", "sections/Headquarters", "career/Courses", "hq/Stage"])("%s registers itself as a layer", (f) => {
    expect(readFileSync(`src/components/${f}.tsx`, "utf8")).toMatch(/useLayer\(/);
  });
});
