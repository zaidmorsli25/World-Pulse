import { describe, expect, it } from "vitest";
import { FIGURES, VERIFIED_AS_OF, verifiedRange, verifiedRangeLabel } from "@/data/figures";
import { PROFILE_DATA_NOTE } from "@/data/countryProfiles";
import { COURSES } from "@/data/academy";

describe("figure verification dates", () => {
  it("reports the real span of per-profile checks instead of the oldest global date", () => {
    const r = verifiedRange();
    const newest = FIGURES.map((f) => f.verifiedAsOf).sort().at(-1)!;
    expect(r.newest).toBe(newest);
    expect(r.oldest <= r.newest).toBe(true);
    expect(r.oldest >= VERIFIED_AS_OF).toBe(true);
  });

  it("labels a single day and a span", () => {
    const id = (d: string) => d;
    expect(verifiedRangeLabel(id, { oldest: "2026-11-27", newest: "2026-11-27" })).toBe("on 2026-11-27");
    expect(verifiedRangeLabel(id, { oldest: "2026-11-27", newest: "2026-12-15" })).toBe("from 2026-11-27 to 2026-12-15");
    expect(verifiedRange([])).toEqual({ oldest: VERIFIED_AS_OF, newest: VERIFIED_AS_OF });
  });

  it("shows readable dates in the country profile note", () => {
    expect(PROFILE_DATA_NOTE).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(PROFILE_DATA_NOTE).toMatch(/Leadership checked (on|from) [A-Z][a-z]{2} \d+, \d{4}/);
  });
});

describe("G20 Miami lesson", () => {
  it("is in the diplomacy course with 5 questions", () => {
    const course = COURSES.find((c) => c.id === "how-diplomacy-works")!;
    const lesson = course.lessons.find((l) => l.id === "dip-g20-miami")!;
    expect(lesson.questions).toHaveLength(5);
    const q = lesson.questions.find((x) => x.prompt.includes("final declaration"))!;
    expect(q.choices[q.answer]).toBe("It did not mention Ukraine at all");
  });
});
