import { z } from "zod";
import { NEWS } from "@/lib/config";
import { coversMostOf } from "@/lib/news/pipeline";
import { invalidateContent } from "@/lib/server/content";
import { describeError, requireCronSecret } from "@/lib/server/cronAuth";
import { handler, HttpError, json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";
import type { LiveNews } from "@/lib/server/store/types";
import type { NewsEvent } from "@/lib/types";

export const maxDuration = 120;

const Body = z.object({
  /** only list what would change */
  dryRun: z.boolean().default(true),
  /** dropped stories to put back on the map */
  restore: z.array(z.string().max(80)).max(30).default([]),
  /** live stories to take off the map (e.g. a duplicate of another live story) */
  remove: z.array(z.string().max(80)).max(30).default([]),
});

const urls = (e: NewsEvent) => e.sources.map((s) => s.url).filter(Boolean) as string[];
const latest = (e: NewsEvent) => Math.max(...e.sources.map((s) => Date.parse(s.publishedAt)).filter(Number.isFinite), Date.parse(e.eventDate));

/**
 * Map repair for the newsroom. Lists stories that were taken off the map although their reporting
 * is still within the news window and no live story covers the same articles (for example after
 * overlapping runs), and can put chosen ones back or take duplicates off. Runs under the news
 * write lock, like a publish.
 */
export const POST = handler({ limit: 10, body: Body }, async ({ req, body }) => {
  requireCronSecret(req);
  const store = getStore();
  if (!store.getDroppedNews) throw new HttpError(400, "This store does not keep dropped stories.", "unsupported");
  const lock = store.withNewsLock ? store.withNewsLock.bind(store) : <T,>(fn: () => Promise<T>) => fn();
  try {
    return await lock(async () => {
      const now = Date.now();
      const cutoff = now - NEWS.maxArticleAgeHours * 3600_000;
      const live = (await store.getLiveNews()) ?? { events: [], quizzes: [], updatedAt: null };
      const dropped = await store.getDroppedNews!(new Date(now - 7 * 24 * 3600_000).toISOString());
      const liveIds = new Set(live.events.map((e) => e.id));
      const liveUrls = new Map<string, string>();
      for (const e of live.events) for (const u of urls(e)) liveUrls.set(u, e.id);
      const quizOf = new Map(dropped.quizzes.map((q) => [q.id, q]));

      const candidates = dropped.events
        .filter((e) => !liveIds.has(e.id) && latest(e) >= cutoff && quizOf.has(e.quizId))
        .map((e) => {
          const sharing = [...new Set(urls(e).map((u) => liveUrls.get(u)).filter(Boolean))] as string[];
          // Covered = a live story carries most of this story's reporting (the same event).
          const coveredBy = sharing.filter((id) => coversMostOf(e, new Set(urls(live.events.find((x) => x.id === id)!))));
          return { e, coveredBy, sharesArticlesWith: sharing };
        });

      const restore = candidates.filter((c) => body.restore.includes(c.e.id) && !c.coveredBy.length).map((c) => c.e);
      const remove = live.events.filter((e) => body.remove.includes(e.id));
      const result = {
        dryRun: body.dryRun,
        droppedWithinWindow: candidates.map((c) => ({ id: c.e.id, title: c.e.title, briefedAt: c.e.updatedAt, latestReporting: new Date(latest(c.e)).toISOString(), coveredByLive: c.coveredBy, sharesArticlesWith: c.sharesArticlesWith })),
        restored: restore.map((e) => ({ id: e.id, title: e.title })),
        removed: remove.map((e) => ({ id: e.id, title: e.title })),
        notRestored: body.restore.filter((id) => !restore.some((e) => e.id === id)),
      };
      if (body.dryRun || (!restore.length && !remove.length)) return json(result);

      const removeIds = new Set(remove.map((e) => e.id));
      const events = [...live.events.filter((e) => !removeIds.has(e.id)), ...restore].sort((a, b) => b.importance.score - a.importance.score);
      const quizIds = new Set(events.map((e) => e.quizId));
      const news: LiveNews = {
        events,
        quizzes: [...live.quizzes, ...restore.map((e) => quizOf.get(e.quizId)!)].filter((q) => quizIds.has(q.id)),
        updatedAt: new Date(now).toISOString(),
      };
      await store.saveLiveNews(news, []);
      invalidateContent();
      return json({ ...result, live: events.length });
    });
  } catch (e) {
    if (e instanceof HttpError) throw e;
    console.error("[repair] failed", e);
    return json({ error: "Repair failed.", cause: describeError(e) }, 500);
  }
});
