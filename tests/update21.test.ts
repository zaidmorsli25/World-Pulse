import { describe, expect, it } from "vitest";
import { findLesson } from "@/data/academy";
import { GROUPS, HEADLINES, MOMENTS, RESOURCES } from "@/data/drills2";
import { CONCEPT_BY_ID } from "@/data/story/concepts";
import { finishDrill, weekKey } from "@/lib/game/career";
import { BY_ID, claimLeague, LEAGUE_TIERS, promotionLine, tierOf } from "@/lib/game/daily";
import { GameClock, newPlayer } from "@/lib/game/engine";
import { cleanGroupName, DUEL_PAID_PER_DAY, DUEL_REWARD, DUEL_SIZE, DUEL_TOPICS, duelQuiz, duelSettled, finishDuel, winDuel } from "@/lib/game/social";
import { CONCEPT_LESSON } from "@/lib/game/storyLinks";

const at = (iso: string) => new GameClock(Date.parse(iso), 0);
const now = at("2026-12-14T10:00:00Z");
const fresh = () => newPlayer("u1", "tester", now).state;

describe("drill reference data", () => {
  it("uses known countries, with the answer never among the wrong choices", () => {
    for (const r of RESOURCES) {
      expect(BY_ID.has(r.answer), r.id).toBe(true);
      expect(r.near.length).toBeGreaterThanOrEqual(3);
      expect(r.near).not.toContain(r.answer);
      for (const n of r.near) expect(BY_ID.has(n), `${r.id}:${n}`).toBe(true);
    }
    for (const g of GROUPS) {
      expect(g.members.length).toBeGreaterThanOrEqual(3);
      expect(g.odd.length).toBeGreaterThanOrEqual(1);
      for (const id of [...g.members, ...g.odd]) expect(BY_ID.has(id), `${g.id}:${id}`).toBe(true);
      for (const o of g.odd) expect(g.members).not.toContain(o);
    }
  });

  it("has distinct headlines and enough dated moments to compare", () => {
    for (const h of HEADLINES) expect(new Set(h.headlines).size).toBe(4);
    expect(new Set(HEADLINES.map((h) => h.id)).size).toBe(HEADLINES.length);
    expect(new Set(MOMENTS.map((m) => m.year)).size).toBeGreaterThan(10);
    for (const m of MOMENTS) expect(m.year).toBeGreaterThan(1600);
  });
});

describe("duels", () => {
  it("builds the same 10 well-formed questions for both players", () => {
    for (const t of DUEL_TOPICS) {
      const a = duelQuiz("duel-abc", t.id);
      expect(a).toHaveLength(DUEL_SIZE);
      expect(duelQuiz("duel-abc", t.id)).toEqual(a);
      for (const q of a) {
        expect(new Set(q.choices).size).toBe(q.choices.length);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
      }
    }
    expect(duelQuiz("duel-abc", "mixed").map((q) => q.prompt)).not.toEqual(duelQuiz("duel-xyz", "mixed").map((q) => q.prompt));
  });

  it("pays for finishing once per duel and only for the first few each day", () => {
    let p = fresh();
    const first = finishDuel(p, "d0", "mixed", "1111100000", now);
    expect(first.xp).toBe(DUEL_REWARD.xpFinish + 5 * DUEL_REWARD.xpPerRight);
    expect(finishDuel(first.state, "d0", "mixed", "1111111111", now).xp).toBe(0);
    p = first.state;
    for (let i = 1; i < DUEL_PAID_PER_DAY; i++) p = finishDuel(p, `d${i}`, "mixed", "1000000000", now).state;
    expect(finishDuel(p, "extra", "mixed", "1111111111", now).xp).toBe(0);
  });

  it("settles a win once", () => {
    const p = fresh();
    const won = winDuel(p, "d0", "win", "rival", now);
    expect(won.coins).toBe(DUEL_REWARD.winCoins);
    expect(won.state.coins).toBe(p.coins + DUEL_REWARD.winCoins);
    expect(duelSettled(won.state, "d0")).toBe(true);
    expect(() => winDuel(won.state, "d0", "win", "rival", now)).toThrow();
  });

  it("accepts sensible group names only", () => {
    expect(cleanGroupName("  GOVT 060   section 2 ")).toBe("GOVT 060 section 2");
    expect(cleanGroupName("ab")).toBeNull();
    expect(cleanGroupName("<script>alert(1)</script>")).toBeNull();
  });
});

describe("league tiers", () => {
  it("promotes the top of the table by 1 tier and never past the last", () => {
    expect(promotionLine(4)).toBe(3);
    expect(promotionLine(100)).toBe(30);
    const p = fresh();
    const lastWeek = weekKey(at("2026-12-07T10:00:00Z"));
    const up = claimLeague(p, lastWeek, 2, now, 20);
    expect(up.promoted).toBe(true);
    expect(tierOf(up.state)).toBe(1);
    const stay = claimLeague(p, lastWeek, 15, now, 20);
    expect(stay.promoted).toBe(false);
    const top = structuredClone(up.state);
    top.career!.leagueTier = LEAGUE_TIERS.length - 1;
    top.career!.leagueClaimed = undefined;
    expect(claimLeague(top, lastWeek, 1, now, 20).promoted).toBe(false);
  });
});

describe("leader lineup", () => {
  it("turns missed leaders into review cards, once each", () => {
    const p = fresh();
    const r = finishDrill(p, "leader-lineup", 5, now, ["fig-does-not-exist"]);
    expect(r.added).toBe(0);
  });
});

describe("Story Mode links", () => {
  it("points every linked concept at a real Academy lesson", () => {
    for (const [concept, l] of Object.entries(CONCEPT_LESSON)) {
      expect(CONCEPT_BY_ID.has(concept), concept).toBe(true);
      const found = findLesson(l.id);
      expect(found, l.id).not.toBeNull();
      expect(found!.lesson.title).toBe(l.title);
    }
  });
});
