/**
 * Story Mode ("The Advisor's Chair") content types. Story Mode follows zaid's design pack
 * (Dec 2026): briefing -> decision -> consequences -> debrief -> new tools and harder crises.
 * Nothing here is secret: crises have no right answers, so the whole chapter ships to the browser.
 */

export type LonLat = [number, number];

/** The 8 learning goals from the design pack, numbered as in the pack. */
export type GoalId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** The 6 tools of statecraft (learning goal 4). */
export type ToolId = "diplomacy" | "sanctions" | "aid" | "alliances" | "military" | "information" | "economic";

export interface StoryPin {
  id: string;
  label: string;
  at: LonLat;
  kind: "you" | "capital" | "chokepoint" | "port" | "city" | "hq" | "rival" | "ally";
  /** label for fictional places, shown as "(fictional)" */
  fictional?: boolean;
  /** put the label on the left of the pin (to avoid a neighbour's label) */
  labelSide?: "left" | "below";
  /** label shown only while the pin is pulsing (keeps crowded maps readable) */
  quiet?: boolean;
}

export interface StoryRoute {
  id: string;
  label: string;
  kind: "ship" | "pipe" | "trade" | "link";
  points: LonLat[];
}

export interface StoryMapSpec {
  /** [[west, south], [east, north]] box to frame */
  frame: [LonLat, LonLat];
  /** real countries to tint (ISO3): player's country gold, others teal */
  you?: string;
  tint?: string[];
  pins: StoryPin[];
  routes: StoryRoute[];
  /** routes drawn before any decision */
  on: string[];
  /** routes shown as disrupted (red, dashed) at the start */
  cut?: string[];
  /** corner for the route legend (default top-left) */
  legend?: "tl" | "tr";
}

/** What a choice does to the map. */
export interface MapChange {
  on?: string[];
  off?: string[];
  cut?: string[];
  pulse?: string[];
  /** a short caption over the map, e.g. "Ships return to the canal" */
  caption: string;
}

export interface StoryMeter {
  id: string;
  label: string;
  icon: string;
  /** 0..100 at the start of the crisis */
  start: number;
  /** what the number means, for the tooltip */
  hint: string;
  /** true when a higher number is worse (e.g. bread prices) */
  higherIsWorse?: boolean;
}

export interface StoryChoice {
  id: string;
  label: string;
  upside: string;
  cost: string;
  tools: ToolId[];
  /** meter id -> change */
  effects: Record<string, number>;
  /** the news ticker line that quotes the decision back */
  headline: string;
  /** what happened next, 2 or 3 sentences */
  outcome: string;
  map: MapChange;
  /** shown only if the player asked for this intel brief */
  needsIntel?: string;
  /** Security Council tally, drawn as a chamber of 15 seats */
  vote?: { yes: number; no: number; abstain: number; veto: boolean; adopted: boolean };
}

export interface StoryRound {
  id: string;
  /** scene-setting before the decision; `byPrev` swaps in text that depends on the previous round's choice */
  setup: string;
  byPrev?: Record<string, string>;
  question: string;
  choices: StoryChoice[];
}

export interface Advisor {
  name: string;
  title: string;
  /** one-word temperament, shown as a tag */
  persona: string;
  face: string;
  says: string;
  /** choice id they recommend (first round) */
  backs: string;
}

export interface IntelBrief {
  id: string;
  title: string;
  body: string;
  /** concept the player shows they recognised by asking for this brief (retrieval, not a quiz) */
  pattern?: string;
}

export interface DataPoint {
  label: string;
  value: string;
  source: string;
  year: string;
  /** true for made-up numbers about fictional countries */
  fictional?: boolean;
}

export interface Warmup {
  prompt: string;
  /** pins to offer, by id; they are shown unlabelled */
  options: string[];
  answer: string;
  explain: string;
}

export interface RippleNode {
  id: string;
  label: string;
  /** 0..100 layout position */
  x: number;
  y: number;
}

export interface Ripple {
  nodes: RippleNode[];
  edges: [string, string][];
  /** final choice id -> nodes lit by that path */
  lit: Record<string, string[]>;
}

export interface Source {
  label: string;
  year: string;
  url?: string;
}

export interface RealCase {
  title: string;
  years: string;
  /** a short neutral summary */
  summary: string;
  sources: Source[];
}

export interface Debrief {
  /** concept named in this debrief (example first, name second) */
  concept: string;
  named: string;
  lenses: { realism: string; liberalism: string; constructivism: string };
  /** the same crisis seen from another capital */
  otherSide: { capital: string; view: string };
  ripple: Ripple;
  cases: RealCase[];
  /** where the game simplifies */
  caveat: string;
}

export interface Reflection {
  prompt: string;
  options: string[];
}

/** A line that echoes what the player chose in an earlier chapter (the world remembers). */
export interface Echo {
  chapter: string;
  byChoice: Record<string, string>;
}

export interface Chapter {
  id: string;
  act: 1 | 2 | 3;
  n: number;
  title: string;
  /** one-line hook on the chapter card */
  hook: string;
  role: string;
  /** "real" = real country, simulated decisions; "fictional" = invented country */
  setting: "real" | "fictional";
  settingNote: string;
  goals: GoalId[];
  region: string;
  minutes: string;
  requires: string[];
  /** chapter this one revisits from the other side */
  switchSideOf?: string;
  situation: string[];
  echo?: Echo;
  map: StoryMapSpec;
  warmup: Warmup;
  data: DataPoint[];
  meters: StoryMeter[];
  advisors: Advisor[];
  intel: IntelBrief[];
  rounds: StoryRound[];
  debrief: Debrief;
  reflection: Reflection;
  /** the open question the session ends on */
  teaser: string;
  /** concepts this chapter teaches ("intro") or brings back without naming them ("again") */
  concepts: { id: string; kind: "intro" | "again" }[];
}

export interface Concept {
  id: string;
  name: string;
  icon: string;
  goal: GoalId;
  short: string;
}
