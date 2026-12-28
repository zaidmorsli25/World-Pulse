import { describe, expect, it } from "vitest";
import countries from "@/data/generated/countries.json";
import { COURSES, findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { HEADLINES } from "@/data/drills2";
import { GUIDES_BY_ID } from "@/data/explainers";
import { FIGURES_BY_ID } from "@/data/figures";
import { relevance } from "@/lib/news/classify";

const text = (id: string) => {
  const l = findLesson(id)!.lesson;
  return { l, body: [...l.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...l.caseStudy!.paras].join(" ") };
};

describe("war powers lesson", () => {
  const { l, body } = text("pow-war-powers");

  it("teaches the facts its quiz asks about", () => {
    expect(l.questions).toHaveLength(5);
    for (const s of ["last formally declared war in 1942", "after 60 days", "up to 30 more days", "never sent to the president", "refuse to pay for a war"]) expect(body).toContain(s);
  });

  it("uses numerals", () => {
    const all = [l.hook, body, ...l.takeaways, ...l.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ").replace(/two-thirds/g, "");
    expect(all).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });
});

describe("facts updated on 28 December 2026", () => {
  it("the Cuba lesson covers the strike, keeps claims apart from facts and points to a real lesson", () => {
    const { body } = text("hs-cuba");
    expect(body).toContain("first US attack on Cuba since the Bay of Pigs");
    expect(body).toContain("Those are the attacker's claims");
    const title = body.match(/The lesson "([^"]+)"/)![1];
    expect(COURSES.flatMap((c) => c.lessons).map((x) => x.title)).toContain(title);
  });

  it("nothing still says Trump will sign the chip bill", () => {
    const all = JSON.stringify([...GUIDES_BY_ID.values()]) + text("tech-chip-law").body;
    expect(all).not.toContain("Until he signs");
    expect(all).not.toContain("as he has promised");
    expect(all).toContain("become law without his signature");
  });

  it("Malaysia and Serbia have profiles, and Serbia lists no leader before the handover", () => {
    expect(FIGURES_BY_ID.get(COUNTRY_PROFILES.MYS.headOfGovernment!)?.country).toBe("MYS");
    expect(COUNTRY_PROFILES.SRB.headOfState).toBeUndefined();
    expect(COUNTRY_PROFILES.SRB.note).toContain("changes hands");
  });

  it("new headline drills have 4 different choices", () => {
    for (const id of ["h22", "h23"]) expect(new Set(HEADLINES.find((h) => h.id === id)!.headlines).size).toBe(4);
  });
});

describe("news filter", () => {
  it("keeps disaster stories that name a region instead of a country", () => {
    expect(relevance("Record Himalayan snow and rain raises threat of avalanches and landslides")).toBeGreaterThanOrEqual(0.45);
  });

  it("still drops stories that only mention a region", () => {
    expect(relevance("The best Caribbean beaches for a winter break")).toBeLessThan(0.45);
    expect(relevance("Heavy snow closes village school")).toBeLessThan(0.45);
  });
});

describe("country facts", () => {
  it("lists no currency that has been withdrawn (they are clues in Mystery Country)", () => {
    const all = countries.flatMap((c) => c.currencies).join(" ");
    for (const code of ["CUC", "BGN", "SLL", "ZWB", "ANG", "HRK"]) expect(all).not.toContain(`(${code})`);
    expect(countries.find((c) => c.id === "SWZ")!.capital).toBe("Mbabane");
  });
});
