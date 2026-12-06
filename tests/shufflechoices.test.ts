import { describe, expect, it } from "vitest";
import { buildDemoContent } from "@/data/demo/events";
import { shouldShuffle, shuffleChoices } from "@/lib/news/shuffleChoices";

describe("quiz choice shuffling", () => {
  it("keeps the right answer and the map/figure ids aligned", () => {
    const q = { type: "map" as const, choices: ["France", "Germany", "Belgium", "Netherlands"], countryIds: ["FRA", "DEU", "BEL", "NLD"], answerIndex: 1, figureIds: undefined };
    for (const key of ["a", "b", "c", "d", "e"]) {
      const s = shuffleChoices(q, key);
      expect(s.choices[s.answerIndex]).toBe("Germany");
      expect(s.countryIds![s.answerIndex]).toBe("DEU");
      expect([...s.choices].sort()).toEqual([...q.choices].sort());
      expect(s.choices.map((c) => q.countryIds[q.choices.indexOf(c)])).toEqual(s.countryIds);
    }
  });

  it("is stable for the same key", () => {
    const q = { type: "multiple_choice" as const, choices: ["w", "x", "y", "z"], answerIndex: 1 };
    expect(shuffleChoices(q, "k1")).toEqual(shuffleChoices(q, "k1"));
  });

  it("leaves true/false, 'all of the above' and number scales alone", () => {
    expect(shouldShuffle({ type: "true_false", choices: ["True", "False"] })).toBe(false);
    expect(shouldShuffle({ type: "multiple_choice", choices: ["A", "B", "All of the above", "None"] })).toBe(false);
    expect(shouldShuffle({ type: "multiple_choice", choices: ["0%", "2%", "5%", "10%"] })).toBe(false);
    expect(shouldShuffle({ type: "multiple_choice", choices: ["Cool inflation", "Print money", "Lower taxes"] })).toBe(true);
  });

  it("demo quizzes no longer put most answers in the same slot", () => {
    const { quizzes } = buildDemoContent(new Date("2026-12-06T08:00:00Z"));
    const qs = quizzes.flatMap((q) => q.questions).filter((q) => q.type !== "true_false");
    const counts = new Map<number, number>();
    for (const q of qs) counts.set(q.answerIndex, (counts.get(q.answerIndex) ?? 0) + 1);
    for (const n of counts.values()) expect(n / qs.length).toBeLessThanOrEqual(0.45);
    for (const q of qs) expect(q.answerIndex).toBeLessThan(q.choices.length);
  });
});
