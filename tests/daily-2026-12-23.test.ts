import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COURSES, findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES_BY_ID } from "@/data/figures";
import { categorize, detectCountries, relevance } from "@/lib/news/classify";

const CUT = 0.45; // the pipeline drops anything below this

describe("news relevance", () => {
  it("keeps rights and protest stories", () => {
    for (const h of [
      "India bans foreigners from joining anti-government protests",
      "'They want to traumatise a generation': Iranians tell of escalating torture and executions",
      "UK renews calls for release of Jimmy Lai following reports of hospitalisation",
      "Jordan executes three men over deadly church shooting in country's biggest mass execution in nearly a decade",
    ])
      expect(relevance(h), h).toBeGreaterThanOrEqual(CUT);
  });

  it("still drops everyday stories that only name a country", () => {
    for (const h of ["Singapore jails man who punched passenger for reclining seat on flight", "Man fined for early alarm clock in Austria"])
      expect(relevance(h), h).toBeLessThan(CUT);
  });

  it("does not change a story's category", () => {
    expect(categorize("Activists protest as parliament votes on the budget vote")).toBe("election");
  });

  it("recognises Cubans, Belgians, Serbians and Iranians", () => {
    expect(detectCountries("Cubans' mental health at breaking point")).toEqual(["CUB"]);
    expect(detectCountries("Belgian coalition collapses")).toEqual(["BEL"]);
    expect(detectCountries("Serbian students name their choice")).toEqual(["SRB"]);
    expect(detectCountries("Iranians tell of life under sanctions")).toEqual(["IRN"]);
  });
});

describe("game buttons", () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : f.name.endsWith(".tsx") ? [join(dir, f.name)] : []));
  it("always pair a colour class with the base .btn class", () => {
    const bad: string[] = [];
    for (const f of files("src/components"))
      for (const [, cls] of readFileSync(f, "utf8").matchAll(/className="([^"]*)"/g))
        if (/(^|\s)btn-(primary|blue|green|amber|gold|ghost|dark)(\s|$)/.test(cls) && !/(^|\s)btn(\s|$)/.test(cls)) bad.push(`${f}: ${cls}`);
    expect(bad).toEqual([]);
  });
});

describe("Cuba and UN leader lessons", () => {
  const text = (id: string) => {
    const l = findLesson(id)!.lesson;
    return { l, body: [...l.sections.flatMap((s) => s.paras), ...l.caseStudy!.paras].join(" ") };
  };

  it("teach the facts their quizzes ask about", () => {
    const cuba = text("hs-cuba").body;
    expect(cuba).toContain("35,000 barrels a day, roughly half");
    expect(cuba).toContain("wrote the embargo into US law");
    expect(cuba).toContain("BBC Verify found no obvious build-up");
    const un = text("dip-un-leader").body;
    expect(un).toContain("at least 9 of the 15 votes and no veto");
    expect(un).toContain("from 1 January to 28 February 2027");
    expect(un).toContain("opposed by the US and Russia");
  });

  it("use numerals and open without finishing the course", () => {
    for (const id of ["hs-cuba", "dip-un-leader"]) {
      const { l, body } = text(id);
      expect(l.timely! >= "2026-12-22").toBe(true);
      expect(l.questions).toHaveLength(5);
      expect([l.hook, body, ...l.takeaways, ...l.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ")).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
    }
  });

  it("the Hotspots tagline matches its lesson count", () => {
    const c = COURSES.find((x) => x.id === "world-hotspots")!;
    expect(c.tagline).toContain(`The ${c.lessons.length} hotspots`);
  });
});

describe("Cuba and Belgium profiles", () => {
  it("link their current leaders", () => {
    expect(COUNTRY_PROFILES.CUB.headOfState).toBe("miguel-diaz-canel");
    expect(COUNTRY_PROFILES.BEL.headOfGovernment).toBe("bart-de-wever");
    for (const id of ["miguel-diaz-canel", "bart-de-wever"]) expect(FIGURES_BY_ID.get(id)).toBeTruthy();
  });
});
