import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildStory, finalizeIngestion, prepareIngestion, runIngestion } from "@/lib/news/pipeline";
import type { GeneratedBriefing } from "@/lib/news/summarize";
import type { Summarizer } from "@/lib/news/summarize";
import type { LiveNews, Store, StoredArticle } from "@/lib/server/store/types";
import type { NewsEvent, Quiz } from "@/lib/types";

const NOW = new Date("2026-11-26T12:00:00Z");
const URL1 = "https://www.bbc.co.uk/news/world-europe-1";

const rss = `<?xml version="1.0"?><rss version="2.0"><channel><title>BBC</title>
<item><title>France and Germany sign defence treaty at Paris summit</title><link>${URL1}</link>
<description>Leaders of France and Germany agreed a new defence pact on Tuesday.</description>
<pubDate>${new Date(NOW.getTime() - 3600_000).toUTCString()}</pubDate></item>
</channel></rss>`;

function memoryStore(initial: LiveNews | null) {
  const saved: { news: LiveNews; articles: StoredArticle[] }[] = [];
  const store = {
    kind: "local",
    getLiveNews: async () => initial,
    saveLiveNews: async (news: LiveNews, articles: StoredArticle[]) => {
      saved.push({ news, articles });
    },
  } as unknown as Store;
  return { store, saved };
}

const prevEvent: NewsEvent = {
  id: "ev-prev",
  title: "Earlier briefing",
  category: "diplomacy",
  countries: ["FRA", "DEU"],
  figures: [],
  location: { lat: 46, lng: 2 },
  region: "Europe",
  eventDate: new Date(NOW.getTime() - 3600_000).toISOString(),
  updatedAt: NOW.toISOString(),
  importance: { score: 50, tier: "significant", breakdown: { coverage: 0.2, prominence: 0.3, consequences: 0.6, recency: 1, significance: 0.6 } },
  isDemo: false,
  briefing: { whatHappened: [], background: [], whyItMatters: [], whatNext: [], involved: [], readingMinutes: 2 },
  sources: [{ id: "a1", publication: "BBC News", headline: "France and Germany sign defence treaty at Paris summit", url: URL1, publishedAt: new Date(NOW.getTime() - 3600_000).toISOString() }],
  quizId: "q-prev",
} as NewsEvent;
const prevQuiz = { id: "q-prev", eventId: "ev-prev", category: "diplomacy", questions: [] } as unknown as Quiz;

