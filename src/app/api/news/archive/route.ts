import { getContent } from "@/lib/server/content";
import { handler, json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";
import type { NewsEvent } from "@/lib/types";

let cache: { at: number; events: NewsEvent[] } | null = null;
const TTL = 10 * 60_000;
const DAYS = 30;

/**
 * Stories that left the world map in the last 30 days, for the map's time slider. They are
 * read-only: an archived story has no quiz, so only the reading parts of its briefing are sent.
 */
export const GET = handler({ limit: 30 }, async () => {
  if (cache && Date.now() - cache.at < TTL) return json({ days: DAYS, events: cache.events });
  let events: NewsEvent[] = [];
  const store = getStore();
  const content = await getContent();
  if (content.mode === "live" && store.getDroppedNews) {
    try {
      const since = new Date(Date.now() - DAYS * 86400000).toISOString();
      const live = new Set(content.events.map((e) => e.id));
      const dropped = await store.getDroppedNews(since);
      events = dropped.events
        .filter((e) => !live.has(e.id) && e.focus !== "us" && e.briefing?.whatHappened?.length && e.sources.length > 0)
        .slice(0, 120)
        .map((e) => ({
          ...e,
          archived: true,
          briefing: { whatHappened: e.briefing.whatHappened, background: e.briefing.background.slice(0, 3), involved: [], whyItMatters: e.briefing.whyItMatters.slice(0, 3), whatNext: [], readingMinutes: e.briefing.readingMinutes, timeline: e.briefing.timeline },
        }));
    } catch (e) {
      console.error("[archive] could not load past stories", e);
    }
  }
  cache = { at: Date.now(), events };
  return json({ days: DAYS, events });
});
