/**
 * Friends, duels and private groups: the pure parts. A duel is 10 questions built from a seed, so
 * both players get exactly the same set and can play at different times. Shared records (the duel
 * itself, group membership, each player's public card) live in server storage; this file only
 * builds questions and applies rewards to one player's save.
 */
import { CHALLENGES } from "@/data/challenges";
import { seeded, shuffled } from "../learn/newsLesson";
import type { LedgerEntry, PlayerState } from "../types";
import { addDeskXp, career, logWeek, tally } from "./career";
import { BY_ID, CAPITAL_STATES, LEADERS, place, STATES, type DailyQuestion } from "./daily";
import { flagTwins } from "./flags";
import { dayKey, entry, GameError, settle, type EngineResult } from "./engine";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

export const DUEL_SIZE = 10;
export const DUEL_TOPICS = [
  { id: "mixed", name: "A bit of everything" },
  { id: "capitals", name: "Capitals" },
  { id: "flags", name: "Flags" },
  { id: "neighbours", name: "Neighbours" },
  { id: "leaders", name: "Leaders" },
  { id: "analyst", name: "Analyst thinking" },
] as const;
export type DuelTopic = (typeof DUEL_TOPICS)[number]["id"];
export const isDuelTopic = (t: string): t is DuelTopic => DUEL_TOPICS.some((x) => x.id === t);

export const MAX_FRIENDS = 30;
export const MAX_GROUPS = 5;
export const GROUP_MAX_MEMBERS = 60;
export const DUEL_PAID_PER_DAY = 5;
export const DUEL_REWARD = { xpPerRight: 2, xpFinish: 5, winCoins: 15, tieCoins: 8 };

type Rnd = () => number;
const pickOne = <T>(list: T[], rnd: Rnd) => list[Math.floor(rnd() * list.length)];

function capitalQ(rnd: Rnd, used: Set<string>): DailyQuestion | null {
  const c = pickOne(CAPITAL_STATES.filter((x) => !used.has(x.id)), rnd);
  if (!c) return null;
  used.add(c.id);
  const same = shuffled(STATES.filter((x) => x.id !== c.id && x.region === c.region && x.capital !== c.capital), rnd);
  return { kind: "capital", label: "Capitals", prompt: `What is the capital of ${c.name}?`, ...place(c.capital!, same.map((x) => x.capital!), rnd), why: `${c.capital} is the capital of ${c.name}.`, desk: "diplomacy", country: c.id };
}

function flagQ(rnd: Rnd, used: Set<string>): DailyQuestion | null {
  const c = pickOne(STATES.filter((x) => !used.has(x.id) && x.flag), rnd);
  if (!c) return null;
  used.add(c.id);
  const same = shuffled(STATES.filter((x) => x.id !== c.id && x.region === c.region && !flagTwins(x.id, c.id)), rnd);
  return { kind: "flag", label: "Flags", big: c.flag, prompt: "Which country flies this flag?", ...place(c.name, same.map((x) => x.name), rnd), why: `That is the flag of ${c.name}.`, desk: "diplomacy", country: c.id };
}

function borderQ(rnd: Rnd, used: Set<string>): DailyQuestion | null {
  const ids = new Set(STATES.map((s) => s.id));
  const b = pickOne(STATES.filter((x) => !used.has(x.id) && x.borders.filter((id) => ids.has(id)).length >= 2), rnd);
  if (!b) return null;
  used.add(b.id);
  const neighbour = BY_ID.get(pickOne(b.borders.filter((id) => ids.has(id)), rnd));
  if (!neighbour) return null;
  const not = shuffled(STATES.filter((x) => x.id !== b.id && !b.borders.includes(x.id) && x.region === b.region), rnd);
  return { kind: "border", label: "Neighbours", prompt: `Which of these countries shares a border with ${b.name}?`, ...place(neighbour.name, not.map((x) => x.name), rnd), why: `${neighbour.name} borders ${b.name}.`, desk: "diplomacy", country: b.id };
}

function leaderQ(rnd: Rnd, used: Set<string>): DailyQuestion | null {
  const l = pickOne(LEADERS.filter((x) => !used.has(x.id)), rnd);
  if (!l) return null;
  used.add(l.id);
  const others = shuffled(LEADERS.filter((x) => x.id !== l.id && x.country !== l.country), rnd);
  return { kind: "leader", label: "Leaders", prompt: `Who holds this office: ${l.position}?`, ...place(l.name, others.map((x) => x.name), rnd), why: `${l.name} is ${l.position}.`, desk: "power", country: l.country ?? undefined };
}

const MAKERS = { capitals: capitalQ, flags: flagQ, neighbours: borderQ, leaders: leaderQ } as const;
const MIX: (keyof typeof MAKERS | "analyst")[] = ["capitals", "flags", "neighbours", "leaders", "analyst", "capitals", "analyst", "flags", "leaders", "neighbours"];

