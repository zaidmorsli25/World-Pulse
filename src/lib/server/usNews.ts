import "server-only";
import { z } from "zod";
import { buildEvent } from "@/lib/news/pipeline";
import { clusterArticles, dedupe, type Cluster } from "@/lib/news/cluster";
import { cleanText, fetchFeed, stableId, type RawArticle } from "@/lib/news/rss";
import { urlBelongsTo, type FeedConfig } from "@/lib/news/sources";
import { BRIEFING_RULES, BriefingSchema } from "@/lib/news/summarize";
import { APPROVED_PUBLICATIONS, type NewsEvent, type Quiz } from "@/lib/types";
import { inUsBounds, US_STATE_BY_CODE, US_STATE_CODES, US_TOPICS } from "@/lib/us";
import { getStore } from "./store";

/**
 * U.S. Focus tier. U.S. domestic stories (Congress, the courts, the Fed, the White House, the
 * states) are kept apart from the world map: they live under their own key and only appear on
 * the U.S. map. They go through the same validation as world stories (approved sources only,
 * every claim about the event cited, quiz answers taught by the briefing).
 */
export const US_NEWS_KEY = "us-news-v1";
/** a U.S. story stays on the U.S. map for this long after its newest reporting */
export const US_MAX_AGE_DAYS = 7;
export const US_MAX_STORIES = 60;

export interface UsNews {
  events: NewsEvent[];
  quizzes: Quiz[];
  updatedAt: string | null;
}

/** Feeds the U.S. desk scans for candidates (the same approved publications, U.S. sections). */
export const US_FEEDS: FeedConfig[] = [
  { publication: "NPR", url: "https://feeds.npr.org/1003/rss.xml", section: "National" },
  { publication: "NPR", url: "https://feeds.npr.org/1014/rss.xml", section: "Politics" },
  { publication: "NPR", url: "https://feeds.npr.org/1017/rss.xml", section: "Economy" },
  { publication: "The New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/US.xml", section: "U.S." },
  { publication: "The New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml", section: "Politics" },
  { publication: "The Wall Street Journal", url: "https://feeds.content.dowjones.io/public/rss/RSSUSnews", section: "U.S." },
  { publication: "The Wall Street Journal", url: "https://feeds.content.dowjones.io/public/rss/socialpoliticsfeed", section: "Politics" },
  { publication: "BBC News", url: "https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml", section: "US & Canada" },
  { publication: "Bloomberg", url: "https://feeds.bloomberg.com/politics/news.rss", section: "Politics" },
  { publication: "Associated Press", url: "https://flipboard.com/@associatedpress/politics-h8vn14lnz.rss", section: "Politics" },
];

export const US_RULES = `${BRIEFING_RULES}

U.S. FOCUS DESK (these rules override the ones above where they differ):
- These briefings are for WorldPulse's U.S. Focus mode, a separate map of the United States for players who want to follow American politics, policy, courts and the economy closely. U.S. domestic stories belong here: set relevant=true for significant national or state news (Congress, the White House, executive actions and pardons, federal courts and the Supreme Court, the Federal Reserve and the economy, elections and parties, immigration, defense, tech regulation, health and social programs, major disasters, consequential state laws and rulings).
- Still skip crime blotter items, celebrity, sport, entertainment, lifestyle, opinion columns and human-interest features with no policy stakes.
- primaryCountry must be "USA". Add other countries only when the story directly involves them.
- consequences and significance estimate the national consequences for Americans (laws, rights, money, safety), from 0 to 1, independent of coverage.
- Background must explain how the institution works for a newcomer (e.g. how a bill becomes law, what the Supreme Court's term is, what the Fed controls, what a pardon can and cannot do), neutrally. Describe both parties' positions fairly and attribute them; never take a side.
- usState is the USPS code of where the story happens: "DC" for federal Washington stories (Congress, the White House, the Supreme Court, federal agencies), otherwise the state. place is a short place name for the marker ("Washington, DC", "Sacramento, California").`;

const ArticleInput = z.object({
  /** short label the briefing's claims use to cite this article, e.g. "a1" */
  ref: z.string().min(1).max(40),
  publication: z.enum(APPROVED_PUBLICATIONS),
  headline: z.string().min(5).max(300),
  url: z.string().url().max(1000),
  publishedAt: z.string().refine((s) => Number.isFinite(Date.parse(s)), "publishedAt must be a date"),
  /** what the article reports, in the writer's own words */
  summary: z.string().max(600).default(""),
  /** set when this is a wire story another outlet republished (e.g. an AP story on NPR) */
  wireCopyOf: z.enum(APPROVED_PUBLICATIONS).nullish(),
});

