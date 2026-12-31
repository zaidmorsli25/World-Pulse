import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findLesson } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { GUIDES } from "@/data/explainers";
import { FIGURES_BY_ID } from "@/data/figures";
import { ApiError, type Backend } from "@/lib/client/backend";
import { keepQueued, pendingOfflineQuizzes, syncOffline } from "@/lib/client/offline";
import { reminderFile } from "@/lib/client/reminder";
import { weekKey } from "@/lib/game/career";

describe("quizzes finished offline are not lost", () => {
  const KEY = "wp-off-queue";
  const at = new Date().toISOString();
  let store: Record<string, string>;
  beforeEach(() => {
    store = {};
    vi.stubGlobal("localStorage", { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => void (store[k] = v) });
  });
  afterEach(() => vi.unstubAllGlobals());
  const server = (user: string | null, fail?: (quizId: string) => number | undefined) => {
    const done: string[] = [];
    const http = {
      me: async () => (user ? { player: { userId: user } } : null),
      startQuiz: async (id: string) => {
        const status = fail?.(id);
        if (status !== undefined) throw new ApiError("no", status, "x");
      },
      answer: async () => ({}),
      completeQuiz: async (id: string) => void done.push(id),
    } as unknown as Backend;
    return { http, done };
  };
  const queue = (...q: { quizId: string; user?: string }[]) => (store[KEY] = JSON.stringify(q.map((x) => ({ ...x, answers: [0], at }))));

  it("keeps them while the server has trouble, and sends the ones that work", async () => {
    queue({ quizId: "a", user: "u1" }, { quizId: "b", user: "u1" });
    const s = server("u1", (id) => (id === "a" ? 503 : undefined));
    expect(await syncOffline(s.http)).toBe(1);
    expect(s.done).toEqual(["b"]);
    expect(pendingOfflineQuizzes()).toBe(1);
    expect(await syncOffline(server("u1").http)).toBe(1);
    expect(pendingOfflineQuizzes()).toBe(0);
  });
  it("never gives them to another account on the same device", async () => {
    queue({ quizId: "a", user: "u1" });
    const other = server("u2");
    expect(await syncOffline(other.http)).toBe(0);
    expect(await syncOffline(server(null).http)).toBe(0);
    expect(other.done).toEqual([]);
    expect(pendingOfflineQuizzes()).toBe(1);
  });
  it("drops a quiz only when the server's answer is final", async () => {
    for (const s of [0, 401, 429, 500, 503]) expect(keepQueued(s, at), String(s)).toBe(true);
    expect(keepQueued(404, at)).toBe(false);
    expect(keepQueued(500, "2026-01-01T00:00:00Z", Date.parse("2026-12-31"))).toBe(false);
  });
});

it("a reminder just before midnight has a valid end", () => {
  const file = reminderFile("23:55", "https://example.org");
  expect(file).toContain("T235500");
  expect(file).toContain("DURATION:PT10M");
  expect(file).not.toMatch(/T24\d{4}/);
});

it("New Year's Day stays in the same week as New Year's Eve", () => {
  expect(weekKey(new Date("2026-12-31T12:00:00Z"))).toBe("2026-W53");
  expect(weekKey(new Date("2027-01-03T12:00:00Z"))).toBe("2026-W53");
  expect(weekKey(new Date("2027-01-04T12:00:00Z"))).toBe("2027-W01");
});

describe("content", () => {
  it("the remittances lesson teaches what its quiz asks and uses numerals", () => {
    const l = findLesson("eco-remittances")!.lesson;
    const text = [l.hook, ...l.sections.flatMap((s) => [...s.paras, ...(s.bullets ?? [])]), ...l.caseStudy!.paras].join(" ");
    for (const s of ["send to family at home", "about 25% of its economy", "share matters more than the total", "officials see less, not more", "he gave no evidence"]) expect(text).toContain(s);
    expect([text, ...l.takeaways, ...l.questions.flatMap((q) => [q.prompt, ...q.choices, q.why])].join(" ")).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/i);
  });
  it("Somalia, Rwanda and Mozambique have profiles with their own leaders", () => {
    for (const id of ["SOM", "RWA", "MOZ"]) expect(FIGURES_BY_ID.get(COUNTRY_PROFILES[id]!.headOfState!)?.country).toBe(id);
  });
  it("guides say which year a date is in, so they still read right after New Year", () => {
    const day = /\b\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December)\b/;
    for (const g of GUIDES)
      for (const p of g.chapters.flatMap((c) => c.paragraphs)) {
        const t = p.replaceAll("7 October", "");
        if (day.test(t)) expect(t, `${g.id}: ${t.slice(0, 60)}`).toMatch(/\b20\d\d\b/);
      }
    expect(JSON.stringify(GUIDES)).not.toMatch(/\bnext year\b/i);
  });
});
