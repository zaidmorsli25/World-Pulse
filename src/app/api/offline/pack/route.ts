import { getContent } from "@/lib/server/content";
import { handler, json } from "@/lib/server/http";

/**
 * Offline pack: the current quizzes with their answer keys, so a signed-in player can take them
 * without a connection. Offline answers are replayed through the normal quiz routes when the
 * player reconnects, so the server still grades everything and pays the rewards.
 */
export const GET = handler({ auth: true, limit: 30 }, async () => {
  const c = await getContent();
  const quizzes = [...c.events, ...c.usEvents].map((e) => c.quizzes.get(e.quizId)).filter((q) => !!q);
  return json({ updatedAt: c.updatedAt, quizzes });
});
