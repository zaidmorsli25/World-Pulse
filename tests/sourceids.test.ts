import { describe, expect, it } from "vitest";
import { baseSourceId, cleanEventSources, cleanNewsSources } from "@/lib/news/sourceIds";
import { withCleanSources } from "@/lib/server/store";
import type { Store } from "@/lib/server/store/types";
import type { NewsEvent } from "@/lib/types";

const src = (id: string, url: string) => ({ id, publication: "BBC News" as const, headline: "A headline here", url, publishedAt: "2026-12-05T10:00:00Z" });
const ev = (id: string, sources: ReturnType<typeof src>[]) => ({ id, quizId: `q-${id}`, sources }) as unknown as NewsEvent;

describe("story source ids", () => {
  it("strips the event-id prefixes that piled up on every save", () => {
    expect(baseSourceId("ev-1:ev-1:ev-1:abc123")).toBe("abc123");
    expect(baseSourceId("abc123")).toBe("abc123");
  });

  it("keeps one copy of each source", () => {
    const e = ev("ev-1", [src("ev-1:a", "https://bbc.co.uk/1"), src("ev-1:ev-1:a", "https://bbc.co.uk/1"), src("ev-1:ev-1:ev-1:b", "https://bbc.co.uk/2"), src("c", "https://bbc.co.uk/2")]);
    const out = cleanEventSources(e);
    expect(out.sources.map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("returns a clean story unchanged", () => {
    const e = ev("ev-1", [src("a", "https://bbc.co.uk/1")]);
    expect(cleanEventSources(e)).toBe(e);
  });

  it("drops stories with no sources and their quizzes", () => {
    const news = { events: [ev("ev-1", [src("a", "u1")]), ev("ev-2", [])], quizzes: [{ eventId: "ev-1" }, { eventId: "ev-2" }], updatedAt: null };
    const out = cleanNewsSources(news);
    expect(out.events.map((e) => e.id)).toEqual(["ev-1"]);
    expect(out.quizzes).toEqual([{ eventId: "ev-1" }]);
  });

  it("the store wrapper cleans news on read and on save, and passes other calls through", async () => {
    let saved: unknown = null;
    class Fake {
      private n = 7;
      async getLiveNews() {
        return { events: [ev("ev-1", [src("ev-1:ev-1:a", "u1"), src("ev-1:a", "u1")])], quizzes: [], updatedAt: null };
      }
      async saveLiveNews(news: unknown) {
        saved = news;
      }
      async getMeta() {
        return this.n;
      }
    }
    const store = withCleanSources(new Fake() as unknown as Store);
    const live = await store.getLiveNews();
    expect(live!.events[0].sources.map((s) => s.id)).toEqual(["a"]);
    await store.saveLiveNews({ events: [ev("ev-1", [src("ev-1:ev-1:b", "u2")])], quizzes: [], updatedAt: null }, []);
    expect((saved as { events: NewsEvent[] }).events[0].sources[0].id).toBe("b");
    expect(await store.getMeta("x")).toBe(7);
  });
});
