import { describe, expect, it } from "vitest";
import { answerDaily, claimLeague, DAILY_SIZE, dailyQuiz, leagueReward, standings, toPublicDaily } from "@/lib/game/daily";
import { GameClock, newPlayer } from "@/lib/game/engine";
import { weekKey } from "@/lib/game/career";

const at = (iso: string, offset = 0) => new GameClock(Date.parse(iso), offset);
const fresh = () => newPlayer("u1", "tester", at("2026-12-14T10:00:00Z")).state;

describe("Daily 5", () => {
  it("builds the same 5 well-formed questions for a day, and different ones the next day", () => {
    for (const day of ["2026-12-14", "2026-12-15", "2027-01-01", "2027-02-28", "2027-06-30"]) {
      const a = dailyQuiz(day);
      expect(a).toHaveLength(DAILY_SIZE);
      expect(dailyQuiz(day)).toEqual(a);
      for (const q of a) {
        expect(q.choices.length).toBe(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(4);
        expect(q.why.length).toBeGreaterThan(5);
      }
    }
    expect(dailyQuiz("2026-12-14").map((q) => q.prompt)).not.toEqual(dailyQuiz("2026-12-15").map((q) => q.prompt));
  });

  it("never sends answers to the browser", () => {
    for (const q of toPublicDaily(dailyQuiz("2026-12-14"))) {
      expect(q).not.toHaveProperty("answer");
      expect(q).not.toHaveProperty("why");
    }
  });

  it("answers in order, once, pays for right answers and extends the streak when finished", () => {
    const now = at("2026-12-14T10:00:00Z");
    const qs = dailyQuiz("2026-12-14");
    let p = fresh();
    const coins0 = p.coins;
    expect(() => answerDaily(p, 1, 0, now)).toThrow();
    for (let i = 0; i < qs.length; i++) {
      const r = answerDaily(p, i, qs[i].answer, now);
      expect(r.correct).toBe(true);
      expect(r.done).toBe(i === qs.length - 1);
      p = r.state;
    }
    expect(p.career!.dailies!["2026-12-14"]).toBe("11111");
    expect(p.coins).toBeGreaterThan(coins0 + 5 * 6);
    expect(p.streak.count).toBe(1);
    expect(() => answerDaily(p, 5, 0, now)).toThrow();
    expect(() => answerDaily(p, 0, 0, now)).toThrow();
  });

  it("uses the player's own day", () => {
    // 03:00 UTC on the 15th is still the 14th in New York (UTC-5)
    const now = at("2026-12-15T03:00:00Z", -300);
    const q = dailyQuiz("2026-12-14")[0];
    const r = answerDaily(fresh(), 0, q.answer, now);
    expect(r.correct).toBe(true);
    expect(r.state.career!.dailies!["2026-12-14"]).toBe("1");
  });
});

describe("weekly league", () => {
  it("ranks by XP and leaves out players with none", () => {
    const st = standings({ a: { n: "Ana", xp: 50, r: 0 }, b: { n: "Bo", xp: 120, r: 1 }, c: { n: "Cy", xp: 0, r: 0 } });
    expect(st.map((s) => s.id)).toEqual(["b", "a"]);
    expect(st[0].place).toBe(1);
  });

  it("pays last week's result once, and never the running week", () => {
    const now = at("2026-12-14T10:00:00Z");
    const p = fresh();
    expect(() => claimLeague(p, weekKey(now), 1, now)).toThrow();
    const last = weekKey(at("2026-12-07T10:00:00Z"));
    const r = claimLeague(p, last, 2, now);
    expect(r.coins).toBe(leagueReward(2));
    expect(r.state.coins).toBe(p.coins + leagueReward(2));
    expect(() => claimLeague(r.state, last, 2, now)).toThrow();
  });
});
