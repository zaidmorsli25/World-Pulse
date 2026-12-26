import { describe, expect, it } from "vitest";
import { findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { GUIDES_BY_ID } from "@/data/explainers";
import { FIGURES_BY_ID } from "@/data/figures";
import { capitalGivesItselfAway } from "@/lib/game/capitals";
import { BY_ID, CAPITAL_STATES, dailyQuiz } from "@/lib/game/daily";

describe("capital questions", () => {
  it("spot countries whose name gives the capital away", () => {
    for (const id of ["VAT", "SGP", "GTM", "TUN", "MEX"]) expect(capitalGivesItselfAway(BY_ID.get(id)!), id).toBe(true);
    for (const id of ["FRA", "HUN", "NGA", "BRA"]) expect(capitalGivesItselfAway(BY_ID.get(id)!), id).toBe(false);
    expect(CAPITAL_STATES.length).toBeGreaterThan(150);
  });

  it("never appear in the Daily 5 with the answer in the question", () => {
    for (let d = 0; d < 400; d++) {
      const day = new Date(Date.UTC(2026, 11, 26 + d)).toISOString().slice(0, 10);
      const q = dailyQuiz(day)[0];
      expect(q.kind).toBe("capital");
      expect(capitalGivesItselfAway(BY_ID.get(q.country!)!), `${day}: ${q.prompt}`).toBe(false);
    }
  });
});

describe("power grid lesson", () => {
  const { lesson } = findLesson("en-power-grids")!;
  const body = [...lesson.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...lesson.caseStudy!.paras].join(" ");

  it("teaches the facts its quiz asks about", () => {
    expect(lesson.questions).toHaveLength(5);
    for (const s of ["no evidence of a cyberattack", "called a cascading failure", "13,625 megawatts", "controlled almost entirely from Moscow"]) expect(body).toContain(s);
  });

  it("uses numerals", () => {
    const all = [lesson.hook, body, ...lesson.takeaways, ...lesson.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ");
    expect(all).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });
});

describe("facts updated on 26 December 2026", () => {
  it("the Ukraine guide covers the December truces and no longer looks ahead to past events", () => {
    const g = JSON.stringify(GUIDES_BY_ID.get("russia-s-war-in-ukraine"));
    expect(g).toContain("3 truces of 48 hours");
    expect(g).not.toContain("expected to resume in December");
    expect(g).not.toContain("summit on 17 and 18 December");
  });

  it("new profiles point to leaders of the right country", () => {
    for (const id of ["NLD", "BLR", "SYR", "IRQ", "VEN", "CHL"]) {
      const p = COUNTRY_PROFILES[id];
      const leader = p.headOfGovernment ?? p.headOfState;
      expect(FIGURES_BY_ID.get(leader!)?.country, id).toBe(id);
      for (const o of p.otherFigures ?? []) expect(FIGURES_BY_ID.get(o)?.country).toBe(id);
    }
  });
});
