import { z } from "zod";
import { buildStory, finalizeIngestion, type BuiltStory, type PendingCluster, type PreparedRun } from "@/lib/news/pipeline";
import { cleanText, stableId, type RawArticle } from "@/lib/news/rss";
import { urlBelongsTo } from "@/lib/news/sources";
import { BriefingSchema } from "@/lib/news/summarize";
import { invalidateContent } from "@/lib/server/content";
import { describeError, requireCronSecret } from "@/lib/server/cronAuth";
import { handler, HttpError, json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";
import { APPROVED_PUBLICATIONS } from "@/lib/types";
import { PENDING_RUN_KEY, pendingRunKey } from "@/lib/server/newsRun";
import type { NewsEvent } from "@/lib/types";

export const maxDuration = 120;

const MAX_RUN_AGE_HOURS = 3;

const ExtraSource = z.object({
  /** short label the briefing's claims use to cite this source, e.g. "x1" */
  ref: z.string().max(40).optional(),
  publication: z.enum(APPROVED_PUBLICATIONS),
  headline: z.string().min(5).max(300),
  url: z.string().url().max(1000),
  publishedAt: z.string().refine((s) => Number.isFinite(Date.parse(s)), "publishedAt must be a date"),
  /** what this article reports, in the writer's own words; used as the article's teaser */
  summary: z.string().max(600).default(""),
});

const Body = z.object({
  runId: z.string(),
  briefings: z
    .array(
      z.object({
        id: z.string(),
        // Validated per story below, so one malformed briefing does not reject the others.
        briefing: z.unknown(),
        /** further reporting on the same event from the approved publications only */
        extraSources: z.array(z.unknown()).max(10).default([]),
        /** live story ids (ev-...) that this briefing supersedes: the same event, reported in other articles */
        replaces: z.array(z.string().max(80)).max(5).default([]),
      }),
    )
    .max(20),
});

/**
 * Subscription mode, step 2. The scheduled Claude task sends the briefings it wrote for the stories
 * from /api/cron/candidates. Each is validated (schema, approved sources only, every claim about
 * the event cited, quiz answers taught by the briefing) before it is published; stories without a
 * briefing are left for the next run.
 */
export const POST = handler({ limit: 10, body: Body }, async ({ req, body }) => {
  requireCronSecret(req);
  const store = getStore();
  // Runs are stored per runId; the single legacy slot is still read for a run started before this change.
  const runKey = pendingRunKey(body.runId);
  let run = await store.getMeta<PreparedRun>(runKey);
  if (!run) {
    const legacy = await store.getMeta<PreparedRun>(PENDING_RUN_KEY);
    if (legacy?.createdAt === body.runId) run = legacy;
  }
  if (!run || run.createdAt !== body.runId) throw new HttpError(409, "No matching news run. Fetch /api/cron/candidates again.", "stale_run");
  const now = new Date();
  if (now.getTime() - Date.parse(run.createdAt) > MAX_RUN_AGE_HOURS * 3600_000) throw new HttpError(409, "This news run is too old. Fetch /api/cron/candidates again.", "stale_run");

  const built: BuiltStory[] = [];
  const replaces = new Map<string, string[]>();
  const handled = new Set<string>();
  const notes: { id: string; title: string; result: string }[] = [];
  for (const b of body.briefings) {
    const p = run.todo.find((t) => t.id === b.id);
    if (!p || handled.has(p.id)) {
      notes.push({ id: b.id, title: "", result: "rejected: unknown or duplicate story id" });
      continue;
    }
    handled.add(p.id);
    const title = p.articles[0].headline;
    const parsed = BriefingSchema.safeParse(b.briefing);
    if (!parsed.success) {
      const reason = `briefing does not match the schema (${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")})`;
      run.report.rejected.push({ title, reason });
      notes.push({ id: p.id, title, result: `rejected: ${reason}` });
      continue;
    }
    // Extra reporting is accepted only from the approved publications, on their own domains.
    const extras: RawArticle[] = [];
    const refs = new Map<string, string>();
    const skipped: string[] = [];
    for (const raw of b.extraSources) {
      const x = ExtraSource.safeParse(raw);
      if (!x.success || !urlBelongsTo(x.data.publication, x.data.url)) {
        skipped.push(typeof raw === "object" && raw && "url" in raw ? String((raw as { url: unknown }).url) : "invalid source");
        continue;
      }
      const existing = [...p.articles, ...extras].find((a) => a.url === x.data.url);
      if (existing) {
        if (x.data.ref) refs.set(x.data.ref, existing.id);
        continue;
      }
      if (x.data.ref) refs.set(x.data.ref, stableId(x.data.url));
      extras.push({
        id: stableId(x.data.url),
        publication: x.data.publication,
        headline: cleanText(x.data.headline, 300),
        url: x.data.url,
        summary: cleanText(x.data.summary, 600),
        publishedAt: new Date(x.data.publishedAt).toISOString(),
        feed: "research",
        rank: 50,
        syndicatedFrom: null,
      });
    }
    // Claims may cite extra sources by their ref; map refs to the stored article ids.
    const g = parsed.data;
    for (const list of [g.whatHappened, g.background, g.whyItMatters, g.whatNext, g.perspectives ?? []]) for (const c of list) c.sources = c.sources.map((id) => refs.get(id) ?? id);
    const story: PendingCluster = { ...p, articles: [...p.articles, ...extras] };
    const result = buildStory(story, g, now);
    if ("reason" in result) {
      run.report.rejected.push({ title, reason: result.reason });
      notes.push({ id: p.id, title, result: `rejected: ${result.reason}` });
      continue;
    }
    // Keep the added sources with the run so finalize links them to the event.
    run.todo = run.todo.map((t) => (t.id === p.id ? story : t));
    built.push(result);
    if (b.replaces.length) replaces.set(p.id, b.replaces);
    notes.push({ id: p.id, title: result.event.title, result: `published${skipped.length ? ` (ignored sources outside the approved list: ${skipped.join(", ")})` : ""}` });
  }
  run.report.deferred = run.todo.filter((t) => !handled.has(t.id)).length;
  try {
    const report = await finalizeIngestion(store, run, built, { now, log: console.info, replaces });
    await store.setMeta(runKey, null);
    if ((await store.getMeta<PreparedRun>(PENDING_RUN_KEY))?.createdAt === run.createdAt) await store.setMeta(PENDING_RUN_KEY, null);
    invalidateContent();
    const live = (await store.getLiveNews())?.events ?? [];
    // The map holds a limited number of stories: say so when a valid briefing scored too low to get on it.
    for (const b of built) {
      const note = notes.find((n) => n.id === b.clusterId);
      if (note && !live.some((e) => e.id === b.event.id)) note.result += " (but not on the map: it scored below the stories already live)";
    }
    return json({ ...report, stories: notes, possibleDuplicates: possibleDuplicates(built.map((b) => b.event), live) });
  } catch (e) {
    console.error("[publish] failed", e);
    return json({ error: "Publishing failed.", cause: describeError(e) }, 500);
  }
});

const STOP = new Set(["after", "with", "from", "into", "over", "says", "said", "amid", "that", "their", "this", "will", "more", "than", "have", "been", "were", "what", "when"]);
const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)));

/**
 * Live stories that look like the same event as a newly published one (shared country and most of
 * the title's key words) but share no article, so they were not replaced automatically. Reported
 * so the run can republish with "replaces" if they really are the same event.
 */
function possibleDuplicates(published: NewsEvent[], live: NewsEvent[]) {
  const out: { published: string; live: string; title: string }[] = [];
  for (const p of published) {
    const pw = words(p.title);
    for (const l of live) {
      if (l.id === p.id || !l.countries.some((c) => p.countries.includes(c))) continue;
      const lw = words(l.title);
      const shared = [...pw].filter((w) => lw.has(w)).length;
      if (shared >= 3 && shared / Math.min(pw.size, lw.size) >= 0.4) out.push({ published: p.id, live: l.id, title: l.title });
    }
  }
  return out;
}
