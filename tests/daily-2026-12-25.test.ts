import { describe, expect, it } from "vitest";
import { findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { GUIDES_BY_ID } from "@/data/explainers";
import { FIGURES_BY_ID } from "@/data/figures";
import { SECTIONS, sectionFromHash } from "@/lib/client/sections";

describe("addresses and sections", () => {
  it("maps every section address, and anything unknown to the map", () => {
    for (const s of SECTIONS) expect(sectionFromHash(`#/${s}`)).toBe(s);
    expect(sectionFromHash("#/academy?tab=drills")).toBe("academy");
    expect(sectionFromHash("")).toBe("map");
    expect(sectionFromHash("#/nope")).toBe("map");
  });
});

describe("El Niño lesson", () => {
  const { lesson } = findLesson("hum-el-nino")!;
  const body = [...lesson.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...lesson.caseStudy!.paras].join(" ");

  it("teaches the facts its quiz asks about", () => {
    expect(lesson.questions).toHaveLength(5);
    for (const s of ["strongest since records began", "called anticipatory action", "Crops fail first", "2.5 million residents", "1 in 5 chance"]) expect(body).toContain(s);
  });

  it("uses numerals", () => {
    const all = [lesson.hook, body, ...lesson.takeaways, ...lesson.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ");
    expect(all).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });
});

describe("facts updated on 25 December 2026", () => {
  it("the climate guide has the WMO's December finding", () => {
    expect(JSON.stringify(GUIDES_BY_ID.get("climate-change"))).toContain("strongest since records began");
  });

  it("new profiles point to the right leaders", () => {
    expect(COUNTRY_PROFILES.HUN.headOfState).toBe("andras-baka");
    expect(COUNTRY_PROFILES.DNK.headOfGovernment).toBe("mette-frederiksen");
    expect(COUNTRY_PROFILES.BGD.headOfGovernment).toBe("tarique-rahman");
    expect(COUNTRY_PROFILES.THA.headOfGovernment).toBe("anutin-charnvirakul");
    expect(FIGURES_BY_ID.get("mette-frederiksen")!.bio).toContain("3rd term");
  });
});
