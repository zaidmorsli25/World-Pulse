// Analyst desks: the specialisations a player builds mastery in. Every learning activity feeds a
// desk (news quizzes by category, Academy lessons by course, field reports by the story's
// category), and each desk has 10 mastery levels with exclusive rewards at levels 3, 6 and 10.
import type { Category } from "../types";

export const DESK_IDS = ["security", "diplomacy", "economy", "energy", "tech", "power", "humanitarian", "tradecraft"] as const;
export type DeskId = (typeof DESK_IDS)[number];

export interface DeskDef {
  id: DeskId;
  name: string;
  short: string;
  /** title the player carries when this desk is their specialisation */
  title: string;
  blurb: string;
  categories: Category[];
  color: string;
  glow: string;
  icon: string;
}

export const DESKS: DeskDef[] = [
  { id: "security", name: "Security & Conflict", short: "Security", title: "Security Analyst", blurb: "Wars, deterrence, alliances and the balance of military power.", categories: ["conflict", "security"], color: "#e5484d", glow: "#ff8a8d", icon: "⚔️" },
  { id: "diplomacy", name: "Diplomacy & Institutions", short: "Diplomacy", title: "Diplomatic Analyst", blurb: "Negotiations, treaties, the UN system and international law.", categories: ["diplomacy", "organizations"], color: "#3e8ed0", glow: "#86c3ff", icon: "🤝" },
  { id: "economy", name: "Global Economy", short: "Economy", title: "Economic Analyst", blurb: "Trade, money, sanctions and how economic power is used.", categories: ["economy", "trade", "sanctions"], color: "#e0a526", glow: "#ffd76a", icon: "📈" },
  { id: "energy", name: "Energy & Resources", short: "Energy", title: "Energy Analyst", blurb: "Oil, gas, chokepoints, critical minerals, water and food.", categories: ["energy"], color: "#a0662f", glow: "#e4a86b", icon: "🛢️" },
  { id: "tech", name: "Technology & Cyber", short: "Tech", title: "Technology Analyst", blurb: "Chips, AI, cyber conflict, space and undersea cables.", categories: ["technology"], color: "#7c5cd6", glow: "#b9a3ff", icon: "🛰️" },
  { id: "power", name: "Power & Elections", short: "Power", title: "Political Analyst", blurb: "Elections, governments, regimes and who really holds power.", categories: ["election", "leadership"], color: "#d6409f", glow: "#ff92cf", icon: "🗳️" },
  { id: "humanitarian", name: "Humanitarian Affairs", short: "Humanitarian", title: "Humanitarian Analyst", blurb: "Refugees, famine, aid and the laws of war.", categories: ["humanitarian"], color: "#12a594", glow: "#6ee7d6", icon: "🕊️" },
  { id: "tradecraft", name: "Analytic Tradecraft", short: "Tradecraft", title: "Senior Analyst", blurb: "Sources, evidence, probability and clear writing. The analyst's craft.", categories: [], color: "#5b6b82", glow: "#b7c6dc", icon: "🧭" },
];

export const DESKS_BY_ID = new Map(DESKS.map((d) => [d.id, d]));

export function deskOf(category: Category): DeskId {
  return DESKS.find((d) => d.categories.includes(category))?.id ?? "tradecraft";
}

/** Cumulative desk XP needed for each mastery level (index 0 = level 1). */
export const MASTERY_XP = [0, 60, 150, 280, 450, 680, 980, 1360, 1840, 2450] as const;
export const MASTERY_NAMES = ["Novice", "Apprentice", "Associate", "Analyst", "Senior Analyst", "Specialist", "Expert", "Principal", "Authority", "Master"] as const;
export const MAX_MASTERY = MASTERY_XP.length;

export interface MasteryInfo {
  level: number;
  name: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
  into: number;
  span: number;
  progress: number;
  xp: number;
}

export function masteryOf(xp: number): MasteryInfo {
  let level = 1;
  for (let i = 0; i < MASTERY_XP.length; i++) if (xp >= MASTERY_XP[i]) level = i + 1;
  const base = MASTERY_XP[level - 1];
  const next = MASTERY_XP[level] ?? base;
  const span = next - base;
  return {
    level,
    name: MASTERY_NAMES[level - 1],
    tier: level >= 10 ? "platinum" : level >= 7 ? "gold" : level >= 4 ? "silver" : "bronze",
    into: xp - base,
    span,
    progress: span ? Math.min(1, (xp - base) / span) : 1,
    xp,
  };
}

export const TIER_STYLE: Record<MasteryInfo["tier"], { from: string; to: string; text: string; label: string }> = {
  bronze: { from: "#d79a6a", to: "#8a5433", text: "#fff4ea", label: "Bronze" },
  silver: { from: "#e8edf2", to: "#8d9aab", text: "#1d2633", label: "Silver" },
  gold: { from: "#ffe08a", to: "#c98d12", text: "#3b2600", label: "Gold" },
  platinum: { from: "#e9fbff", to: "#7fc8de", text: "#0c2e3a", label: "Platinum" },
};

/** Desk XP bonus for the player's chosen specialisation. */
export const MAJOR_BONUS = 0.25;
/** Days before a player may switch specialisation again. */
export const MAJOR_COOLDOWN_DAYS = 7;
/** Mastery levels that unlock exclusive desk rewards. */
export const REWARD_LEVELS = [3, 6, 10] as const;
