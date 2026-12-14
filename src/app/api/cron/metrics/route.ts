import { requireCronSecret } from "@/lib/server/cronAuth";
import { handler, json } from "@/lib/server/http";
import { readMetrics, summarize } from "@/lib/server/social";

/**
 * Anonymous daily usage counters (missions finished, lessons by depth, Daily 5 runs, new players
 * who finished onboarding, delayed recall, retention), for judging whether changes help. No player
 * ids are stored. `summary` turns the raw counters into the headline figures.
 * GET /api/cron/metrics?days=14 with the cron secret.
 */
export const GET = handler({ limit: 10 }, async ({ req }) => {
  requireCronSecret(req);
  const days = Math.min(60, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 14));
  const raw = await readMetrics(days);
  return json({ summary: summarize(raw), days: raw });
});
