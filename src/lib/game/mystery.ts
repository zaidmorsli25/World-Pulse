/**
 * Mystery Country: a daily geography puzzle. Everyone gets the same country each day. Each
 * wrong guess reveals another clue and shows how far (and in which direction) the guess was
 * from the answer, so every miss teaches a little geography.
 */
import { neighboursOf } from "./neighbours";
import countries from "@/data/generated/countries.json";
import type { PlayerState } from "../types";
import { addDeskXp, career } from "./career";
import { dayKey, entry, GameError, settle, type EngineResult } from "./engine";

interface C {
  id: string;
  name: string;
  flag: string;
  capital: string | null;
  region: string | null;
  subregion: string | null;
  areaKm2: number | null;
  languages: string[];
  currencies: string[];
  latlng: number[] | null;
  borders: string[];
  unMember: boolean;
  independent: boolean;
}

const ALL = countries as unknown as C[];
const BY_ID = new Map(ALL.map((c) => [c.id, c]));

/** Countries big and well-known enough to be fair puzzles. */
const POOL = ALL.filter((c) => c.unMember && c.independent && c.capital && c.latlng && (c.areaKm2 ?? 0) >= 10000 && c.languages.length && c.currencies.length);

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** A fixed shuffle, walked one country per day, so a country doesn't repeat for months. */
const ORDER = POOL.map((c) => ({ c, k: hash(`wp-mystery:${c.id}`) }))
  .sort((a, b) => a.k - b.k)
  .map((x) => x.c);

export const MYSTERY_MAX_GUESSES = 6;
export const MYSTERY_REWARDS = [
  { coins: 40, xp: 40 },
  { coins: 32, xp: 34 },
  { coins: 26, xp: 28 },
  { coins: 20, xp: 22 },
  { coins: 15, xp: 16 },
  { coins: 10, xp: 12 },
];
export const MYSTERY_CONSOLATION_XP = 5;

export function mysteryTarget(day: string) {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);
  return ORDER[((n % ORDER.length) + ORDER.length) % ORDER.length];
}

export const mysteryCountry = (id: string) => BY_ID.get(id) ?? null;
export const MYSTERY_CHOICES = ALL.filter((c) => c.unMember || c.independent).map((c) => ({ id: c.id, name: c.name, flag: c.flag }));

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in km and the compass bearing from a guess to the target. */
export function distanceAndBearing(from: string, to: string): { km: number; bearing: number; arrow: string } | null {
  const a = BY_ID.get(from)?.latlng;
  const b = BY_ID.get(to)?.latlng;
  if (!a || !b) return null;
  const [la1, lo1, la2, lo2] = [rad(a[0]), rad(a[1]), rad(b[0]), rad(b[1])];
  const h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2;
  const km = Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
  const y = Math.sin(lo2 - lo1) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(lo2 - lo1);
  const bearing = (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
  const arrows = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"];
  return { km, bearing, arrow: km === 0 ? "🎯" : arrows[Math.round(bearing / 45) % 8] };
}

/** Shares of countries smaller than this one, for an intuitive size clue. */
function sizeRank(area: number) {
  const areas = POOL.map((c) => c.areaKm2 ?? 0);
  return Math.round((areas.filter((x) => x < area).length / areas.length) * 100);
}

/** The clues, in reveal order. `n` clues are shown after n-1 wrong guesses. */
export function mysteryClues(day: string): { icon: string; label: string; text: string }[] {
  const t = mysteryTarget(day);
  const area = t.areaKm2 ?? 0;
  const neighbours = neighboursOf(t, BY_ID).map((c) => c.name);
  return [
    { icon: "🌍", label: "Region", text: t.subregion && t.subregion !== t.region ? `${t.subregion} (${t.region})` : (t.region ?? "Unknown") },
    { icon: "📐", label: "Size", text: `About ${area.toLocaleString("en-US")} km², larger than ${sizeRank(area)}% of countries in the puzzle. ${neighbours.length ? `It borders ${neighbours.length} ${neighbours.length === 1 ? "country" : "countries"}.` : "It has no land borders."}` },
    { icon: "🗣️", label: "Languages", text: t.languages.slice(0, 4).join(", ") },
    { icon: "💱", label: "Currency", text: t.currencies.slice(0, 2).join(", ") },
    { icon: "🧭", label: "Neighbours", text: neighbours.length ? neighbours.slice(0, 8).join(", ") : "None: it is an island nation or has no land borders." },
    { icon: "🏛️", label: "Capital and flag", text: `The capital starts with “${(t.capital ?? "?")[0]}”. Flag: ${t.flag}` },
  ];
}

export interface MysteryState {
  guesses: string[];
  done: boolean;
  solved: boolean;
}

export function mysteryOf(p: PlayerState, now = new Date()): MysteryState {
  const m = p.career?.today.day === dayKey(now) ? p.career.today.mystery : undefined;
  return m ?? { guesses: [], done: false, solved: false };
}

export function guessMystery(p: PlayerState, guess: string, now: Date): EngineResult & { correct: boolean; done: boolean; coins: number; xp: number; target: string | null } {
  if (!BY_ID.has(guess)) throw new GameError("unknown_country", "Pick a country from the list.");
  const s = JSON.parse(JSON.stringify(p)) as PlayerState;
  const c = career(s, now);
  const m: MysteryState = c.today.mystery ?? { guesses: [], done: false, solved: false };
  if (m.done) throw new GameError("mystery_done", "You've finished today's Mystery Country. A new one arrives in a few hours.");
  if (m.guesses.includes(guess)) throw new GameError("mystery_repeat", "You already guessed that country.");
  const target = mysteryTarget(c.today.day);
  m.guesses.push(guess);
  const correct = guess === target.id;
  let coins = 0;
  let xp = 0;
  if (correct || m.guesses.length >= MYSTERY_MAX_GUESSES) {
    m.done = true;
    m.solved = correct;
    if (correct) ({ coins, xp } = MYSTERY_REWARDS[m.guesses.length - 1]);
    else xp = MYSTERY_CONSOLATION_XP;
    c.stats.mysteries = (c.stats.mysteries ?? 0) + (correct ? 1 : 0);
  }
  c.today.mystery = m;
  if (coins || xp) {
    s.coins += coins;
    s.xp += xp;
    addDeskXp(s, "diplomacy", xp, now);
  }
  const ledger = coins || xp ? [entry(s.userId, "drill", coins, xp, `mystery:${c.today.day}`, correct ? `Mystery Country solved in ${m.guesses.length}` : "Mystery Country", now)] : [];
  return { ...settle(p, s, ledger, now), correct, done: m.done, coins, xp, target: m.done ? target.id : null };
}
