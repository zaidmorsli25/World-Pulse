import { quizMaxCoins } from "@/lib/config";
import { lessonMaxCoins } from "@/lib/game/engine";
import { getContent } from "@/lib/server/content";
import { handler, json } from "@/lib/server/http";
import { getPublicTrends } from "@/lib/server/trends";

export const GET = handler({ limit: 120 }, async () => {
  const [c, trends] = await Promise.all([getContent(), getPublicTrends()]);
  const maxCoins: Record<string, number> = {};
  // per story: how many questions its quiz has and what a Quick or Standard lesson can pay
  const depths: Record<string, { n: number; quick: number; standard: number }> = {};
  for (const e of [...c.events, ...c.usEvents]) {
    const quiz = c.quizzes.get(e.quizId);
    const n = quizMaxCoins(quiz?.questions ?? []);
    if (n) maxCoins[e.id] = n;
    if (quiz?.questions.length) depths[e.id] = { n: quiz.questions.length, quick: lessonMaxCoins(quiz, "quick"), standard: lessonMaxCoins(quiz, "standard") };
  }
  return json({ mode: c.mode, updatedAt: c.updatedAt, events: c.events, usEvents: c.usEvents, maxCoins, depths, trends });
});
