/**
 * Story Mode engine ("The Advisor's Chair"). Pure functions like the rest of the engine.
 * Crises have no right answers: rewards come from finishing a crisis, exploring new choices on
 * replay, and recognising an earlier idea in a new setting (asking for the intel brief that
 * matches a concept you have already met). Progress is never gated behind a quiz.
 */
import { CHAPTER_BY_ID, CHAPTERS } from "@/data/story";
import { clearanceOf, CLEARANCE, CONCEPT_BY_ID } from "@/data/story/concepts";
import type { Chapter, StoryChoice } from "../story/types";
import type { PlayerState, StoryState } from "../types";
import { addCard, cardSlug, career } from "./career";

/** The desk a concept's review card files under, by the learning goal it serves. */
const GOAL_DESK: Record<number, string> = { 1: "diplomacy", 2: "economy", 3: "tradecraft", 4: "security", 5: "power", 6: "economy", 7: "diplomacy", 8: "diplomacy" };
import { entry, GameError, settle, type EngineResult } from "./engine";

export const STORY_REWARDS = {
  first: { coins: 120, xp: 100 },
  /** each choice explored for the first time on a replay */
  path: { coins: 10, xp: 15 },
  /** recognising an earlier concept (pattern spotted) */
  spot: { coins: 15, xp: 20 },
  /** reaching a new clearance level */
  clearance: { coins: 100, xp: 50 },
};

export interface StoryInput {
  chapterId: string;
  /** one choice id per round */
  choices: string[];
  intel: string | null;
  warmup: boolean;
  reflection: string | null;
}

export interface StoryOutcome {
  first: boolean;
  meters: Record<string, number>;
  concepts: { id: string; from: number; to: number }[];
  spotted: string[];
  newPaths: string[];
  coins: number;
  xp: number;
  clearanceUp: string | null;
}

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

export const emptyStory = (): StoryState => ({ chapters: {}, concepts: {}, spotted: [], tools: [], clearance: 0 });

/** Read-only view for the UI. */
export function storyOf(p: PlayerState): StoryState {
  const s = p.career?.story;
  return s ? { ...emptyStory(), ...s } : emptyStory();
}

export const conceptPoints = (s: StoryState) => Object.values(s.concepts).reduce((a, b) => a + b, 0);

export function chapterOpen(p: PlayerState, ch: Chapter): boolean {
  const s = storyOf(p);
  return ch.requires.every((r) => !!s.chapters[r]);
}

/** The next crisis to play: the first open, unplayed chapter in campaign order. */
export function nextChapter(p: PlayerState): Chapter | null {
  const s = storyOf(p);
  return CHAPTERS.find((c) => !s.chapters[c.id] && chapterOpen(p, c)) ?? null;
}

/** Choices a player can see in a round, given the intel brief they asked for. */
export function visibleChoices(ch: Chapter, roundIndex: number, intel: string | null): StoryChoice[] {
  return ch.rounds[roundIndex].choices.filter((c) => !c.needsIntel || c.needsIntel === intel);
}

/** Meter values after the given choices (each meter clamped to 0..100). */
export function meterResult(ch: Chapter, choices: string[]): Record<string, number> {
  const m: Record<string, number> = Object.fromEntries(ch.meters.map((x) => [x.id, x.start]));
  choices.forEach((id, i) => {
    const c = ch.rounds[i]?.choices.find((x) => x.id === id);
    for (const [k, v] of Object.entries(c?.effects ?? {})) if (k in m) m[k] = Math.max(0, Math.min(100, m[k] + v));
  });
  return m;
}

