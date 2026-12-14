import type { NewsEvent } from "@/lib/types";

/**
 * The Supabase store saves each source row as `${eventId}:${sourceId}` and reads that row id back
 * as the source id. Every later save of the same story prefixed it again, so ids grew by one event
 * id per news run (some reached 1,500 characters) and the stale-row cleanup, whose request lists
 * those ids, grew too big to send. Rows then piled up: one story showed 624 copies of its sources.
 *
 * The original source id never contains ":" (it is a stableId hash or a short feed id), so the
 * part after the last ":" is the real id. Sources are also de-duplicated by id and url.
 */
export const baseSourceId = (id: string) => id.slice(id.lastIndexOf(":") + 1) || id;

export function cleanEventSources(e: NewsEvent): NewsEvent {
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const sources = [];
  for (const s of e.sources) {
    const id = baseSourceId(s.id);
    if (seenIds.has(id) || (s.url && seenUrls.has(s.url))) continue;
    seenIds.add(id);
    if (s.url) seenUrls.add(s.url);
    sources.push(id === s.id ? s : { ...s, id });
  }
  const unchanged = sources.length === e.sources.length && sources.every((s, i) => s === e.sources[i]);
  return unchanged ? e : { ...e, sources };
}

/** Cleans every story's sources and drops stories left with none (a story must show its reporting). */
export function cleanNewsSources<T extends { events: NewsEvent[]; quizzes: { eventId: string }[] }>(news: T): T {
  const events = news.events.map(cleanEventSources).filter((e) => e.sources.length > 0);
  const ids = new Set(events.map((e) => e.id));
  return { ...news, events, quizzes: news.quizzes.filter((q) => ids.has(q.eventId)) };
}
