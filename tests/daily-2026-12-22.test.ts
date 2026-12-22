import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COURSES } from "@/data/academy";
import { COUNTRY_PROFILES } from "@/data/countryProfiles";
import { FIGURES } from "@/data/figures";
import { buildStory, finalizeIngestion, prepareIngestion, runIngestion, type PendingCluster } from "@/lib/news/pipeline";
import type { RawArticle } from "@/lib/news/rss";
import type { GeneratedBriefing, Summarizer } from "@/lib/news/summarize";
import type { LiveNews, Store } from "@/lib/server/store/types";

const NOW = new Date("2026-12-22T09:00:00Z");

const article = (id: string, headline: string, summary = ""): RawArticle => ({
  id, publication: "BBC News", headline, summary, url: `https://www.bbc.co.uk/news/articles/${id}`, publishedAt: "2026-12-21T19:00:00Z", feed: "world", rank: 3, syndicatedFrom: null,
});

const briefing = (aid: string): GeneratedBriefing =>
  ({
    relevant: true, title: "U.S. cancels visas over China ties", category: "diplomacy", primaryCountry: "USA", countries: ["USA", "CHN"], figures: [], consequences: 0.5, significance: 0.5,
    whatHappened: [{ text: "The United States cancelled 9 visas over alleged work with China.", kind: "fact", sources: [aid] }],
    background: [{ text: "Panama is part of the wider rivalry over ports.", kind: "fact", sources: [] }],
    involved: [], whyItMatters: [], whatNext: [],
    questions: [
      { type: "multiple_choice", prompt: "How many visas were cancelled?", choices: ["9", "20", "50"], answerIndex: 0, explanation: "9 visas were cancelled.", context: "", countryIds: [], figureIds: [], evidence: "cancelled 9 visas" },
      { type: "true_false", prompt: "The visas were cancelled over alleged work with China.", choices: ["True", "False"], answerIndex: 0, explanation: "That was the reason given.", context: "", countryIds: [], figureIds: [], evidence: "alleged work with China" },
      { type: "multiple_choice", prompt: "What is the wider rivalry about?", choices: ["Ports", "Football", "Fishing"], answerIndex: 0, explanation: "Ports are part of it.", context: "", countryIds: [], figureIds: [], evidence: "wider rivalry over ports" },
    ],
  }) as unknown as GeneratedBriefing;

describe("story tags", () => {
  it("ignores countries and people that only appear in an unrelated article of the cluster", () => {
    const p: PendingCluster = {
      id: "c-1",
      latest: Date.parse("2026-12-21T19:00:00Z"),
      countries: ["USA", "CHN", "PAN", "RUS", "IRN", "PRK"],
      articles: [article("a1", "U.S. cancels visas over China ties"), article("a2", "Sanctions on Russia, Iran and North Korea", "Vladimir Putin and Kim Jong Un respond.")],
    };
    const r = buildStory(p, briefing("a1"), NOW);
    if ("reason" in r) throw new Error(r.reason);
    expect(r.event.countries).toEqual(["USA", "CHN", "PAN"]);
    expect(r.event.figures).toEqual([]);
  });
});

describe("stories outside the top ranks", () => {
  const TOPICS = ["Kenya parliament debates coffee export tariff", "Chile court orders copper supply chain halt after spill", "Fiji seeks humanitarian aid as drought spreads"];
  const rss = `<rss><channel>${TOPICS.map((t, i) => `<item><title>${t}</title><link>https://www.bbc.co.uk/news/articles/t${i}</link><description>${t}</description><pubDate>${new Date(NOW.getTime() - (i + 1) * 3600_000).toUTCString()}</pubDate></item>`).join("")}</channel></rss>`;
  let live: LiveNews | null = null;
  const store = { kind: "local", getLiveNews: async () => live, saveLiveNews: async (n: LiveNews) => void (live = n) } as unknown as Store;
  beforeEach(() => {
    live = null;
    vi.stubEnv("WP_FEEDS", JSON.stringify([{ publication: "BBC News", url: "https://feeds.bbci.co.uk/news/world/rss.xml", section: "World" }]));
    vi.stubGlobal("fetch", vi.fn(async () => new Response(rss, { status: 200 })));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("can be briefed, while the map keeps its size limit", async () => {
    const run = await prepareIngestion(store, { now: NOW, maxEvents: 1 });
    expect(run.todo).toHaveLength(3);
    const built = run.todo.map((p) => {
      const r = buildStory(p, briefing(p.articles[0].id), NOW);
      if ("reason" in r) throw new Error(r.reason);
      return r;
    });
    const report = await finalizeIngestion(store, run, built, { now: NOW });
    expect(report.live).toBe(1);
  });

  it("are not sent to the paid summarizer", async () => {
    const generate = vi.fn(async () => null);
    await runIngestion(store, { summarizer: { generate, verify: vi.fn() } as unknown as Summarizer, now: NOW, maxEvents: 1 });
    expect(generate).toHaveBeenCalledTimes(1);
  });
});

describe("party ban lesson", () => {
  const lesson = COURSES.find((c) => c.id === "power-and-elections")!.lessons.find((l) => l.id === "pow-party-ban")!;
  const text = [...lesson.sections.flatMap((s) => s.paras), ...lesson.caseStudy!.paras].join(" ");

  it("teaches the facts its quiz asks about", () => {
    expect(lesson.questions).toHaveLength(5);
    expect(text).toContain("only the Federal Constitutional Court in Karlsruhe can order one");
    expect(text).toContain("too weak to have a real chance");
    expect(text).toContain("39 of 83 seats, 3 short of a majority");
    expect(text).toContain("report by 1 November 2027");
  });

  it("uses numerals", () => {
    const all = [lesson.hook, text, ...lesson.takeaways, ...lesson.questions.flatMap((x) => [x.prompt, ...x.choices, x.why])].join(" ");
    expect(all).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine)\b/i);
  });
});

describe("Peru and Germany", () => {
  it("link their current figures", () => {
    expect(COUNTRY_PROFILES.PER.headOfState).toBe("keiko-fujimori");
    expect(COUNTRY_PROFILES.DEU.otherFigures).toContain("alice-weidel");
    for (const [id, country] of [["keiko-fujimori", "PER"], ["alice-weidel", "DEU"]]) expect(FIGURES.find((f) => f.id === id)?.country).toBe(country);
  });
});