export function playChapter(p: PlayerState, input: StoryInput, now: Date): EngineResult & { outcome: StoryOutcome } {
  const ch = CHAPTER_BY_ID.get(input.chapterId);
  if (!ch) throw new GameError("unknown_chapter", "That crisis doesn't exist.", 404);
  if (!chapterOpen(p, ch)) throw new GameError("chapter_locked", "Finish the earlier crises first.");
  if (input.choices.length !== ch.rounds.length) throw new GameError("bad_choices", "Make one decision in each round.");
  if (input.intel !== null && !ch.intel.some((b) => b.id === input.intel)) throw new GameError("bad_intel", "Unknown intel brief.");
  const picked = input.choices.map((id, i) => {
    const c = visibleChoices(ch, i, input.intel).find((x) => x.id === id);
    if (!c) throw new GameError("bad_choice", "That option isn't available.");
    return c;
  });
  if (input.reflection !== null && !ch.reflection.options.includes(input.reflection)) throw new GameError("bad_reflection", "Unknown reflection answer.");

  const s = clone(p);
  const c = career(s, now);
  const st: StoryState = (c.story = { ...emptyStory(), ...(c.story ?? {}) });
  const ledger = [];
  const prev = st.chapters[ch.id];
  const first = !prev;
  const meters = meterResult(ch, input.choices);
  let coins = 0;
  let xp = 0;

  // ---- concepts: each crisis credits its concepts once; spotting a known concept credits once more
  const before = { ...st.concepts };
  const spotted: string[] = [];
  if (first) for (const k of ch.concepts) st.concepts[k.id] = (st.concepts[k.id] ?? 0) + 1;
  const brief = ch.intel.find((b) => b.id === input.intel);
  // Retrieval: only counts when the concept was met in a *different* crisis played earlier.
  const metElsewhere = (concept: string) => CHAPTERS.some((o) => o.id !== ch.id && !!p.career?.story?.chapters[o.id] && o.concepts.some((k) => k.id === concept));
  if (brief?.pattern && (before[brief.pattern] ?? 0) > 0 && metElsewhere(brief.pattern)) {
    const key = `${ch.id}:${brief.pattern}`;
    if (!st.spotted.includes(key)) {
      st.spotted.push(key);
      st.concepts[brief.pattern] = (st.concepts[brief.pattern] ?? 0) + 1;
      spotted.push(brief.pattern);
      coins += STORY_REWARDS.spot.coins;
      xp += STORY_REWARDS.spot.xp;
    }
  }
  const concepts = Object.keys(st.concepts)
    .filter((k) => (st.concepts[k] ?? 0) !== (before[k] ?? 0))
    .map((k) => ({ id: k, from: before[k] ?? 0, to: st.concepts[k] }));

  // ---- rewards: first clear, or new paths on replay
  const paths = new Set(prev?.paths ?? []);
  const newPaths = first ? [] : input.choices.filter((id) => !paths.has(id));
  if (first) {
    coins += STORY_REWARDS.first.coins;
    xp += STORY_REWARDS.first.xp;
  } else {
    coins += newPaths.length * STORY_REWARDS.path.coins;
    xp += newPaths.length * STORY_REWARDS.path.xp;
  }
  input.choices.forEach((id) => paths.add(id));
  for (const t of picked.flatMap((x) => x.tools)) if (!st.tools.includes(t)) st.tools.push(t);

  st.chapters[ch.id] = {
    at: prev?.at ?? now.toISOString(),
    runs: (prev?.runs ?? 0) + 1,
    last: input.choices,
    paths: [...paths],
    intel: [...new Set([...(prev?.intel ?? []), ...(input.intel ? [input.intel] : [])])],
    meters,
    warmup: (prev?.warmup ?? false) || input.warmup,
    ...(input.reflection ? { reflection: input.reflection } : prev?.reflection ? { reflection: prev.reflection } : {}),
  };

  // ---- the concepts a crisis introduces join the review cards, so they come back after the story ends
  if (first) {
    for (const k of ch.concepts.filter((x) => x.kind === "intro")) {
      const def = CONCEPT_BY_ID.get(k.id);
      if (def) addCard(c, `N:${cardSlug(def.name)}`, now, { t: def.name, m: def.short.slice(0, 220), d: GOAL_DESK[def.goal] ?? "tradecraft" });
    }
  }

  // ---- clearance (far goal)
  let clearanceUp: string | null = null;
  const cl = clearanceOf(conceptPoints(st));
  if (cl.index > st.clearance) {
    const levels = cl.index - st.clearance;
    coins += levels * STORY_REWARDS.clearance.coins;
    xp += levels * STORY_REWARDS.clearance.xp;
    st.clearance = cl.index;
    clearanceUp = CLEARANCE[cl.index].name;
  }

  if (coins || xp) {
    s.coins += coins;
    s.xp += xp;
    const note = first ? `Story Mode: ${ch.title}` : newPaths.length ? `Story Mode replay: ${ch.title}` : `Story Mode: pattern spotted in ${ch.title}`;
    ledger.push(entry(s.userId, "story", coins, xp, ch.id, note, now));
  }
  const r = settle(p, s, ledger, now);
  return { ...r, outcome: { first, meters, concepts, spotted, newPaths, coins, xp, clearanceUp } };
}
