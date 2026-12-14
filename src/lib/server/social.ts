import "server-only";
// Shared, cross-player state for the Daily 5 and the weekly league. It lives in the small
// key/value table (app_meta), so no database migration is needed. Writes are read-modify-write
// without a lock: with two players finishing in the same instant one update can be lost, and it
// is simply written again the next time that player earns XP.
import { LEAGUE_MAX, standings, tierOf, weekXp, type LeagueBoard } from "@/lib/game/daily";
import { DUEL_SIZE, GROUP_MAX_MEMBERS, type DuelTopic } from "@/lib/game/social";
import { weekKey } from "@/lib/game/career";
import { dayKey, GameClock } from "@/lib/game/engine";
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
  const next = { n: p.username, xp, r: levelFromXp(p.xp).rankIndex, t: p.career?.leagueTier ?? 0 };
  if (xp <= 0 || (mine && mine.xp === next.xp && mine.n === next.n && mine.r === next.r && (mine.t ?? 0) === next.t)) return board;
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

/* ------------------------------------------------------------------ usage counters */

const metricsKey = (day: string) => `metrics:${day}`;

/** Adds 1 to each named counter for the day (UTC), in one write. Counts only: nothing about who did it. */
export async function bumpMetrics(names: string[]): Promise<void> {
  if (!names.length) return;
  const day = new Date().toISOString().slice(0, 10);
  const store = getStore();
  const cur = (await store.getMeta<Record<string, number>>(metricsKey(day)).catch(() => null)) ?? {};
  for (const name of names) cur[name] = (cur[name] ?? 0) + 1;
  await store.setMeta(metricsKey(day), cur).catch(() => {});
}
export const bumpMetric = (name: string) => bumpMetrics([name]);

/**
 * Counters for a player's first learning of the day: how many players were active, and how many of
 * them signed up exactly 1, 7 or 30 days ago (for day-1, day-7 and day-30 retention). Returns the
 * names to bump, or none when this was not the day's first learning.
 */
export function activeMetrics(before: PlayerState | null, after: PlayerState, now: GameClock): string[] {
  const day = dayKey(now);
  if (after.streak.lastActiveDay !== day || before?.streak.lastActiveDay === day) return [];
  const out = ["active"];
  if (!before?.streak.lastActiveDay) out.push("first_active");
  const age = Math.round((Date.parse(day) - Date.parse(after.createdAt.slice(0, 10))) / 86400000);
  if (age === 1) out.push("active_d1");
  if (age === 7) out.push("active_d7");
  if (age === 30) out.push("active_d30");
  return out;
}

/** The figures that answer the measurement questions, worked out from the raw daily counters. */
export function summarize(days: Record<string, Record<string, number>>) {
  const sum = (k: string) => Object.values(days).reduce((n, d) => n + (d[k] ?? 0), 0);
  const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
  const keys = Object.keys(days).sort();
  const back = (day: string, n: number) => new Date(Date.parse(day) - n * 86400000).toISOString().slice(0, 10);
  // retention: of the players who signed up N days before a day, how many learned on that day
  const retention = (n: number, key: string) => {
    let came = 0;
    let cohort = 0;
    for (const day of keys) {
      const signups = days[back(day, n)]?.signup;
      if (!signups) continue;
      cohort += signups;
      came += days[day][key] ?? 0;
    }
    return { percent: pct(came, cohort), returned: came, signedUp: cohort };
  };
  const started = sum("lesson_start");
  const finished = sum("lesson_quick") + sum("lesson_standard") + sum("lesson_deep");
  return {
    delayedRecall: { note: "Review answers on cards last seen 8 or more days earlier", percent: pct(sum("recall8_right"), sum("recall8_total")), answers: sum("recall8_total") },
    allReviews: { percent: pct(sum("review_right"), sum("review_total")), answers: sum("review_total") },
    firstLesson: { signups: sum("signup"), onboarded: sum("onboarded"), learnedOnce: sum("first_active"), percent: pct(sum("first_active"), sum("signup")) },
    retention: { day1: retention(1, "active_d1"), day7: retention(7, "active_d7"), day30: retention(30, "active_d30") },
    lessons: { started, finished, percentFinished: pct(finished, started), quick: sum("lesson_quick"), standard: sum("lesson_standard"), deep: sum("lesson_deep") },
    missions: { built: sum("mission_built"), finished: sum("mission_done"), percentFinished: pct(sum("mission_done"), sum("mission_built")) },
    activePlayerDays: sum("active"),
    sampleLesson: { started: sum("try_lesson_start"), finished: sum("try_lesson_done"), wentToSignup: sum("try_signup_click") },
    sources: { opened: sum("source_open") },
    social: { friendsAdded: sum("friend_added"), duelsCreated: sum("duel_created"), duelsFinished: sum("duel_finished"), groupsCreated: sum("group_created"), daily5: sum("daily5_done") },
  };
}

export async function readMetrics(days: number): Promise<Record<string, Record<string, number>>> {
  const store = getStore();
  const out: Record<string, Record<string, number>> = {};
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const v = await store.getMeta<Record<string, number>>(metricsKey(day)).catch(() => null);
    if (v) out[day] = v;
  }
  return out;
}

/* ------------------------------------------------------------------ friends, duels, groups */


