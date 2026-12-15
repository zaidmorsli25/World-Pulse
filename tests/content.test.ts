import { describe, expect, it } from "vitest";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { buildDemoContent } from "@/data/demo/events";
import { GUIDES_BY_ID } from "@/data/explainers";
import { FIGURES } from "@/data/figures";

const byId = new Map(FIGURES.map((f) => [f.id, f]));

describe("content freshness", () => {
  it("country profiles point to figures who actually hold the office", () => {
    const wrong: string[] = [];
    for (const [iso, p] of Object.entries(COUNTRY_PROFILES)) {
      const hog = p.headOfGovernment ? byId.get(p.headOfGovernment) : undefined;
      if (hog && !["head_of_government", "head_of_state_and_government"].includes(hog.role)) wrong.push(`${iso} head of government ${hog.id} is ${hog.role}`);
      const hos = p.headOfState ? byId.get(p.headOfState) : undefined;
      if (hos && !["head_of_state", "head_of_state_and_government", "monarch"].includes(hos.role)) wrong.push(`${iso} head of state ${hos.id} is ${hos.role}`);
    }
    expect(wrong).toEqual([]);
  });

  it("each country has at most 1 sitting head of government", () => {
    const count = new Map<string, string[]>();
    for (const f of FIGURES) if (f.country && f.role === "head_of_government") count.set(f.country, [...(count.get(f.country) ?? []), f.id]);
    expect([...count.entries()].filter(([, ids]) => ids.length > 1)).toEqual([]);
  });

  it("Israel's government reflects the December 2026 change", () => {
    expect(COUNTRY_PROFILES.ISR?.headOfGovernment).toBe("gadi-eisenkot");
    expect(byId.get("benjamin-netanyahu")?.role).toBe("opposition");
  });

  it("the climate change trend has a Reading Room guide", () => {
    expect(GUIDES_BY_ID.get("climate-change")?.chapters.length).toBeGreaterThan(3);
  });

  it("demo content no longer calls the UAE an OPEC member (it left in 2026)", () => {
    const demo = buildDemoContent(new Date("2026-11-27T00:00:00Z"));
    for (const e of demo.events) for (const i of e.briefing.involved) if (i.ref === "ARE") expect(i.role ?? "").not.toMatch(/OPEC member/);
  });
});
