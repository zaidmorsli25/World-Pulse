import { describe, expect, it } from "vitest";
import { CHAPTER_BY_ID, CHAPTERS } from "@/data/story";
import { CONCEPT_BY_ID, CONCEPTS, conceptLevel, TOOL_BY_ID } from "@/data/story/concepts";
import { runCareer } from "@/lib/game/careerActions";
import { GameError, newPlayer } from "@/lib/game/engine";
import { chapterOpen, conceptPoints, meterResult, nextChapter, playChapter, STORY_REWARDS, storyOf, visibleChoices } from "@/lib/game/story";
import type { PlayerState } from "@/lib/types";

const T0 = new Date("2026-12-04T09:00:00Z");
const fresh = () => newPlayer("u1", "tester", T0).state;
const ctx = { findLesson: () => null, findEvent: () => null };

/** Plays a chapter with the first visible choice in each round. */
function play(p: PlayerState, id: string, intel: string | null = null, pick = 0): PlayerState {
  const ch = CHAPTER_BY_ID.get(id)!;
  const choices = ch.rounds.map((_, i) => visibleChoices(ch, i, intel)[pick].id);
  return playChapter(p, { chapterId: id, choices, intel, warmup: false, reflection: null }, T0).state;
}

describe("story content follows the design pack", () => {
  it("has 9 crises with every required part", () => {
    expect(CHAPTERS).toHaveLength(9);
    const ids = new Set<string>();
    for (const ch of CHAPTERS) {
      expect(ids.has(ch.id)).toBe(false);
      ids.add(ch.id);
      expect(ch.goals.length).toBeGreaterThan(0);
      expect(ch.situation.length).toBeGreaterThan(0);
      expect(ch.advisors.length).toBeGreaterThanOrEqual(2);
      expect(ch.intel.length).toBeGreaterThanOrEqual(2);
      expect(ch.debrief.cases.length).toBeGreaterThan(0);
      for (const c of ch.debrief.cases) expect(c.sources.length).toBeGreaterThan(0);
      expect(ch.debrief.lenses.realism && ch.debrief.lenses.liberalism && ch.debrief.lenses.constructivism).toBeTruthy();
      expect(ch.reflection.options.length).toBeGreaterThanOrEqual(2);
      expect(ch.teaser.length).toBeGreaterThan(10);
      // later acts layer on complexity: more decisions
      expect(ch.rounds.length).toBe(ch.act === 1 ? 1 : 2);
      for (const r of ch.rounds) {
        const base = r.choices.filter((c) => !c.needsIntel);
        expect(base.length).toBeGreaterThanOrEqual(3);
        expect(base.length).toBeLessThanOrEqual(4);
        for (const c of r.choices) {
          expect(c.tools.length).toBeGreaterThan(0);
          for (const t of c.tools) expect(TOOL_BY_ID.has(t)).toBe(true);
          for (const k of Object.keys(c.effects)) expect(ch.meters.some((m) => m.id === k)).toBe(true);
          for (const id of [...(c.map.on ?? []), ...(c.map.cut ?? []), ...(c.map.off ?? [])]) expect(ch.map.routes.some((x) => x.id === id)).toBe(true);
          for (const id of c.map.pulse ?? []) expect(ch.map.pins.some((x) => x.id === id)).toBe(true);
          if (c.needsIntel) expect(ch.intel.some((b) => b.id === c.needsIntel)).toBe(true);
          if (c.vote) expect(c.vote.yes + c.vote.no + c.vote.abstain).toBe(15);
          // no option is free: every choice must hurt at least one meter
          const hurts = Object.entries(c.effects).some(([k, v]) => (ch.meters.find((m) => m.id === k)!.higherIsWorse ? v > 0 : v < 0));
          expect(hurts, `${ch.id}/${c.id} has no downside`).toBe(true);
        }
      }
      // the ripple web covers every final-round choice
      for (const c of ch.rounds[ch.rounds.length - 1].choices) expect(ch.debrief.ripple.lit[c.id], `${ch.id}/${c.id}`).toBeDefined();
      for (const [a, b] of ch.debrief.ripple.edges) expect(ch.debrief.ripple.nodes.some((n) => n.id === a) && ch.debrief.ripple.nodes.some((n) => n.id === b)).toBe(true);
      // warm-up answer is one of the offered pins
      expect(ch.warmup.options).toContain(ch.warmup.answer);
      for (const id of ch.warmup.options) expect(ch.map.pins.some((x) => x.id === id)).toBe(true);
      // advisors recommend real options; requirements exist
      for (const a of ch.advisors) expect(ch.rounds[0].choices.some((c) => c.id === a.backs)).toBe(true);
      for (const r of ch.requires) expect(CHAPTER_BY_ID.has(r)).toBe(true);
      if (ch.echo) {
        const src = CHAPTER_BY_ID.get(ch.echo.chapter)!;
        for (const c of src.rounds[0].choices) expect(ch.echo.byChoice[c.id], `${ch.id} echo of ${src.id}/${c.id}`).toBeTruthy();
      }
      for (const k of ch.concepts) expect(CONCEPT_BY_ID.has(k.id)).toBe(true);
      for (const b of ch.intel) if (b.pattern) expect(CONCEPT_BY_ID.has(b.pattern)).toBe(true);
      // real data carries a source and year; fictional numbers are labelled
      for (const d of ch.data) expect(d.fictional || (d.source && d.year && d.year !== "—")).toBeTruthy();
    }
  });

  it("introduces every concept before it comes back, and every learning goal is served", () => {
    const seen = new Set<string>();
    const order = CHAPTERS.slice().sort((a, b) => a.n - b.n);
    for (const ch of order) {
      for (const k of ch.concepts) if (k.kind === "again") expect(seen.has(k.id), `${ch.id} reuses ${k.id} before it is introduced`).toBe(true);
      for (const k of ch.concepts) if (k.kind === "intro") seen.add(k.id);
    }
    expect([...seen].sort()).toEqual(CONCEPTS.map((c) => c.id).sort());
    const goals = new Set(CHAPTERS.flatMap((c) => c.goals));
    expect([...goals].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    // every concept can be mastered within the campaign
    for (const c of CONCEPTS) {
      const appearances = CHAPTERS.filter((ch) => ch.concepts.some((k) => k.id === c.id)).length;
      const spots = CHAPTERS.filter((ch) => ch.intel.some((b) => b.pattern === c.id) && !ch.concepts.some((k) => k.id === c.id && k.kind === "intro")).length;
      expect(appearances + spots, c.id).toBeGreaterThanOrEqual(3);
    }
    // interleaving: no two crises in a row share a region
    for (let i = 1; i < order.length; i++) expect(order[i].region).not.toBe(order[i - 1].region);
  });
});

describe("story engine", () => {
  it("opens the campaign at the canal and unlocks in order", () => {
    const p = fresh();
    expect(nextChapter(p)?.id).toBe("canal");
    expect(chapterOpen(p, CHAPTER_BY_ID.get("gas")!)).toBe(false);
    expect(() => play(p, "gas")).toThrow(GameError);
    const s = play(p, "canal");
    expect(chapterOpen(s, CHAPTER_BY_ID.get("gas")!)).toBe(true);
    expect(chapterOpen(s, CHAPTER_BY_ID.get("vote")!)).toBe(true);
    expect(chapterOpen(s, CHAPTER_BY_ID.get("grain")!)).toBe(false);
  });

  it("pays a first clear once, then only for new paths", () => {
    const p = fresh();
    const a = playChapter(p, { chapterId: "canal", choices: ["tolls"], intel: null, warmup: true, reflection: "Realism" }, T0);
    expect(a.outcome.first).toBe(true);
    expect(a.state.coins - p.coins).toBeGreaterThanOrEqual(STORY_REWARDS.first.coins);
    const b = playChapter(a.state, { chapterId: "canal", choices: ["tolls"], intel: null, warmup: false, reflection: null }, T0);
    expect(b.outcome.coins).toBe(0);
    const c = playChapter(b.state, { chapterId: "canal", choices: ["loan"], intel: null, warmup: false, reflection: null }, T0);
    expect(c.outcome.newPaths).toEqual(["loan"]);
    expect(c.outcome.coins).toBe(STORY_REWARDS.path.coins);
    const rec = storyOf(c.state).chapters.canal;
    expect(rec.runs).toBe(3);
    expect(rec.paths.sort()).toEqual(["loan", "tolls"]);
    expect(rec.reflection).toBe("Realism");
    expect(rec.warmup).toBe(true);
  });

  it("validates choices, intel and reflections", () => {
    const p = fresh();
    const bad = (input: Partial<Parameters<typeof playChapter>[1]>) => () => playChapter(p, { chapterId: "canal", choices: ["tolls"], intel: null, warmup: false, reflection: null, ...input }, T0);
    expect(bad({ choices: ["nope"] })).toThrow(GameError);
    expect(bad({ choices: ["tolls", "loan"] })).toThrow(GameError);
    expect(bad({ intel: "nope" })).toThrow(GameError);
    expect(bad({ reflection: "made up" })).toThrow(GameError);
    expect(bad({ chapterId: "nope" })).toThrow(GameError);
  });

  it("hides intel-gated options unless the matching brief was requested", () => {
    let p = fresh();
    for (const id of ["canal", "gas", "vote", "grain"]) p = play(p, id);
    const strait = CHAPTER_BY_ID.get("strait")!;
    expect(visibleChoices(strait, 0, null).some((c) => c.id === "bypass")).toBe(false);
    expect(visibleChoices(strait, 0, "routes").some((c) => c.id === "bypass")).toBe(true);
    expect(() => playChapter(p, { chapterId: "strait", choices: ["bypass", "talk"], intel: null, warmup: false, reflection: null }, T0)).toThrow(GameError);
    const r = playChapter(p, { chapterId: "strait", choices: ["bypass", "talk"], intel: "routes", warmup: false, reflection: null }, T0);
    // the routes brief recognises chokepoints, met earlier at the canal: pattern spotted
    expect(r.outcome.spotted).toEqual(["chokepoint"]);
    expect(storyOf(r.state).concepts.chokepoint).toBeGreaterThanOrEqual(4);
  });

  it("does not count a pattern as spotted when the concept was only met in the same crisis", () => {
    const p = play(fresh(), "canal");
    const r = playChapter(p, { chapterId: "canal", choices: ["loan"], intel: "routes", warmup: false, reflection: null }, T0);
    expect(r.outcome.spotted).toEqual([]);
  });

  it("builds concept mastery, clearance and toolkit over the campaign", () => {
    let p = fresh();
    for (const ch of CHAPTERS) p = play(p, ch.id, ch.intel.find((b) => b.pattern)?.id ?? null);
    const s = storyOf(p);
    expect(Object.keys(s.chapters)).toHaveLength(9);
    expect(nextChapter(p)).toBeNull();
    expect(conceptPoints(s)).toBeGreaterThan(30);
    expect(CONCEPTS.filter((c) => conceptLevel(s.concepts[c.id] ?? 0) >= 3).length).toBeGreaterThanOrEqual(6);
    expect(s.clearance).toBe(4);
    expect(s.tools.length).toBeGreaterThan(3);
    expect(p.achievements["story-1"]).toBeTruthy();
    expect(p.achievements["story-sides"]).toBeTruthy();
    expect(p.achievements["story-all"]).toBeTruthy();
  });

  it("computes meters within 0..100 and runs through the career action", () => {
    const ch = CHAPTER_BY_ID.get("gas")!;
    const m = meterResult(ch, ["subsidy"]);
    expect(m.budget).toBe(60 - 24);
    for (const v of Object.values(m)) expect(v >= 0 && v <= 100).toBe(true);
    const r = runCareer(fresh(), { action: "story", chapterId: "canal", choices: ["navy"], intel: "budget", warmup: true, reflection: null }, ctx, T0);
    expect(r.data.first).toBe(true);
    expect(r.ledger.some((l) => l.kind === "story")).toBe(true);
  });
});
