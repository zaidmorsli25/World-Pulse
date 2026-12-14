import { after } from "next/server";
import { z } from "zod";
import { findLesson, nextLessonFor } from "@/data/academy";
import { CHALLENGES, CHALLENGES_BY_ID } from "@/data/challenges";
import { runCareer, type CareerAction } from "@/lib/game/careerActions";
import { findEvent, getContent } from "@/lib/server/content";
import { handler, json } from "@/lib/server/http";
import { requestClock, withPlayer } from "@/lib/server/players";
import { activeMetrics, bumpMetrics, lastWeekKey, pushCard, pushLeague, readDailyStats, readLeague, recordDaily } from "@/lib/server/social";
import { weekKey } from "@/lib/game/career";
import { leagueReward, standings } from "@/lib/game/daily";
import { dayKey } from "@/lib/game/engine";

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
  z.object({ action: z.literal("drill"), drillId: id, score: z.number().int().min(0).max(100), missed: z.array(z.string().max(60)).max(20).optional() }),
  z.object({ action: z.literal("chest"), chest: id }),
  z.object({ action: z.literal("mystery"), guess: z.string().length(3) }),
  z.object({ action: z.literal("story"), chapterId: id, choices: z.array(id).min(1).max(4), intel: id.nullable(), warmup: z.boolean(), reflection: z.string().max(120).nullable() }),
  z.object({ action: z.literal("news_bank"), quizId: z.string().min(1).max(200), depth: z.enum(["quick", "standard", "deep"]), practice: z.array(z.string().max(20)).max(12).optional(), confidence: z.record(z.string().max(2), conf).optional() }),
  z.object({ action: z.literal("mission"), minutes: z.number().int().min(1).max(60).optional() }),
  z.object({ action: z.literal("mission_map"), found: z.record(z.string().length(3), z.boolean()) }),
  z.object({ action: z.literal("mission_claim") }),
  z.object({ action: z.literal("mission_skip") }),
  z.object({ action: z.literal("daily") }),
  z.object({ action: z.literal("daily_answer"), index: z.number().int().min(0).max(10), choice: z.number().int().min(0).max(10) }),
  z.object({ action: z.literal("league") }),
  z.object({ action: z.literal("league_claim") }),
  z.object({ action: z.literal("challenge"), id, choice: z.number().int().min(0).max(10), confidence: conf.optional() }),
  z.object({ action: z.literal("prefs"), interests: z.array(z.string().max(30)).max(12).optional(), familiarity: z.number().int().min(0).max(3).optional(), minutes: z.number().int().min(1).max(60).optional(), onboarded: z.boolean().optional(), social: z.enum(["open", "off"]).optional() }),
]);

/** Actions that need the current news (the others skip the extra load). */
const NEEDS_NEWS = new Set(["report", "news_bank", "mission"]);
/** Actions after which the player's weekly XP is copied to the league board. */
const LEAGUE_PUSH = new Set(["news_bank", "mission_claim", "mission_map", "challenge", "lesson_complete", "drill", "story", "report", "exercise", "league", "league_claim"]);

export const POST = handler({ auth: true, body: Body, limit: 120 }, async ({ userId, body }) => {
  const a = body as CareerAction;
  const content = NEEDS_NEWS.has(a.action) ? await getContent() : null;
  const clock = await requestClock();
  const isLeague = a.action === "league" || a.action === "league_claim";
  const lastKey = lastWeekKey(clock);
  const lastStandings = isLeague ? standings(await readLeague(lastKey)) : [];
  const lastMine = lastStandings.find((x) => x.id === userId) ?? null;
  const ctx = {
    findLesson,
    findEvent: (eid: string) => (content && findEvent(content, eid)) ?? null,
    findQuiz: (qid: string) => content?.quizzes.get(qid) ?? null,
    findChallenge: (cid: string) => CHALLENGES_BY_ID.get(cid) ?? null,
    mission: content ? { events: content.events, challenges: CHALLENGES, nextLesson: nextLessonFor } : undefined,
    league: isLeague ? { lastWeek: lastMine ? { week: lastKey, place: lastMine.place, total: lastStandings.length } : null } : undefined,
  };
  const { state, events, result, before } = await withPlayer(userId!, (p, now) => runCareer(p, a, ctx, now));
  let data: Record<string, unknown> = result?.data ?? {};

  const finishedDaily = a.action === "daily_answer" && data.done === true;
  if (a.action === "daily" || finishedDaily) {
    const day = dayKey(clock);
    const mine = state.career?.dailies?.[day] ?? "";
    const right = mine.split("").filter((x) => x === "1").length;
    data = { ...data, stats: finishedDaily ? await recordDaily(day, right) : await readDailyStats(day) };
  }
  if (LEAGUE_PUSH.has(a.action) || finishedDaily) {
    const board = await pushLeague(state, clock);
    if (isLeague) {
      const st = standings(board);
      const me = st.find((x) => x.id === userId) ?? null;
      const unclaimed = lastMine && !((state.career?.leagueClaimed ?? "") >= lastKey);
      data = {
        ...data,
        week: weekKey(clock),
        // names and XP only: ids stay on the server, apart from marking the player's own row
        board: st.slice(0, 30).map((x) => ({ name: x.name, xp: x.xp, rank: x.rank, tier: x.tier, place: x.place, me: x.id === userId })),
        me: me ? { place: me.place, xp: me.xp } : null,
        total: st.length,
        last: unclaimed ? { week: lastKey, place: lastMine.place, total: lastStandings.length, reward: leagueReward(lastMine.place) } : null,
      };
    }
  }
  // usage counters are written after the response, so they never slow a player down
  const metric = a.action === "mission_claim" ? "mission_done" : a.action === "news_bank" ? `lesson_${a.depth}` : finishedDaily ? "daily5_done" : a.action === "prefs" && a.onboarded ? "onboarded" : a.action === "mission_map" ? "map_check" : a.action === "challenge" ? "challenge" : null;
  const metrics = [...(metric ? [metric] : []), ...activeMetrics(before, state, clock)];
  if (a.action === "mission" && before?.career?.mission?.day !== state.career?.mission?.day) metrics.push("mission_built");
  if (a.action === "review") {
    // delayed recall: a card in box 4 or higher was last seen at least 8 days ago
    metrics.push("review_total", ...(data.correct ? ["review_right"] : []));
    if (Number(data.fromBox) >= 4) metrics.push("recall8_total", ...(data.correct ? ["recall8_right"] : []));
  }
  if (metrics.length) after(() => bumpMetrics(metrics));
  // the card friends and group tables read: kept current after anything that changes it
  if (LEAGUE_PUSH.has(a.action) || finishedDaily || a.action === "prefs" || a.action === "review") after(() => pushCard(state, clock));
  return json({ player: state, events, data });
});
