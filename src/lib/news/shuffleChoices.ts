import type { QuizQuestion } from "@/lib/types";

/**
 * Quiz writers (people and the hourly news run alike) tend to put the right answer second: 30 of
 * the 44 demo questions had answer B. Players notice and stop reading. This reorders a question's
 * choices deterministically from its id, keeping countryIds / figureIds and answerIndex aligned.
 *
 * Left alone: true/false questions, choices that refer to each other ("All of the above", "Both"),
 * and all-number choices, which read best in their natural order.
 */
const POSITIONAL = /\b(all|none|both|neither) of (the )?(above|these|them)\b|^(both|neither|all|none)\b/i;
const NUMERIC = /^[\s$€£~<>≈]*-?\d[\d.,]*\s*(%|percent|[a-z]{0,10})?$/i;

export function shouldShuffle(q: Pick<QuizQuestion, "type" | "choices">): boolean {
  if (q.type === "true_false" || q.choices.length < 3) return false;
  if (q.choices.some((c) => POSITIONAL.test(c.trim()))) return false;
  if (q.choices.every((c) => NUMERIC.test(c.trim()))) return false;
  return true;
}

function seeded(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function shuffleChoices<Q extends Pick<QuizQuestion, "type" | "choices" | "answerIndex" | "countryIds" | "figureIds">>(q: Q, key: string): Q {
  if (!shouldShuffle(q)) return q;
  const rnd = seeded(key);
  const order = q.choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const pick = <T,>(xs: T[] | undefined) => (xs && xs.length === order.length ? order.map((i) => xs[i]) : xs);
  return { ...q, choices: pick(q.choices)!, countryIds: pick(q.countryIds), figureIds: pick(q.figureIds), answerIndex: order.indexOf(q.answerIndex) };
}