describe("incremental ingestion", () => {
  beforeEach(() => {
    vi.stubEnv("WP_FEEDS", JSON.stringify([{ publication: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml", section: "World" }]));
    vi.stubGlobal("fetch", vi.fn(async () => new Response(rss, { status: 200 })));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("keeps an existing briefing when its reporting has not changed, without calling the model", async () => {
    const generate = vi.fn();
    const { store, saved } = memoryStore({ events: [prevEvent], quizzes: [prevQuiz], updatedAt: null });
    const report = await runIngestion(store, { summarizer: { generate, verify: vi.fn() } as unknown as Summarizer, now: NOW });
    expect(report.clusters).toBe(1);
    expect(report.reused).toBe(1);
    expect(generate).not.toHaveBeenCalled();
    expect(saved.at(-1)?.news.events.map((e) => e.id)).toEqual(["ev-prev"]);
  });

  it("keeps a recent briefing when one more article joins the story", async () => {
    const rss2 = rss.replace("</channel>", `<item><title>France and Germany sign defence treaty at Paris summit as leaders meet</title><link>https://www.bbc.co.uk/news/world-europe-2</link>
<description>France and Germany agreed a defence pact at a Paris summit.</description><pubDate>${new Date(NOW.getTime() - 1800_000).toUTCString()}</pubDate></item></channel>`);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(rss2, { status: 200 })));
    const generate = vi.fn();
    const { store, saved } = memoryStore({ events: [prevEvent], quizzes: [prevQuiz], updatedAt: null });
    const report = await runIngestion(store, { summarizer: { generate, verify: vi.fn() } as unknown as Summarizer, now: NOW });
    expect(report.clusters).toBe(1);
    expect(report.reused).toBe(1);
    expect(generate).not.toHaveBeenCalled();
    expect(saved.at(-1)?.news.events[0].sources).toHaveLength(2);
  });

  it("leaves new stories for the next run when the time budget is spent, and keeps what is live", async () => {
    const generate = vi.fn();
    const old = { ...prevEvent, id: "ev-old", sources: [{ ...prevEvent.sources[0], url: "https://www.bbc.co.uk/news/other" }], quizId: "q-old" };
    const { store, saved } = memoryStore({ events: [old], quizzes: [{ ...prevQuiz, id: "q-old", eventId: "ev-old" }], updatedAt: null });
    const report = await runIngestion(store, { summarizer: { generate, verify: vi.fn() } as unknown as Summarizer, now: NOW, budgetMs: -1 });
    expect(generate).not.toHaveBeenCalled();
    expect(report.deferred).toBe(1);
    expect(saved.at(-1)?.news.events.map((e) => e.id)).toEqual(["ev-old"]);
  });

  it("publishes a briefing written outside the server (subscription mode) after validating it", async () => {
    const { store, saved } = memoryStore(null);
    const run = await prepareIngestion(store, { now: NOW });
    expect(run.todo).toHaveLength(1);
    const p = run.todo[0];
    const aid = p.articles[0].id;
    const claim = (text: string, sources: string[] = [aid]) => ({ text, kind: "fact" as const, sources });
    const g: GeneratedBriefing = {
      relevant: true,
      title: "France and Germany sign a defence treaty",
      category: "diplomacy",
      primaryCountry: "FRA",
      countries: ["FRA", "DEU"],
      figures: [],
      consequences: 0.6,
      significance: 0.6,
      whatHappened: [claim("France and Germany signed a new defence pact at a summit in Paris."), claim("This claim cites nothing it may cite.", ["not-an-article"])],
      background: [claim("France and Germany are the two largest economies in the European Union.", [])],
      involved: [{ name: "France", kind: "country", ref: "FRA", role: "Host of the Paris summit" }],
      whyItMatters: [claim("The pact deepens military cooperation between the two countries.", [])],
      whatNext: [],
      questions: [
        { type: "multiple_choice", prompt: "Where was the pact signed?", choices: ["Paris", "Berlin", "Rome"], answerIndex: 0, explanation: "It was signed at a summit in Paris.", context: "", countryIds: [], figureIds: [], evidence: "summit in Paris" },
        { type: "true_false", prompt: "The pact is about defence.", choices: ["True", "False"], answerIndex: 0, explanation: "It is a defence pact.", context: "", countryIds: [], figureIds: [], evidence: "new defence pact" },
        { type: "cause_effect", prompt: "What does the pact deepen?", choices: ["Military cooperation", "Trade tariffs", "Football rivalry"], answerIndex: 0, explanation: "It deepens military cooperation.", context: "", countryIds: [], figureIds: [], evidence: "deepens military cooperation" },
      ],
    };
    const story = buildStory(p, g, NOW);
    if ("reason" in story) throw new Error(story.reason);
    // Claims about the event must cite the story's own articles; the uncited one is dropped.
    expect(story.event.briefing.whatHappened).toHaveLength(1);
    const report = await finalizeIngestion(store, run, [story], { now: NOW });
    expect(report.published).toBe(1);
    expect(saved.at(-1)?.news.events[0].title).toBe("France and Germany sign a defence treaty");
    expect(saved.at(-1)?.articles.find((a) => a.id === aid)?.eventId).toBe(story.event.id);
  });

  it("rejects a briefing whose quiz is not taught by the briefing", async () => {
    const { store } = memoryStore(null);
    const run = await prepareIngestion(store, { now: NOW });
    const aid = run.todo[0].articles[0].id;
    const g = {
      relevant: true, title: "T", category: "diplomacy", primaryCountry: "FRA", countries: ["FRA"], figures: [], consequences: 0.5, significance: 0.5,
      whatHappened: [{ text: "France and Germany signed a pact.", kind: "fact", sources: [aid] }], background: [], involved: [], whyItMatters: [], whatNext: [],
      questions: [{ type: "multiple_choice", prompt: "Who won the cup?", choices: ["A", "B"], answerIndex: 0, explanation: "x", context: "", countryIds: [], figureIds: [], evidence: "won the cup" }],
    } as GeneratedBriefing;
    expect("reason" in buildStory(run.todo[0], g, NOW)).toBe(true);
  });

  describe("overlapping runs", () => {
    /** A store whose live set is whatever was saved last, like the real database. */
    function liveStore(initial: LiveNews) {
      let current: LiveNews | null = initial;
      const store = {
        kind: "local",
        getLiveNews: async () => current,
        saveLiveNews: async (news: LiveNews) => {
          current = news;
        },
      } as unknown as Store;
      return { store, live: () => current, set: (n: LiveNews) => (current = n) };
    }
    const other = { ...prevEvent, id: "ev-other", title: "Another run's story", sources: [{ ...prevEvent.sources[0], id: "o1", url: "https://www.npr.org/other" }], quizId: "q-other" } as NewsEvent;
    const otherQuiz = { ...prevQuiz, id: "q-other", eventId: "ev-other" } as Quiz;

    it("keeps a story another run published after this run started", async () => {
      const s = liveStore({ events: [prevEvent], quizzes: [prevQuiz], updatedAt: null });
      const run = await prepareIngestion(s.store, { now: NOW });
      // Meanwhile an overlapping run publishes a new story.
      s.set({ events: [prevEvent, other], quizzes: [prevQuiz, otherQuiz], updatedAt: null });
      await finalizeIngestion(s.store, run, [], { now: NOW });
      expect(s.live()?.events.map((e) => e.id).sort()).toEqual(["ev-other", "ev-prev"]);
    });

    it("puts back a still-current story that an overlapping save lost", async () => {
      const s = liveStore({ events: [prevEvent], quizzes: [prevQuiz], updatedAt: null });
      const run = await prepareIngestion(s.store, { now: NOW });
      expect(run.reusedEvents.map((e) => e.id)).toEqual(["ev-prev"]);
      s.set({ events: [other], quizzes: [otherQuiz], updatedAt: null });
      await finalizeIngestion(s.store, run, [], { now: NOW });
      expect(s.live()?.events.map((e) => e.id).sort()).toEqual(["ev-other", "ev-prev"]);
    });

    it("still drops stories whose reporting is older than the news window", async () => {
      const stale = { ...other, eventDate: new Date(NOW.getTime() - 200 * 3600_000).toISOString(), sources: [{ ...other.sources[0], publishedAt: new Date(NOW.getTime() - 200 * 3600_000).toISOString() }] };
      const s = liveStore({ events: [prevEvent, stale], quizzes: [prevQuiz, otherQuiz], updatedAt: null });
      const run = await prepareIngestion(s.store, { now: NOW });
      await finalizeIngestion(s.store, run, [], { now: NOW });
      expect(s.live()?.events.map((e) => e.id)).toEqual(["ev-prev"]);
    });

    it("waits for the news lock, so two saves never interleave", async () => {
      const order: string[] = [];
      let chain: Promise<unknown> = Promise.resolve();
      const s = liveStore({ events: [prevEvent], quizzes: [prevQuiz], updatedAt: null });
      const store = {
        ...s.store,
        withNewsLock: <T,>(fn: () => Promise<T>) => {
          const r = chain.then(fn);
          chain = r.catch(() => {});
          return r;
        },
        saveLiveNews: async (news: LiveNews) => {
          order.push("save-start");
          await new Promise((r) => setTimeout(r, 5));
          await s.store.saveLiveNews(news, []);
          order.push("save-end");
        },
      } as unknown as Store;
      const run1 = await prepareIngestion(store, { now: NOW });
      const run2 = await prepareIngestion(store, { now: NOW });
      await Promise.all([finalizeIngestion(store, run1, [], { now: NOW }), finalizeIngestion(store, run2, [], { now: NOW })]);
      expect(order).toEqual(["save-start", "save-end", "save-start", "save-end"]);
    });

    it("does not retire a different live story that shares just one round-up article", async () => {
      const unrelated = { ...other, id: "ev-unrelated", sources: [
        { ...other.sources[0], id: "u1", url: URL1 },
        { ...other.sources[0], id: "u2", url: "https://www.npr.org/u2" },
        { ...other.sources[0], id: "u3", url: "https://www.npr.org/u3" },
      ], quizId: "q-other" } as NewsEvent;
      const s = liveStore({ events: [], quizzes: [], updatedAt: null });
      const run = await prepareIngestion(s.store, { now: NOW });
      // Another run publishes an unrelated story that happens to cite the same round-up article.
      s.set({ events: [unrelated], quizzes: [otherQuiz], updatedAt: null });
      const p = run.todo[0];
      const aid = p.articles[0].id;
      const g = {
        relevant: true, title: "France and Germany sign a defence treaty", category: "diplomacy", primaryCountry: "FRA", countries: ["FRA", "DEU"], figures: [], consequences: 0.6, significance: 0.6,
        whatHappened: [{ text: "France and Germany signed a new defence pact at a summit in Paris.", kind: "fact", sources: [aid] }],
        background: [], involved: [], whyItMatters: [{ text: "The pact deepens military cooperation between the two countries.", kind: "fact", sources: [] }], whatNext: [],
        questions: [
          { type: "multiple_choice", prompt: "Where was the pact signed?", choices: ["Paris", "Berlin", "Rome"], answerIndex: 0, explanation: "In Paris.", context: "", countryIds: [], figureIds: [], evidence: "summit in Paris" },
          { type: "true_false", prompt: "The pact is about defence.", choices: ["True", "False"], answerIndex: 0, explanation: "A defence pact.", context: "", countryIds: [], figureIds: [], evidence: "new defence pact" },
          { type: "cause_effect", prompt: "What does the pact deepen?", choices: ["Military cooperation", "Trade tariffs", "Football rivalry"], answerIndex: 0, explanation: "Cooperation.", context: "", countryIds: [], figureIds: [], evidence: "deepens military cooperation" },
        ],
      } as GeneratedBriefing;
      const story = buildStory(p, g, NOW);
      if ("reason" in story) throw new Error(story.reason);
      await finalizeIngestion(s.store, run, [story], { now: NOW });
      expect(s.live()?.events.map((e) => e.id).sort()).toEqual([story.event.id, "ev-unrelated"].sort());
    });

    it("lets a new briefing replace a live story about the same event that shares no article", async () => {
      const s = liveStore({ events: [other], quizzes: [otherQuiz], updatedAt: null });
      const run = await prepareIngestion(s.store, { now: NOW });
      const p = run.todo[0];
      const aid = p.articles[0].id;
      const g = {
        relevant: true, title: "France and Germany sign a defence treaty", category: "diplomacy", primaryCountry: "FRA", countries: ["FRA", "DEU"], figures: [], consequences: 0.6, significance: 0.6,
        whatHappened: [{ text: "France and Germany signed a new defence pact at a summit in Paris.", kind: "fact", sources: [aid] }],
        background: [], involved: [], whyItMatters: [{ text: "The pact deepens military cooperation between the two countries.", kind: "fact", sources: [] }], whatNext: [],
        questions: [
          { type: "multiple_choice", prompt: "Where was the pact signed?", choices: ["Paris", "Berlin", "Rome"], answerIndex: 0, explanation: "In Paris.", context: "", countryIds: [], figureIds: [], evidence: "summit in Paris" },
          { type: "true_false", prompt: "The pact is about defence.", choices: ["True", "False"], answerIndex: 0, explanation: "A defence pact.", context: "", countryIds: [], figureIds: [], evidence: "new defence pact" },
          { type: "cause_effect", prompt: "What does the pact deepen?", choices: ["Military cooperation", "Trade tariffs", "Football rivalry"], answerIndex: 0, explanation: "Cooperation.", context: "", countryIds: [], figureIds: [], evidence: "deepens military cooperation" },
        ],
      } as GeneratedBriefing;
      const story = buildStory(p, g, NOW);
      if ("reason" in story) throw new Error(story.reason);
      await finalizeIngestion(s.store, run, [story], { now: NOW, replaces: new Map([[p.id, ["ev-other"]]]) });
      expect(s.live()?.events.map((e) => e.id)).toEqual([story.event.id]);

      // An old background article added as an extra source does not move the story's date back.
      const extra = { ...p.articles[0], id: "bg1", url: "https://www.bbc.co.uk/news/old-background", publishedAt: "2026-05-05T10:00:00.000Z", feed: "research" };
      const withBg = buildStory({ ...p, articles: [...p.articles, extra] }, g, NOW);
      if ("reason" in withBg) throw new Error(withBg.reason);
      expect(withBg.event.eventDate).toBe(p.articles[0].publishedAt);
    });
  });
});