/** What other players may see of a player: name, rank, streak, this week's XP and today's Daily 5 pattern. */
export interface PlayerCard {
  n: string;
  /** rank index */
  r: number;
  lv: number;
  /** streak in days */
  s: number;
  /** XP earned in week `wk` */
  wx: number;
  wk: string;
  /** league tier */
  t: number;
  /** Daily 5 pattern for day `dd` */
  d?: string;
  dd?: string;
  /** false when the player turned friend features off */
  open: boolean;
}

const cardKey = (id: string) => `card:${id}`;
const inboxKey = (id: string) => `inbox:${id}`;
const duelKey = (id: string) => `duel:${id}`;
const groupKey = (code: string) => `group:${code}`;

export function cardOf(p: PlayerState, now: GameClock): PlayerCard {
  const lv = levelFromXp(p.xp);
  const day = dayKey(now);
  return { n: p.username, r: lv.rankIndex, lv: lv.level, s: p.streak.count, wx: weekXp(p, now), wk: weekKey(now), t: tierOf(p), d: p.career?.dailies?.[day], dd: day, open: p.career?.prefs?.social !== "off" };
}

/** Keeps the player's public card current. Written only when something on it changed. */
export async function pushCard(p: PlayerState, now: GameClock): Promise<void> {
  const store = getStore();
  const next = cardOf(p, now);
  const cur = await store.getMeta<PlayerCard>(cardKey(p.userId)).catch(() => null);
  if (cur && JSON.stringify(cur) === JSON.stringify(next)) return;
  await store.setMeta(cardKey(p.userId), next).catch(() => {});
}

export const readCard = (id: string) => getStore().getMeta<PlayerCard>(cardKey(id)).catch(() => null);

export interface FriendRow {
  name: string;
  rank: number;
  level: number;
  streak: number;
  weekXp: number;
  tier: number;
  /** today's Daily 5 pattern, if they played today */
  daily: string | null;
  /** they turned friend features off, or have not played since friends arrived */
  hidden: boolean;
}

/** The public rows for a list of players, in the same order. Ids never leave the server. */
export async function friendRows(list: { id: string; n: string }[], now: GameClock): Promise<FriendRow[]> {
  const cards = await Promise.all(list.map((f) => readCard(f.id)));
  const wk = weekKey(now);
  const day = dayKey(now);
  return list.map((f, i) => {
    const c = cards[i];
    if (!c || !c.open) return { name: c?.n ?? f.n, rank: c?.open ? c.r : 0, level: 0, streak: 0, weekXp: 0, tier: 0, daily: null, hidden: true };
    return { name: c.n, rank: c.r, level: c.lv, streak: c.s, weekXp: c.wk === wk ? c.wx : 0, tier: c.t, daily: c.dd === day ? (c.d ?? null) : null, hidden: false };
  });
}

export interface DuelSide {
  id: string;
  n: string;
  /** "1"/"0" per answered question */
  res: string;
}
export interface Duel {
  id: string;
  topic: DuelTopic;
  at: string;
  a: DuelSide;
  b: DuelSide;
}

export const readDuel = (id: string) => getStore().getMeta<Duel>(duelKey(id)).catch(() => null);
export const saveDuel = (d: Duel) => getStore().setMeta(duelKey(d.id), d);

export async function readInbox(userId: string): Promise<string[]> {
  return (await getStore().getMeta<string[]>(inboxKey(userId)).catch(() => null)) ?? [];
}

export async function addToInbox(userId: string, duelId: string): Promise<void> {
  const cur = await readInbox(userId);
  await getStore().setMeta(inboxKey(userId), [duelId, ...cur.filter((x) => x !== duelId)].slice(0, 20));
}

export const newDuelId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export type DuelStatus = "your-turn" | "waiting" | "won" | "lost" | "tied";
export interface DuelRow {
  id: string;
  topic: DuelTopic;
  at: string;
  rival: string;
  /** the challenge came from the other player */
  incoming: boolean;
  mine: string;
  /** their score, shown only once this player has finished too */
  theirs: number | null;
  theirsDone: boolean;
  status: DuelStatus;
}

export function duelRow(d: Duel, userId: string): DuelRow {
  const me = d.a.id === userId ? d.a : d.b;
  const them = d.a.id === userId ? d.b : d.a;
  const done = me.res.length >= DUEL_SIZE;
  const theirsDone = them.res.length >= DUEL_SIZE;
  const score = (r: string) => r.split("").filter((x) => x === "1").length;
  const status: DuelStatus = !done ? "your-turn" : !theirsDone ? "waiting" : score(me.res) > score(them.res) ? "won" : score(me.res) < score(them.res) ? "lost" : "tied";
  return { id: d.id, topic: d.topic, at: d.at, rival: them.n, incoming: d.b.id === userId, mine: me.res, theirs: done && theirsDone ? score(them.res) : null, theirsDone, status };
}

export interface Group {
  code: string;
  name: string;
  owner: string;
  at: string;
  members: Record<string, string>;
}

const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const newGroupCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
export const readGroup = (code: string) => getStore().getMeta<Group>(groupKey(code)).catch(() => null);
export const saveGroup = (g: Group) => getStore().setMeta(groupKey(g.code), g);
export const groupFull = (g: Group) => Object.keys(g.members).length >= GROUP_MAX_MEMBERS;
