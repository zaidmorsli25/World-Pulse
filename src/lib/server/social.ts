import "server-only";
// Shared, cross-player state for the Daily 5 and the weekly league. It lives in the small
// key/value table (app_meta), so no database migration is needed. Writes are read-modify-write
// without a lock: with two players finishing in the same instant one update can be lost, and it
// is simply written again the next time that player earns XP.
import { LEAGUE_MAX, standings, weekXp, type LeagueBoard } from "@/lib/game/daily";
import { weekKey } from "@/lib/game/career";
import { GameClock } from "@/lib/game/engine";
import { levelFromXp } from "@/lib/game/progression";
import type { PlayerState } from "@/lib/types";
import { getStore } from "./store";

const leagueKey = (week: string) => `league:${week}`;
const dailyKey = (day: string) => `daily:${day}`;

export const lastWeekKey = (now: GameClock) => weekKey(new GameClock(now.getTime() - 7 * 86400000, now.offsetMin));

export async function readLeague(week: string): Promise<LeagueBoard> {
  return (await getStore().getMeta<LeagueBoard>(leagueKey(week)).catch(() => null)) ?? {};
}

/** Puts the player's current weekly XP on this week's board. Returns the board after the update. */
export async function pushLeague(p: PlayerState, now: GameClock): Promise<LeagueBoard> {
  const week = weekKey(now);
  const board = await readLeague(week);
  const xp = weekXp(p, now);
  const mine = board[p.userId];
  const next = { n: p.username, xp, r: levelFromXp(p.xp).rankIndex };
  if (xp <= 0 || (mine && mine.xp === next.xp && mine.n === next.n && mine.r === next.r)) return board;
  board[p.userId] = next;
  const ids = Object.keys(board);
  if (ids.length > LEAGUE_MAX) {
    const keep = new Set(standings(board).slice(0, LEAGUE_MAX).map((s) => s.id));
    keep.add(p.userId);
    for (const id of ids) if (!keep.has(id)) delete board[id];
  }
  await getStore().setMeta(leagueKey(week), board).catch(() => {});
  return board;
}

/** How many players finished the Daily 5 with 0, 1, ... 5 right. */
export async function readDailyStats(day: string): Promise<number[]> {
  const v = await getStore().getMeta<{ n: number[] }>(dailyKey(day)).catch(() => null);
  return Array.from({ length: 6 }, (_, i) => Math.max(0, Math.round(v?.n?.[i] ?? 0)));
}

export async function recordDaily(day: string, right: number): Promise<number[]> {
  const n = await readDailyStats(day);
  n[Math.max(0, Math.min(5, right))] += 1;
  await getStore().setMeta(dailyKey(day), { n }).catch(() => {});
  return n;
}
