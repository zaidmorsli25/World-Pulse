import type { Chapter } from "@/lib/story/types";
import { ACT1 } from "./act1";
import { ACT2 } from "./act2";
import { ACT3 } from "./act3";

export const CHAPTERS: Chapter[] = [...ACT1, ...ACT2, ...ACT3];
export const CHAPTER_BY_ID = new Map(CHAPTERS.map((c) => [c.id, c]));

export const ACTS: { n: 1 | 2 | 3; title: string; blurb: string }[] = [
  { n: 1, title: "Act I · First Calls", blurb: "One country, one decision, first-order effects." },
  { n: 2, title: "Act II · Ripples", blurb: "Two decisions per crisis, allies and voters, and a seat on the other side." },
  { n: 3, title: "Act III · The Long Game", blurb: "Rival powers, incomplete information and consequences years later." },
];
