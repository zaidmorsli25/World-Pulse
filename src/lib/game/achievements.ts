import type { PlayerState } from "../types";
import { masteryOf } from "./desks";
import { LESSON_TOTAL } from "@/data/academy/count";
import countries from "@/data/generated/countries.json";

const REGION_BY_ID = new Map((countries as { id: string; region: string | null }[]).map((c) => [c.id, c.region]));
export const INHABITED_CONTINENTS = ["Africa", "Americas", "Asia", "Europe", "Oceania"];

export function continentsExplored(p: PlayerState): string[] {
  const set = new Set<string>();
  for (const id of p.countriesExplored) {
    const r = REGION_BY_ID.get(id);
    if (r && INHABITED_CONTINENTS.includes(r)) set.add(r);
  }
  return [...set];
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  coins: number;
  xp: number;
  target: number;
  progress: (p: PlayerState) => number;
}

const cat = (p: PlayerState, ...c: (keyof PlayerState["categoryQuizzes"])[]) => c.reduce((s, k) => s + (p.categoryQuizzes[k] ?? 0), 0);

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-briefing", name: "First Briefing", description: "Complete your first quiz.", icon: "📰", coins: 25, xp: 15, target: 1, progress: (p) => p.stats.quizzesCompleted },
  { id: "perfect-briefing", name: "Perfect Briefing", description: "Score 100% on a quiz.", icon: "💯", coins: 40, xp: 25, target: 1, progress: (p) => p.stats.perfectQuizzes },
  { id: "global-explorer", name: "Global Explorer", description: "Explore 25 different countries on the map.", icon: "🧭", coins: 80, xp: 50, target: 25, progress: (p) => p.countriesExplored.length },
  { id: "continental-explorer", name: "Continental Explorer", description: "Explore a country on all 5 inhabited continents.", icon: "🗺️", coins: 60, xp: 40, target: 5, progress: (p) => continentsExplored(p).length },
  { id: "election-expert", name: "Election Expert", description: "Complete 3 election briefings.", icon: "🗳️", coins: 60, xp: 40, target: 3, progress: (p) => cat(p, "election", "leadership") },
  { id: "economic-analyst", name: "Economic Analyst", description: "Complete 3 economy, trade or energy briefings.", icon: "📈", coins: 60, xp: 40, target: 3, progress: (p) => cat(p, "economy", "trade", "energy", "sanctions") },
  { id: "diplomatic-master", name: "Diplomatic Master", description: "Complete 3 diplomacy briefings.", icon: "🤝", coins: 60, xp: 40, target: 3, progress: (p) => cat(p, "diplomacy") },
  { id: "un-expert", name: "United Nations Expert", description: "Complete 2 briefings about international organizations.", icon: "🇺🇳", coins: 60, xp: 40, target: 2, progress: (p) => cat(p, "organizations") },
  { id: "peacekeeper", name: "Conflict Analyst", description: "Complete 3 conflict or security briefings.", icon: "🕊️", coins: 60, xp: 40, target: 3, progress: (p) => cat(p, "conflict", "security") },
  { id: "humanitarian", name: "Humanitarian Watch", description: "Complete 2 humanitarian briefings.", icon: "❤️‍🩹", coins: 60, xp: 40, target: 2, progress: (p) => cat(p, "humanitarian") },
  { id: "leader-spotter", name: "Leader Spotter", description: "Open 10 political figure profiles.", icon: "🧑‍💼", coins: 50, xp: 30, target: 10, progress: (p) => p.figuresViewed.length },
  { id: "streak-3", name: "Morning Habit", description: "Reach a 3-day streak.", icon: "🔥", coins: 40, xp: 25, target: 3, progress: (p) => p.streak.best },
  { id: "streak-7", name: "Week of Insight", description: "Reach a 7-day streak.", icon: "📅", coins: 100, xp: 60, target: 7, progress: (p) => p.streak.best },
  { id: "collector", name: "Collector", description: "Own 10 shop items.", icon: "🏆", coins: 80, xp: 40, target: 10, progress: (p) => p.inventory.length },
  { id: "world-affairs-scholar", name: "World Affairs Scholar", description: "Complete 10 different quizzes.", icon: "🎓", coins: 150, xp: 100, target: 10, progress: (p) => Object.keys(p.quizRecords).length },
  // ------------------------------------------------ analyst career
  { id: "first-lesson", name: "Back to School", description: "Finish your first Academy lesson.", icon: "📘", coins: 30, xp: 20, target: 1, progress: (p) => p.career?.stats.lessons ?? 0 },
  { id: "lesson-10", name: "Dedicated Student", description: "Finish 10 Academy lessons.", icon: "📚", coins: 100, xp: 70, target: 10, progress: (p) => p.career?.stats.lessons ?? 0 },
  { id: "lesson-all", name: "Valedictorian", description: "Finish every lesson in the Academy.", icon: "🎓", coins: 500, xp: 400, target: LESSON_TOTAL, progress: (p) => Object.values(p.career?.lessons ?? {}).filter((l) => l.at).length },
  { id: "first-cert", name: "Certified", description: "Earn your first course certificate.", icon: "📜", coins: 80, xp: 60, target: 1, progress: (p) => Object.keys(p.career?.certs ?? {}).length },
  { id: "cert-4", name: "Polymath", description: "Earn 4 course certificates.", icon: "🏛️", coins: 250, xp: 180, target: 4, progress: (p) => Object.keys(p.career?.certs ?? {}).length },
  { id: "first-essay", name: "Pen to Paper", description: "Pass a written exercise in the Academy.", icon: "✏️", coins: 40, xp: 30, target: 1, progress: (p) => p.career?.stats.exercises ?? 0 },
  { id: "first-report", name: "Field Reporter", description: "File your first field report.", icon: "📝", coins: 50, xp: 40, target: 1, progress: (p) => p.career?.stats.reports ?? 0 },
  { id: "report-10", name: "Station Chief", description: "File 10 field reports.", icon: "🗂️", coins: 200, xp: 150, target: 10, progress: (p) => p.career?.stats.reports ?? 0 },
  { id: "report-s", name: "Top Marks", description: "Earn an S grade on a field report.", icon: "🌟", coins: 120, xp: 90, target: 90, progress: (p) => p.career?.stats.bestReport ?? 0 },
  { id: "cards-25", name: "Sharp Memory", description: "Master 25 intel cards.", icon: "🃏", coins: 100, xp: 80, target: 25, progress: (p) => Object.values(p.career?.cards ?? {}).filter((c) => c.box >= 5).length },
  { id: "cards-100", name: "Walking Encyclopedia", description: "Master 100 intel cards.", icon: "🧠", coins: 300, xp: 220, target: 100, progress: (p) => Object.values(p.career?.cards ?? {}).filter((c) => c.box >= 5).length },
  { id: "drills-25", name: "Drill Sergeant", description: "Play 25 training drills.", icon: "🎮", coins: 80, xp: 60, target: 25, progress: (p) => p.career?.stats.drills ?? 0 },
  { id: "chest-gold", name: "Treasure Hunter", description: "Open your first dossier chest.", icon: "🎁", coins: 50, xp: 40, target: 1, progress: (p) => p.career?.stats.chests ?? 0 },
  { id: "mystery-1", name: "Detective", description: "Solve a Mystery Country.", icon: "🕵️", coins: 30, xp: 25, target: 1, progress: (p) => p.career?.stats.mysteries ?? 0 },
  { id: "mystery-10", name: "Cartographer", description: "Solve 10 Mystery Countries.", icon: "🗺️", coins: 150, xp: 120, target: 10, progress: (p) => p.career?.stats.mysteries ?? 0 },
  { id: "desk-5", name: "Specialist", description: "Reach level 5 on any desk.", icon: "🎖️", coins: 120, xp: 90, target: 5, progress: (p) => Math.max(0, ...Object.values(p.career?.deskXp ?? {}).map((x) => masteryOf(x).level)) },
  { id: "desk-10", name: "World Authority", description: "Reach level 10 on any desk.", icon: "👑", coins: 600, xp: 500, target: 10, progress: (p) => Math.max(0, ...Object.values(p.career?.deskXp ?? {}).map((x) => masteryOf(x).level)) },
  { id: "all-desks-3", name: "Renaissance Analyst", description: "Reach level 3 on all 8 desks.", icon: "🌐", coins: 300, xp: 250, target: 8, progress: (p) => Object.values(p.career?.deskXp ?? {}).filter((x) => masteryOf(x).level >= 3).length },
  // ------------------------------------------------ story mode
  { id: "story-1", name: "In the Chair", description: "Handle your first Story Mode crisis.", icon: "🪑", coins: 40, xp: 30, target: 1, progress: (p) => Object.keys(p.career?.story?.chapters ?? {}).length },
  { id: "story-sides", name: "Both Sides of the Table", description: "Play a crisis from the other side.", icon: "🔄", coins: 80, xp: 60, target: 1, progress: (p) => ["supplier", "swing"].filter((id) => p.career?.story?.chapters[id]).length },
  { id: "story-all", name: "Principal Adviser", description: "Finish all 9 Story Mode crises.", icon: "🏛️", coins: 300, xp: 250, target: 9, progress: (p) => Object.keys(p.career?.story?.chapters ?? {}).length },
  { id: "story-concepts", name: "Pattern Spotter", description: "Master 6 concepts on the Story Mode concept map.", icon: "🧩", coins: 150, xp: 120, target: 6, progress: (p) => Object.values(p.career?.story?.concepts ?? {}).filter((n) => n >= 3).length },
];

export const ACHIEVEMENTS_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));
