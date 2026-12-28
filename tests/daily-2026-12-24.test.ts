import { describe, expect, it } from "vitest";
import { findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { GUIDES_BY_ID } from "@/data/explainers";
import { FIGURES_BY_ID } from "@/data/figures";
import { categorize, detectCountries, relevance } from "@/lib/news/classify";

const CUT = 0.45; // the pipeline drops anything below this

describe("news relevance: disasters, health, military moves and resources", () => {
  it("keeps real stories that used to be dropped", () => {
    for (const h of [
      "Peru landslide death toll jumps as rescue efforts continue",
      "Five children among 19 dead after flash flood engulfs Ecuadorean coastal town",
      "Kenya declares itself free of Ebola after 42 days with no new cases",
      "China Stages Maritime Drills East of Taiwan to Show Jurisdiction",
      "Bangladesh Becomes Latest Customer of China's J-10 Fighter Jet",
      "India Eases Foreign Investment Rules Tied to China, Neighbors",
      "Australia says criminal groups, not state actors, are behind a wave of cyberattacks",
      "Anglo American copper mine in Chile ordered to suspend operations after spill",
      "Serbia's student movement finally agrees choice for PM two months after ousting Vučić",
    ])
      expect(relevance(h), h).toBeGreaterThanOrEqual(CUT);
  });

  it("still drops everyday, sport and celebrity stories", () => {
    for (const h of [
      "Fried chicken, strawberry cake and a date: Christmas, Japanese style",
      "England drawn with Morocco for 2027 Women's World Cup",
      "Singapore bus driver shot dead by police after dramatic expressway chase",
      "Thousands dress up as Santa for annual Mexico City race",
      "South Korea's 'divorce of the century' closes as court confirms $700m settlement",
    ])
      expect(relevance(h), h).toBeLessThan(CUT);
  });

  it("does not change categories and recognises more nationalities", () => {
    expect(categorize("Landslides and Ebola outbreak follow the election")).toBe("election");
    expect(detectCountries("Ecuadorean town flooded")).toEqual(["ECU"]);
    expect(detectCountries("Thai police and Colombian officials meet")).toEqual(expect.arrayContaining(["THA", "COL"]));
    expect(detectCountries("Dutch chipmaker responds")).toEqual(["NLD"]);
  });
});

describe("chip standoff lesson", () => {
  const { lesson } = findLesson("tech-chip-law")!;
  const body = [...lesson.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...lesson.caseStudy!.paras].join(" ");

  it("teaches the facts its quiz asks about", () => {
    expect(lesson.timely! >= "2026-12-24").toBe(true);
    expect(lesson.questions).toHaveLength(5);
    for (const s of ["refines about 90%", "extended to 10 July 2027", "older models and their repair", "rent computing power"]) expect(body).toContain(s);
  });

  it("uses numerals", () => {
    const all = [lesson.hook, body, ...lesson.takeaways, ...lesson.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ").replace(/two-thirds/g, "");
    expect(all).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });
});

describe("facts updated on 24 December 2026", () => {
  it("no guide or lesson still says the truce ends in January", () => {
    const tariffs = JSON.stringify(GUIDES_BY_ID.get("trump-s-new-tariffs-over-excess-capacity"));
    expect(tariffs).toContain("10 July 2027");
    expect(tariffs).not.toContain("10 January");
    expect(JSON.stringify(findLesson("dip-g20-miami") ?? "")).not.toMatch(/due to expire on 10 January 2027(?!.*10 July 2027)/);
  });

  it("the chip guide covers Huang's return and the December bill", () => {
    const g = JSON.stringify(GUIDES_BY_ID.get("the-ai-chip-race"));
    expect(g).toContain("reinstated him on 23 November");
    expect(g).toContain("331 votes to 0");
  });

  it("the interim UN leader does not compete with Guterres in leader drills before she takes over", () => {
    expect(FIGURES_BY_ID.get("catherine-pollard")!.role).not.toBe("org_leader");
    expect(COUNTRY_PROFILES.COL.headOfState).toBe("abelardo-de-la-espriella");
  });
});
