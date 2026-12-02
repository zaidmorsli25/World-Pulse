import { describe, expect, it } from "vitest";
import { BriefingSchema } from "@/lib/news/summarize";
import { sanitizeAnalysis } from "@/lib/news/validate";

const involved = [
  { name: "Ukraine", kind: "country" as const, ref: "UKR", role: "Party" },
  { name: "Russia", kind: "country" as const, ref: "RUS", role: "Party" },
];
const ids = new Set(["a1", "a2"]);

describe("briefing analysis aids", () => {
  it("keeps sourced perspectives from named parties and drops the rest", () => {
    const r = sanitizeAnalysis(
      { involved },
      {
        perspectives: [
          { actor: "ukraine", view: "Kyiv says the swap brings its soldiers home.", sources: ["a1"] },
          { actor: "Russia", view: "Moscow calls the exchange a humanitarian gesture.", sources: ["a2", "zz"] },
          { actor: "Belarus", view: "Minsk says nothing at all about this matter.", sources: ["a1"] },
          { actor: "Russia", view: "A duplicate view from the same party here.", sources: ["a1"] },
          { actor: "Ukraine", view: "Unsourced view that nobody reported anywhere.", sources: [] },
        ],
      },
      ids,
    );
    expect(r.perspectives.map((p) => p.actor)).toEqual(["Ukraine", "Russia"]);
    expect(r.perspectives[1].sources).toEqual(["a2"]);
  });

  it("needs at least 2 valid scenarios with a likelihood and a signpost", () => {
    const one = sanitizeAnalysis({ involved }, { scenarios: [{ name: "A", likelihood: "likely", text: "t", signpost: "s" }, { name: "B", likelihood: "maybe", text: "t", signpost: "s" }] }, ids);
    expect(one.scenarios).toEqual([]);
    const two = sanitizeAnalysis({ involved }, { scenarios: [{ name: "A", likelihood: "likely", text: "t", signpost: "s" }, { name: "B", likelihood: "remote", text: "t", signpost: "s" }] }, ids);
    expect(two.scenarios).toHaveLength(2);
  });

  it("keeps the new fields optional for older writers", () => {
    const base = { relevant: true, title: "t", category: "conflict", primaryCountry: "UKR", countries: [], figures: [], consequences: 0.5, significance: 0.5, whatHappened: [], background: [], involved: [], whyItMatters: [], whatNext: [], questions: [] };
    expect(BriefingSchema.safeParse(base).success).toBe(true);
    expect(BriefingSchema.safeParse({ ...base, scenarios: [{ name: "x", likelihood: "nope", text: "t", signpost: "s" }] }).success).toBe(false);
  });
});