export const UsStorySchema = z.object({
  usState: z.enum(US_STATE_CODES),
  usTopic: z.enum(US_TOPICS),
  place: z.string().min(2).max(80),
  /** optional exact spot (a city); defaults to the state's centre, or the Capitol for DC */
  lat: z.number().optional(),
  lng: z.number().optional(),
  /** ids of live U.S. stories this one updates (they are removed) */
  replaces: z.array(z.string()).max(5).default([]),
  articles: z.array(z.unknown()).min(1).max(12),
  briefing: z.unknown(),
});

export const UsPublishBody = z.object({
  stories: z.array(z.unknown()).max(20).default([]),
  /** ids of U.S. stories to take off the map (e.g. a story found to be wrong) */
  remove: z.array(z.string()).max(20).default([]),
});

export async function loadUsNews(): Promise<UsNews> {
  const saved = await getStore().getMeta<UsNews>(US_NEWS_KEY);
  return saved && Array.isArray(saved.events) ? saved : { events: [], quizzes: [], updatedAt: null };
}

const newestSource = (e: NewsEvent) => Math.max(Date.parse(e.eventDate), ...e.sources.map((s) => Date.parse(s.publishedAt)).filter(Number.isFinite));

/** Drops stories whose newest reporting is older than the U.S. window, and caps the total. */
export function pruneUsNews(news: UsNews, now: Date): UsNews {
  const cutoff = now.getTime() - US_MAX_AGE_DAYS * 86400_000;
  const events = news.events
    .filter((e) => newestSource(e) >= cutoff)
    .sort((a, b) => newestSource(b) - newestSource(a))
    .slice(0, US_MAX_STORIES);
  const keep = new Set(events.map((e) => e.quizId));
  return { events, quizzes: news.quizzes.filter((q) => keep.has(q.id)), updatedAt: news.updatedAt };
}

export type UsStoryResult = { ok: true; event: NewsEvent; quiz: Quiz; replaced: string[]; ignoredSources: string[] } | { ok: false; reason: string };

/** Validates one U.S. story and turns it into an event + quiz (ids prefixed "us-"). Pure. */
export function buildUsStory(raw: unknown, live: NewsEvent[], now: Date): UsStoryResult {
  const s = UsStorySchema.safeParse(raw);
  if (!s.success) return { ok: false, reason: `story does not match the schema (${s.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")})` };
  const parsed = BriefingSchema.safeParse(s.data.briefing);
  if (!parsed.success) return { ok: false, reason: `briefing does not match the schema (${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")})` };

  const articles: RawArticle[] = [];
  const refs = new Map<string, string>();
  const ignored: string[] = [];
  for (const a of s.data.articles) {
    const x = ArticleInput.safeParse(a);
    if (!x.success || !urlBelongsTo(x.data.publication, x.data.url)) {
      ignored.push(typeof a === "object" && a && "url" in a ? String((a as { url: unknown }).url) : "invalid source");
      continue;
    }
    const id = stableId(x.data.url);
    refs.set(x.data.ref, id);
    if (articles.some((y) => y.id === id)) continue;
    articles.push({
      id,
      publication: x.data.publication,
      headline: cleanText(x.data.headline, 300),
      url: x.data.url,
      summary: cleanText(x.data.summary, 600),
      publishedAt: new Date(x.data.publishedAt).toISOString(),
      feed: "us-desk",
      rank: articles.length < 3 ? 1 : 10,
      syndicatedFrom: x.data.wireCopyOf && x.data.wireCopyOf !== x.data.publication ? x.data.wireCopyOf : null,
    });
  }
  if (!articles.length) return { ok: false, reason: "no articles from the approved publications on their own domains" };

  const g = parsed.data;
  for (const list of [g.whatHappened, g.background, g.whyItMatters, g.whatNext, g.perspectives ?? []]) for (const c of list) c.sources = c.sources.map((id) => refs.get(id) ?? id);
  g.primaryCountry = "USA";
  const cluster: Cluster = { articles, countries: ["USA"], tokens: new Set(), latest: Math.max(...articles.map((a) => Date.parse(a.publishedAt))) };
  const built = buildEvent(cluster, g, now);
  if ("reason" in built) return { ok: false, reason: built.reason };

  // Date the story by its recent reporting, not by older background articles cited alongside it.
  const recent = articles.map((a) => Date.parse(a.publishedAt)).filter((t) => t >= cluster.latest - 3 * 86400_000);
  built.event.eventDate = new Date(Math.min(...recent)).toISOString();
  const id = built.event.id.replace(/^ev-/, "us-");
  const quizId = built.quiz.id.replace(/^ev-/, "us-");
  const st = US_STATE_BY_CODE.get(s.data.usState)!;
  const exact = s.data.lat !== undefined && s.data.lng !== undefined && inUsBounds(s.data.lat, s.data.lng);
  const event: NewsEvent = {
    ...built.event,
    id,
    quizId,
    focus: "us",
    usState: st.code,
    usTopic: s.data.usTopic,
    place: cleanText(s.data.place, 80),
    countries: ["USA", ...built.event.countries.filter((c) => c !== "USA")],
    region: "Americas",
    location: exact ? { lat: s.data.lat!, lng: s.data.lng! } : st.code === "DC" ? { lat: 38.8899, lng: -77.0091 } : { lat: st.lat, lng: st.lng },
  };
  const quiz: Quiz = { ...built.quiz, id: quizId, eventId: id, questions: built.quiz.questions.map((q, i) => ({ ...q, id: `${quizId}-${i}` })) };

  // An update replaces the live story it names, and any live story built on the same reporting.
  const urls = new Set(articles.map((a) => a.url));
  const replaced = live.filter((e) => e.id !== id && (s.data.replaces.includes(e.id) || e.sources.some((x) => x.url && urls.has(x.url)))).map((e) => e.id);
  return { ok: true, event, quiz, replaced, ignoredSources: ignored };
}

