import { z } from "zod";
import { isReplay, startQuiz } from "@/lib/game/engine";
import { getContent, toPublicQuiz } from "@/lib/server/content";
import { handler, HttpError, json } from "@/lib/server/http";
import { withPlayer } from "@/lib/server/players";
import { bumpMetric } from "@/lib/server/social";
import { after } from "next/server";

const Body = z.object({ quizId: z.string().max(200) });

export const POST = handler({ auth: true, body: Body }, async ({ userId, body }) => {
  const quiz = (await getContent()).quizzes.get(body.quizId);
  if (!quiz) throw new HttpError(404, "Quiz not found.", "not_found");
  const { state, result } = await withPlayer(userId!, (p, now) => startQuiz(p, quiz, now));
  if (!result?.resumed) after(() => bumpMetric("lesson_start"));
  return json({ quiz: toPublicQuiz(quiz), resumed: result?.resumed ?? null, player: state, replay: isReplay(state, quiz.id) });
});
