import { describe, expect, it } from "vitest";
import story from "./fixtures/us-story.json";
import { buildUsStory, pruneUsNews, US_MAX_AGE_DAYS } from "@/lib/server/usNews";

const NOW = new Date("2026-12-04T07:00:00Z");
const clone = () => JSON.parse(JSON.stringify(story));

describe("U.S. Focus stories", () => {
  it("builds a validated U.S. story kept apart from the world map", () => {
    const r = buildUsStory(clone(), [], NOW);
    if (!r.ok) throw new Error(r.reason);
    expect(r.event.id).toMatch(/^us-/);
    expect(r.event.focus).toBe("us");
    expect(r.event.usState).toBe("NY");
    expect(r.event.usTopic).toBe("states");
    expect(r.event.countries[0]).toBe("USA");
    expect(r.event.location).toEqual({ lat: 40.7128, lng: -74.006 });
    expect(r.quiz.id.startsWith(r.event.id)).toBe(true);
    expect(r.quiz.eventId).toBe(r.event.id);
    expect(r.quiz.questions.length).toBeGreaterThanOrEqual(3);
    // claims cite the stored article ids, not the writer's refs
    expect(r.event.briefing.whatHappened.every((c) => c.sources?.every((s) => r.event.sources.some((x) => x.id === s)))).toBe(true);
  });

  it("falls back to the state's centre when no exact spot is given, and the Capitol for DC", () => {
    const s = clone();
    delete s.lat;
    delete s.lng;
    const r = buildUsStory(s, [], NOW);
    expect(r.ok && r.event.location).toEqual({ lat: 42.9, lng: -75.5 });
    const dc = buildUsStory({ ...clone(), usState: "DC", lat: undefined, lng: undefined }, [], NOW);
    expect(dc.ok && dc.event.location.lat).toBeCloseTo(38.89, 1);
  });

  it("only accepts articles from approved publications on their own domains", () => {
    const s = clone();
    s.articles = [{ ...s.articles[0], url: "https://example.com/copy-of-bbc-story" }];
    const r = buildUsStory(s, [], NOW);
    expect(r.ok).toBe(false);
  });

  it("rejects unknown states and topics", () => {
    expect(buildUsStory({ ...clone(), usState: "ZZ" }, [], NOW).ok).toBe(false);
    expect(buildUsStory({ ...clone(), usTopic: "sports" }, [], NOW).ok).toBe(false);
  });

  it("replaces a live U.S. story built on the same reporting", () => {
    const first = buildUsStory(clone(), [], NOW);
    if (!first.ok) throw new Error(first.reason);
    const live = [{ ...first.event, id: "us-old" }];
    const again = buildUsStory(clone(), live, NOW);
    expect(again.ok && again.replaced).toEqual(["us-old"]);
  });

  it("drops stories older than the U.S. window", () => {
    const r = buildUsStory(clone(), [], NOW);
    if (!r.ok) throw new Error(r.reason);
    const later = new Date(NOW.getTime() + (US_MAX_AGE_DAYS + 1) * 86400_000);
    expect(pruneUsNews({ events: [r.event], quizzes: [r.quiz], updatedAt: null }, NOW).events).toHaveLength(1);
    const pruned = pruneUsNews({ events: [r.event], quizzes: [r.quiz], updatedAt: null }, later);
    expect(pruned.events).toHaveLength(0);
    expect(pruned.quizzes).toHaveLength(0);
  });
});