/** The 10 questions of a duel. The same seed and topic always give the same questions. */
export function duelQuiz(seed: string, topic: DuelTopic): DailyQuestion[] {
  const rnd = seeded(`duel:${seed}`);
  const used = new Set<string>();
  const analyst = shuffled(CHALLENGES, rnd);
  const out: DailyQuestion[] = [];
  for (let i = 0, guard = 0; out.length < DUEL_SIZE && guard < 80; i++, guard++) {
    const kind = topic === "mixed" ? MIX[i % MIX.length] : topic;
    if (kind === "analyst") {
      const ch = analyst[out.length % analyst.length];
      if (used.has(ch.id)) continue;
      used.add(ch.id);
      out.push({ kind: "analyst", label: ch.concept, context: ch.scenario, prompt: ch.question, choices: ch.choices, answer: ch.answer, why: ch.why, desk: ch.desk });
    } else {
      const q = MAKERS[kind](rnd, used);
      if (q && q.choices.length === 4) out.push(q);
    }
  }
  return out;
}

const paidToday = (list: string[], day: string, kind: "f" | "w") => list.filter((x) => x.startsWith(`${day}|`) && x.endsWith(`:${kind}`)).length;
const wasPaid = (list: string[], id: string, kind: "f" | "w") => list.some((x) => x.endsWith(`|${id}:${kind}`));

/** XP for finishing a duel (the first few each day), and the accuracy it showed. */
export function finishDuel(p: PlayerState, duelId: string, topic: DuelTopic, result: string, now: Date): EngineResult & { xp: number } {
  const s = clone(p);
  const c = career(s, now);
  const paid = (c.duelPaid ??= []);
  if (wasPaid(paid, duelId, "f")) return { ...settle(p, s, [], now), xp: 0 };
  const day = dayKey(now);
  const right = result.split("").filter((x) => x === "1").length;
  const xp = paidToday(paid, day, "f") < DUEL_PAID_PER_DAY ? DUEL_REWARD.xpFinish + right * DUEL_REWARD.xpPerRight : 0;
  paid.push(`${day}|${duelId}:f`);
  c.duelPaid = paid.slice(-80);
  const qs = duelQuiz(duelId, topic);
  qs.forEach((q, i) => {
    if (result[i] === undefined) return;
    tally(c, q.desk, result[i] === "1");
  });
  const ledger: LedgerEntry[] = [];
  if (xp) {
    s.xp += xp;
    addDeskXp(s, "diplomacy" as never, xp, now);
    logWeek(s, now, { xp, right, answered: result.length });
    ledger.push(entry(s.userId, "duel", 0, xp, duelId, `Duel finished: ${right} of ${result.length}`, now));
  }
  return { ...settle(p, s, ledger, now), xp };
}

/** Coins for winning or tying a duel, once both players have finished. */
export function winDuel(p: PlayerState, duelId: string, outcome: "win" | "tie", rival: string, now: Date): EngineResult & { coins: number } {
  const s = clone(p);
  const c = career(s, now);
  const paid = (c.duelPaid ??= []);
  if (wasPaid(paid, duelId, "w")) throw new GameError("claimed", "That duel was already settled.");
  const day = dayKey(now);
  const coins = paidToday(paid, day, "w") < DUEL_PAID_PER_DAY ? (outcome === "win" ? DUEL_REWARD.winCoins : DUEL_REWARD.tieCoins) : 0;
  paid.push(`${day}|${duelId}:w`);
  c.duelPaid = paid.slice(-80);
  s.coins += coins;
  const ledger = coins ? [entry(s.userId, "duel", coins, 0, duelId, outcome === "win" ? `Duel won against ${rival}` : `Duel tied with ${rival}`, now)] : [];
  return { ...settle(p, s, ledger, now), coins };
}

export const duelSettled = (p: PlayerState, duelId: string) => wasPaid(p.career?.duelPaid ?? [], duelId, "w");

export function setFriends(p: PlayerState, friends: { id: string; n: string }[], now: Date): EngineResult {
  const s = clone(p);
  career(s, now).friends = friends.slice(0, MAX_FRIENDS);
  return settle(p, s, [], now);
}

export function setGroups(p: PlayerState, groups: { code: string; name: string }[], now: Date): EngineResult {
  const s = clone(p);
  career(s, now).groups = groups.slice(0, MAX_GROUPS);
  return settle(p, s, [], now);
}

/** Group names: letters, digits, spaces and a little punctuation, 3 to 40 characters. */
export function cleanGroupName(raw: string): string | null {
  const name = raw.replace(/\s+/g, " ").trim();
  return /^[\p{L}\p{N} .,'&()-]{3,40}$/u.test(name) ? name : null;
}
