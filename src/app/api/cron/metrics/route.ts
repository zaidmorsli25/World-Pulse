import { requireCronSecret } from "@/lib/server/cronAuth";
import { handler, json } from "@/lib/server/http";
import { readMetrics } from "@/lib/server/social";

/**
 * Anonymous daily usage counters (missions finished, lessons by depth, Daily 5 runs, new players
 * who finished onboarding), for judging whether changes help. No player ids are stored.
 * GET /api/cron/metrics?days=14 with the cron secret.
 */
export const GET = handler({ limit: 10 }, async ({ req }) => {
  requireCronSecret(req);
  const days = Math.min(60, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 14));
  return json({ days: await readMetrics(days) });
});
