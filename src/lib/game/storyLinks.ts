/**
 * Links between the three ways of learning: a news lesson suggests a Story Mode crisis that uses
 * the same idea, and a crisis debrief points to the Academy lesson behind each concept it taught.
 */
import { CHAPTER_BY_ID } from "@/data/story";
import type { Chapter } from "@/lib/story/types";
import type { Category, PlayerState } from "../types";
import { chapterOpen, storyOf } from "./story";

/** Story Mode crises that put each kind of news story into practice, best match first. */
const CATEGORY_CHAPTERS: Record<Category, string[]> = {
  energy: ["gas", "canal", "supplier"],
  trade: ["canal", "supplier", "port"],
  economy: ["supplier", "chips", "grain"],
  sanctions: ["supplier", "chips", "grain"],
  technology: ["chips", "supplier"],
  conflict: ["strait", "grain", "canal"],
  security: ["strait", "port", "gas"],
  election: ["vote", "swing"],
  leadership: ["vote", "swing"],
  diplomacy: ["swing", "port", "grain"],
  organizations: ["swing", "grain", "vote"],
  humanitarian: ["grain", "canal"],
};

/** The Academy lesson that teaches each Story Mode concept in depth. */
export const CONCEPT_LESSON: Record<string, { id: string; title: string }> = {
  chokepoint: { id: "en-chokepoints", title: "Chokepoints of World Trade" },
  ripple: { id: "eco-supplychains", title: "Supply Chains and Economic Security" },
  leverage: { id: "eco-sanctions", title: "Sanctions: Economic Weapons" },
  diversify: { id: "en-gas", title: "Gas, LNG and Pipelines" },
  domestic: { id: "pow-systems", title: "Presidents, Parliaments and Coalitions" },
  veto: { id: "dip-un", title: "Inside the United Nations" },
  hedging: { id: "dip-regional", title: "The Regional Clubs" },
  lenses: { id: "tc-lenses", title: "3 Lenses on World Politics" },
  brokers: { id: "dip-summits", title: "Summits, Sherpas and the Language of Diplomacy" },
  audit: { id: "eco-trade", title: "Trade, Tariffs and the WTO" },
  deterrence: { id: "sec-deterrence", title: "Deterrence: Making Threats Work" },
  reputation: { id: "sec-alliances", title: "Alliances and Collective Defence" },
  infrastructure: { id: "tech-space-cables", title: "Satellites and Undersea Cables" },
};

/**
 * A crisis that applies what a story of this category teaches: the best match the player can open
 * and has not played yet, or failing that the best match they can replay.
 */
export function chapterFor(p: PlayerState, category: Category): { chapter: Chapter; played: boolean } | null {
  const story = storyOf(p);
  const list = (CATEGORY_CHAPTERS[category] ?? []).map((id) => CHAPTER_BY_ID.get(id)).filter((c): c is Chapter => !!c && chapterOpen(p, c));
  const fresh = list.find((c) => !story.chapters[c.id]);
  const pick = fresh ?? list[0];
  return pick ? { chapter: pick, played: !fresh } : null;
}
