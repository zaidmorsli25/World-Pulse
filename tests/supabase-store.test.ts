import { afterEach, describe, expect, it, vi } from "vitest";
import { makeRetryingFetch } from "@/lib/server/store/retryFetch";
import { SupabaseStore } from "@/lib/server/store/supabase";
import type { LiveNews } from "@/lib/server/store/types";
import type { NewsEvent, Quiz } from "@/lib/types";

const goaway = () => Object.assign(new TypeError("fetch failed"), { cause: { code: "ERR_HTTP2_GOAWAY_SESSION", message: "New streams cannot be created after receiving a GOAWAY" } });

describe("makeRetryingFetch", () => {
  it("retries a dropped connection and a 503, then returns the answer", async () => {
    const base = vi.fn()
      .mockRejectedValueOnce(goaway())
      .mockResolvedValueOnce(new Response("busy", { status: 503 }))
      .mockResolvedValueOnce(new Response("ok", { status: 201 }));
    const f = makeRetryingFetch(base, { delays: [0], log: () => {} });
    const res = await f("https://x.supabase.co/rest/v1/news_events", { method: "POST", body: "[]" });
    expect(res.status).toBe(201);
    expect(base).toHaveBeenCalledTimes(3);
  });

  it("gives up after its retries and does not retry an abort", async () => {
    const base = vi.fn().mockRejectedValue(goaway());
    await expect(makeRetryingFetch(base, { retries: 2, delays: [0], log: () => {} })("https://x")).rejects.toThrow("fetch failed");
    expect(base).toHaveBeenCalledTimes(3);
    const abort = vi.fn().mockRejectedValue(Object.assign(new Error("aborted"), { name: "AbortError" }));
    await expect(makeRetryingFetch(abort, { delays: [0], log: () => {} })("https://x")).rejects.toThrow("aborted");
    expect(abort).toHaveBeenCalledTimes(1);
  });
});

/** A fake PostgREST: answers every request, can drop given request numbers, and records them. */
function fakeSupabase(opts: { drop?: Set<number>; lockHeld?: boolean } = {}) {
  const calls: { method: string; url: string }[] = [];
  let n = 0;
  let lock: string | null = opts.lockHeld ? JSON.stringify({ token: "other" }) : null;
  const fetchStub = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    n++;
    const url = String(input);
    const method = init?.method ?? "GET";
    calls.push({ method, url });
    if (opts.drop?.has(n)) throw goaway();
    if (url.includes("/app_meta") && url.includes("news_write_lock") || (url.includes("/app_meta") && method === "POST" && String(init?.body).includes("news_write_lock"))) {
      if (method === "POST") {
        if (lock) return new Response(JSON.stringify({ code: "23505", message: "duplicate key" }), { status: 409, headers: { "content-type": "application/json" } });
        lock = JSON.stringify(JSON.parse(String(init?.body)).value ?? JSON.parse(String(init?.body))[0]?.value);
        return new Response(null, { status: 201 });
      }
      if (method === "DELETE") {
        if (!url.includes("updated_at=lt")) lock = null;
        return new Response(null, { status: 204 });
      }
    }
    return new Response(method === "GET" ? "[]" : null, { status: method === "GET" ? 200 : 201, headers: { "content-type": "application/json" } });
  });
  vi.stubGlobal("fetch", fetchStub);
  return { calls, lockState: () => lock };
}

function news(count: number): LiveNews {
  const events: NewsEvent[] = [];
  const quizzes: Quiz[] = [];
  for (let i = 0; i < count; i++) {
    const id = `ev-${i}`;
    events.push({
      id, title: `Story ${i}`, category: "diplomacy", countries: ["FRA"], figures: [], location: { lat: 0, lng: 0 }, region: "Europe",
      eventDate: "2026-12-05T00:00:00Z", updatedAt: "2026-12-05T00:00:00Z", importance: { score: 50, tier: "notable", breakdown: {} },
      isDemo: false, briefing: {}, quizId: `quiz-${i}`,
      sources: [0, 1, 2].map((s) => ({ id: `s${s}`, publication: "BBC News", headline: `h${s}`, url: `https://bbc.co.uk/${i}/${s}`, publishedAt: "2026-12-05T00:00:00Z" })),
    } as unknown as NewsEvent);
    quizzes.push({
      id: `quiz-${i}`, eventId: id, category: "diplomacy",
      questions: [0, 1, 2, 3, 4, 5].map((q) => ({ id: `q-${i}-${q}`, type: "multiple_choice", prompt: "p", choices: ["a", "b"], answerIndex: 0, explanation: "e", evidence: "x" })),
    } as unknown as Quiz);
  }
  return { events, quizzes, updatedAt: "2026-12-05T00:00:00Z" };
}

describe("SupabaseStore news save", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("saves 40 stories in a handful of batched requests", async () => {
    const { calls } = fakeSupabase();
    await new SupabaseStore("https://x.supabase.co", "key").saveLiveNews(news(40), []);
    // Before batching this was 6 requests per story (~240); now it is a few per table.
    expect(calls.length).toBeLessThan(20);
  });

  it("finishes the save when the connection drops mid-way", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      const { calls } = fakeSupabase({ drop: new Set([2, 5]) });
      const p = new SupabaseStore("https://x.supabase.co", "key").saveLiveNews(news(40), []);
      await vi.runAllTimersAsync();
      await expect(p).resolves.toBeUndefined();
      expect(calls.length).toBeGreaterThan(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("releases the lock when the save fails, so the next run is not blocked", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      const fake = fakeSupabase();
      const store = new SupabaseStore("https://x.supabase.co", "key");
      const failing = store.withNewsLock(async () => { throw new Error("boom"); });
      await expect(failing).rejects.toThrow("boom");
      expect(fake.lockState()).toBeNull();
      await expect(store.withNewsLock(async () => "second run")).resolves.toBe("second run");
    } finally {
      vi.useRealTimers();
    }
  });

  it("still releases the lock when the release request itself drops", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      // Requests: 1 stale-lock cleanup, 2 insert, 3 release (dropped, then retried by the fetch).
      const fake = fakeSupabase({ drop: new Set([3]) });
      const store = new SupabaseStore("https://x.supabase.co", "key");
      const p = store.withNewsLock(async () => "done");
      await vi.runAllTimersAsync();
      await expect(p).resolves.toBe("done");
      expect(fake.lockState()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
  it("stores short source row ids even when given ids that already carry event prefixes", async () => {
    const { calls } = fakeSupabase();
    const n = news(12);
    const long = Array.from({ length: 60 }, () => "ev-0").join(":");
    n.events[0].sources = n.events[0].sources.map((s) => ({ ...s, id: `${long}:${s.id}` }));
    await new SupabaseStore("https://x.supabase.co", "key").saveLiveNews(n, []);
    const deletes = calls.filter((c) => c.method === "DELETE" && c.url.includes("/event_sources"));
    expect(deletes.length).toBeGreaterThan(0);
    for (const d of deletes) expect(d.url.length).toBeLessThan(6000);
    expect(deletes.some((d) => d.url.includes("ev-0%3Aev-0") || d.url.includes("ev-0:ev-0"))).toBe(false);
  });
});
