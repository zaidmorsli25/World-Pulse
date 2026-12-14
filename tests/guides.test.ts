import { describe, expect, it } from "vitest";
import { GUIDES } from "@/data/explainers";
import { APPROVED_PUBLICATIONS } from "@/lib/types";

describe("Reading Room guides", () => {
  it("have unique ids and approved-outlet sources", () => {
    expect(new Set(GUIDES.map((g) => g.id)).size).toBe(GUIDES.length);
    for (const g of GUIDES) {
      expect(g.sources.length).toBeGreaterThan(0);
      for (const s of g.sources) expect(APPROVED_PUBLICATIONS as readonly string[]).toContain(s.publication);
      expect(g.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("write small numbers as numerals (house style)", () => {
    // "the two sides" is idiomatic, so "the two" is allowed.
    const spelled = /(?<!the )\b(two|three|four|five|six|seven|eight|nine)\b/i;
    for (const g of GUIDES) for (const c of g.chapters) for (const p of c.paragraphs) expect(p, `${g.id}: ${p.slice(0, 60)}`).not.toMatch(spelled);
  });
});
