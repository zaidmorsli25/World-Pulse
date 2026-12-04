import { quizMaxCoins } from "@/lib/config";
import { getContent } from "@/lib/server/content";
import { handler, json } from "@/lib/server/http";
import { getPublicTrends } from "@/lib/server/trends";

export const GET = handler({ limit: 120 }, async () => {
  const [c, trends] = await Promise.all([getContent(), getPublicTrends()]);
  const maxCoins: Record<string, number> = {};
  for (const e of [...c.events, ...c.usEvents]) {
    const n = quizMaxCoins(c.quizzes.get(e.quizId)?.questions ?? []);
    if (n) maxCoins[e.id] = n;
  }
  return json({ mode: c.mode, updatedAt: c.updatedAt, events: c.events, usEvents: c.usEvents, maxCoins, trends });
});