/** Adds, replaces and removes U.S. stories, then prunes and saves. */
export async function publishUs(body: z.infer<typeof UsPublishBody>, now = new Date()) {
  const current = await loadUsNews();
  let events = [...current.events];
  let quizzes = [...current.quizzes];
  const drop = (ids: string[]) => {
    const gone = new Set(ids);
    const quizIds = new Set(events.filter((e) => gone.has(e.id)).map((e) => e.quizId));
    events = events.filter((e) => !gone.has(e.id));
    quizzes = quizzes.filter((q) => !quizIds.has(q.id));
  };
  const results: { title: string; id?: string; result: string }[] = [];
  const removed = body.remove.filter((id) => events.some((e) => e.id === id));
  drop(removed);
  for (const raw of body.stories) {
    const r = buildUsStory(raw, events, now);
    const title = (raw as { briefing?: { title?: string } })?.briefing?.title ?? "";
    if (!r.ok) {
      results.push({ title, result: `rejected: ${r.reason}` });
      continue;
    }
    drop([r.event.id, ...r.replaced]);
    events.push(r.event);
    quizzes.push(r.quiz);
    results.push({
      title: r.event.title,
      id: r.event.id,
      result: `published${r.replaced.length ? ` (replaced ${r.replaced.join(", ")})` : ""}${r.ignoredSources.length ? ` (ignored sources outside the approved list: ${r.ignoredSources.join(", ")})` : ""}`,
    });
  }
  const saved = pruneUsNews({ events, quizzes, updatedAt: now.toISOString() }, now);
  await getStore().setMeta(US_NEWS_KEY, saved);
  return { stories: results, removed, live: saved.events.length };
}

/**
 * U.S. candidates: recent articles from the U.S. sections of the approved outlets, clustered by
 * story, minus anything already on the U.S. map or the world map. Most-covered first.
 */
export async function usCandidates(covered: Set<string>, limit: number, now = new Date()) {
  const results = await Promise.allSettled(US_FEEDS.map((f) => fetchFeed(f)));
  const feeds = US_FEEDS.map((f, i) => {
    const r = results[i];
    return { publication: f.publication, section: f.section, ok: r.status === "fulfilled", items: r.status === "fulfilled" ? r.value.length : 0, error: r.status === "rejected" ? String(r.reason?.message ?? r.reason) : undefined };
  });
  const cutoff = now.getTime() - 72 * 3600_000;
  const all = dedupe(results.flatMap((r) => (r.status === "fulfilled" ? r.value : []))).filter(
    (a) => Date.parse(a.publishedAt) >= cutoff && !covered.has(a.url) && !/^(opinion|watch|listen|podcast)\b|\bpodcast\b|morning news brief/i.test(a.headline),
  );
  const clusters = clusterArticles(all)
    .map((c) => ({ c, outlets: new Set(c.articles.map((a) => a.syndicatedFrom ?? a.publication)).size }))
    .sort((a, b) => b.outlets - a.outlets || b.c.latest - a.c.latest)
    .slice(0, limit);
  return {
    feeds,
    stories: clusters.map(({ c, outlets }) => ({
      outlets,
      articles: c.articles.map((a) => ({ publication: a.publication, publishedAt: a.publishedAt, headline: a.headline, teaser: a.summary, url: a.url, wireCopyOf: a.syndicatedFrom })),
    })),
  };
}
