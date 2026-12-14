import { z } from "zod";
import { findLesson, nextLessonFor } from "@/data/academy";
import { CHALLENGES, CHALLENGES_BY_ID } from "@/data/challenges";
import { runCareer, type CareerAction } from "@/lib/game/careerActions";
import { findEvent, getContent } from "@/lib/server/content";
import { handler, json } from "@/lib/server/http";
import { withPlayer } from "@/lib/server/players";

const id = z.string().min(1).max(120);
const text = (max: number) => z.string().max(max);
const conf = z.enum(["sure", "think", "guess"]);
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("major"), desk: id }),
  z.object({ action: z.literal("lesson_start"), lessonId: id }),
  z.object({ action: z.literal("lesson_answer"), lessonId: id, index: z.number().int().min(0).max(30), choice: z.number().int().min(0).max(10) }),
  z.object({ action: z.literal("lesson_complete"), lessonId: id }),
  z.object({ action: z.literal("exercise"), lessonId: id, text: text(2500) }),
  z.object({
    action: z.literal("report"),
    eventId: id,
    report: z.object({
      bluf: text(400),
      evidence: z.array(z.string().max(8)).max(3),
      analysis: text(2500),
      outlook: text(400),
      confidence: z.string().max(30),
      signpost: text(300),
      gains: z.array(z.string().max(120)).max(6),
      loses: z.array(z.string().max(120)).max(6),
    }),
  }),
  z.object({ action: z.literal("review"), cardId: id, choiceId: id, confidence: conf.optional() }),
  z.object({ action: z.literal("drill"), drillId: id, score: z.number().int().min(0).max(100) }),
  z.object({ action: z.literal("chest"), chest: id }),
  z.object({ action: z.literal("mystery"), guess: z.string().length(3) }),
  z.object({ action: z.literal("story"), chapterId: id, choices: z.array(id).min(1).max(4), intel: id.nullable(), warmup: z.boolean(), reflection: z.string().max(120).nullable() }),
  z.object({ action: z.literal("news_bank"), quizId: z.string().min(1).max(200), depth: z.enum(["quick", "standard", "deep"]), practice: z.array(z.string().max(20)).max(12).optional(), confidence: z.record(z.string().max(2), conf).optional() }),
  z.object({ action: z.literal("mission"), minutes: z.number().int().min(1).max(60).optional() }),
  z.object({ action: z.literal("mission_map"), found: z.record(z.string().length(3), z.boolean()) }),
  z.object({ action: z.literal("mission_claim") }),
  z.object({ action: z.literal("mission_skip") }),
  z.object({ action: z.literal("challenge"), id, choice: z.number().int().min(0).max(10), confidence: conf.optional() }),
  z.object({ action: z.literal("prefs"), interests: z.array(z.string().max(30)).max(12).optional(), familiarity: z.number().int().min(0).max(3).optional(), minutes: z.number().int().min(1).max(60).optional(), onboarded: z.boolean().optional() }),
]);

/** Actions that need the current news (the others skip the extra load). */
const NEEDS_NEWS = new Set(["report", "news_bank", "mission"]);

export const POST = handler({ auth: true, body: Body, limit: 120 }, async ({ userId, body }) => {
  const a = body as CareerAction;
  const content = NEEDS_NEWS.has(a.action) ? await getContent() : null;
  const ctx = {
    findLesson,
    findEvent: (eid: string) => (content && findEvent(content, eid)) ?? null,
    findQuiz: (qid: string) => content?.quizzes.get(qid) ?? null,
    findChallenge: (cid: string) => CHALLENGES_BY_ID.get(cid) ?? null,
    mission: content ? { events: content.events, challenges: CHALLENGES, nextLesson: nextLessonFor } : undefined,
  };
  const { state, events, result } = await withPlayer(userId!, (p, now) => runCareer(p, a, ctx, now));
  return json({ player: state, events, data: result?.data ?? {} });
});
