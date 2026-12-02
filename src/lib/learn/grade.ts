// Instant, deterministic grading for written work. No AI is involved: each piece of writing is
// scored against a transparent rubric (structure, evidence, reasoning, balance and originality),
// and the player sees exactly where every point came from and how to earn the rest.
import type { Briefing, ClaimKind, NewsEvent } from "../types";
import type { Exercise } from "./types";

export interface RubricLine {
  id: string;
  label: string;
  points: number;
  max: number;
  tip: string;
}

export interface Grade {
  score: number; // 0..100
  letter: "S" | "A" | "B" | "C" | "D";
  lines: RubricLine[];
  flags: string[];
}

export const letterFor = (score: number): Grade["letter"] => (score >= 90 ? "S" : score >= 78 ? "A" : score >= 62 ? "B" : score >= 45 ? "C" : "D");

const WORD_RE = /[A-Za-zÀ-ÿ0-9'’-]+/g;
export const words = (t: string) => (t.match(WORD_RE) ?? []).map((w) => w.toLowerCase());
const norm = (t: string) => ` ${words(t).join(" ")} `;

/** Rejects keyboard mashing and copy-paste filler without needing a dictionary. */
export function looksLikeWriting(text: string): { ok: boolean; reason?: string } {
  const w = words(text);
  if (w.length < 5) return { ok: false, reason: "Too short to grade." };
  const vowels = w.filter((x) => /[aeiouyà-ÿ0-9]/.test(x)).length / w.length;
  const avg = w.reduce((n, x) => n + x.length, 0) / w.length;
  const unique = new Set(w).size / w.length;
  const counts = new Map<string, number>();
  for (const x of w) counts.set(x, (counts.get(x) ?? 0) + 1);
  const top = Math.max(...counts.values()) / w.length;
  const longJunk = w.filter((x) => x.length > 18 && !x.includes("-")).length / w.length;
  if (vowels < 0.8 || avg < 2.6 || avg > 9.5 || longJunk > 0.05) return { ok: false, reason: "This doesn't read like sentences. Write it out in plain words." };
  if (w.length >= 20 && unique < 0.38) return { ok: false, reason: "Too many repeated words. Say more, in different words." };
  if (w.length >= 20 && top > 0.18 && !["the", "a", "and", "of", "to"].includes([...counts.entries()].sort((a, b) => b[1] - a[1])[0][0])) return { ok: false, reason: "One word is doing all the work. Vary your writing." };
  return { ok: true };
}

/** Share of the text's 6-word runs that also appear in the source (0..1). */
export function copiedShare(text: string, source: string): number {
  const w = words(text);
  if (w.length < 6) return 0;
  const src = norm(source);
  let hit = 0;
  let total = 0;
  for (let i = 0; i + 6 <= w.length; i++) {
    total++;
    if (src.includes(` ${w.slice(i, i + 6).join(" ")} `)) hit++;
  }
  return total ? hit / total : 0;
}

const CAUSAL = ["because", "therefore", "as a result", "which means", "so that", "leads to", "led to", "driven by", "due to", "in turn", "consequently", "this means", "since", "thus", "hence", "results in", "caused", "causes", "in order to", "would mean", "will mean"];
const BALANCE = ["however", "but", "although", "on the other hand", "yet", "despite", "unless", "while", "even so", "counter", "risk", "uncertain", "unclear", "could also", "alternatively", "critics", "skeptic", "sceptic", "might not", "may not"];
const STEM = (t: string, stem: string) => new RegExp(`(^|[^a-z])${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(t);
const hasAny = (t: string, list: string[]) => list.some((p) => (p.includes(" ") ? norm(t).includes(` ${p} `) : STEM(t, p)));

function wordPoints(n: number, min: number, max: number, pts: number): number {
  if (n >= min && n <= max) return pts;
  if (n < min) return Math.round((pts * n) / min);
  return Math.max(Math.round(pts * 0.6), pts - Math.round((n - max) / 10));
}

const finish = (lines: RubricLine[], flags: string[]): Grade => {
  const score = Math.max(0, Math.min(100, Math.round(lines.reduce((n, l) => n + l.points, 0))));
  return { score, letter: letterFor(score), lines, flags };
};

// ---------------------------------------------------------------- Academy exercises

export function gradeExercise(ex: Exercise, text: string, lessonText: string): Grade {
  const flags: string[] = [];
  const sane = looksLikeWriting(text);
  const n = words(text).length;
  if (!sane.ok) return finish([{ id: "writing", label: "Readable writing", points: 0, max: 100, tip: sane.reason! }], [sane.reason!]);
  const lines: RubricLine[] = [];
  lines.push({ id: "length", label: `Length (${ex.minWords} to 220 words)`, points: wordPoints(n, ex.minWords, 220, 20), max: 20, tip: n < ex.minWords ? `Write at least ${ex.minWords} words; you wrote ${n}.` : "Good length." });
  const per = 50 / Math.max(1, ex.concepts.length);
  for (const c of ex.concepts) {
    const hit = c.stems.some((s) => STEM(text, s));
    lines.push({ id: `c-${c.label}`, label: `Uses the idea: ${c.label}`, points: hit ? per : 0, max: per, tip: hit ? "Used." : `Bring in "${c.label}" from the lesson.` });
  }
  const causal = hasAny(text, CAUSAL);
  lines.push({ id: "reasoning", label: "Explains cause and effect", points: causal ? 15 : 0, max: 15, tip: causal ? "You explain why, not just what." : 'Link cause to effect: "because...", "which means...".' });
  const bal = hasAny(text, BALANCE);
  lines.push({ id: "balance", label: "Weighs a limit or counterpoint", points: bal ? 15 : 0, max: 15, tip: bal ? "Balanced." : 'Add a limit or counterpoint: "however...", "unless...".' });
  const copied = copiedShare(text, lessonText);
  if (copied > 0.35) {
    flags.push("Large parts are copied from the lesson. Put it in your own words.");
    for (const l of lines) l.points = Math.round(l.points * 0.4);
  }
  return finish(lines, flags);
}

// ---------------------------------------------------------------- field reports on news stories

/** Estimative language: the US intelligence community's probability scale (ICD 203). */
export const CONFIDENCE = [
  { id: "almost-certain", label: "Almost certain", range: "95 to 99%" },
  { id: "very-likely", label: "Very likely", range: "80 to 95%" },
  { id: "likely", label: "Likely", range: "55 to 80%" },
  { id: "even", label: "Roughly even chance", range: "45 to 55%" },
  { id: "unlikely", label: "Unlikely", range: "20 to 45%" },
  { id: "very-unlikely", label: "Very unlikely", range: "5 to 20%" },
  { id: "remote", label: "Almost no chance", range: "1 to 5%" },
] as const;
export type ConfidenceId = (typeof CONFIDENCE)[number]["id"];

export interface FieldReportInput {
  /** bottom line up front: one sentence */
  bluf: string;
  /** claim refs like "w0" (what happened #1), "b2" (background #3), "m1", "n0" */
  evidence: string[];
  analysis: string;
  /** a judgment about what happens next, with confidence */
  outlook: string;
  confidence: ConfidenceId;
  /** what would change your mind */
  signpost: string;
  /** names from the briefing's `involved` list */
  gains: string[];
  loses: string[];
}

const SECTIONS: Record<string, keyof Pick<Briefing, "whatHappened" | "background" | "whyItMatters" | "whatNext">> = { w: "whatHappened", b: "background", m: "whyItMatters", n: "whatNext" };

export function claimByRef(b: Briefing, ref: string): { text: string; kind: ClaimKind } | null {
  const sec = SECTIONS[ref[0]];
  const i = Number(ref.slice(1));
  if (!sec || !Number.isInteger(i)) return null;
  return b[sec]?.[i] ?? null;
}

export function briefingText(e: NewsEvent): string {
  const b = e.briefing;
  return [e.title, ...b.whatHappened, ...b.background, ...b.whyItMatters, ...b.whatNext].map((c) => (typeof c === "string" ? c : c.text)).join(" ") + " " + (b.keyTerms ?? []).map((k) => `${k.term} ${k.meaning}`).join(" ");
}

/** Names a reader might use for each actor: full name plus its distinctive words (e.g. "Putin"). */
function actorAliases(e: NewsEvent): { name: string; aliases: string[] }[] {
  const stop = new Set(["the", "of", "and", "for", "united", "republic", "president", "prime", "minister", "government", "people", "state", "states", "national", "democratic", "kingdom", "new", "south", "north", "west", "east"]);
  return e.briefing.involved.map((a) => ({
    name: a.name,
    aliases: [a.name.toLowerCase(), ...words(a.name).filter((w) => w.length > 3 && !stop.has(w))],
  }));
}

export function gradeFieldReport(e: NewsEvent, r: FieldReportInput): Grade {
  const flags: string[] = [];
  const lines: RubricLine[] = [];
  const src = briefingText(e);
  const actors = actorAliases(e);
  const mentions = (t: string) => actors.filter((a) => a.aliases.some((x) => norm(t).includes(` ${x} `) || (x.includes(" ") && t.toLowerCase().includes(x)))).map((a) => a.name);

  // 1. Bottom line up front (15)
  const bw = words(r.bluf).length;
  const blufActors = mentions(r.bluf);
  const blufOk = looksLikeWriting(r.bluf).ok || bw >= 5;
  let blufPts = 0;
  if (blufOk) blufPts = (bw >= 8 && bw <= 35 ? 9 : bw >= 5 ? 5 : 2) + (blufActors.length ? 6 : 0);
  lines.push({ id: "bluf", label: "Bottom line up front", points: blufPts, max: 15, tip: bw < 8 ? "Make the bottom line a full sentence (8 to 35 words)." : bw > 35 ? "Tighten your bottom line to 1 sentence." : blufActors.length ? "Clear, and it names who is involved." : "Name the key actor in your bottom line." });

  // 2. Evidence (20): facts are strong evidence, allegations are weak, opinions and forecasts are not evidence
  const picked = [...new Set(r.evidence)].slice(0, 3).map((ref) => claimByRef(e.briefing, ref)).filter(Boolean) as { text: string; kind: ClaimKind }[];
  let ev = 0;
  const notes: string[] = [];
  for (const c of picked) {
    if (c.kind === "fact") ev += 20 / 3;
    else if (c.kind === "allegation" || c.kind === "disputed") {
      ev += 10 / 3;
      notes.push("an allegation or disputed claim is weaker evidence than a confirmed fact");
    } else notes.push(`${c.kind === "opinion" ? "an opinion" : "a prediction"} isn't evidence`);
  }
  lines.push({ id: "evidence", label: "Evidence you cite", points: Math.round(ev), max: 20, tip: picked.length < 3 ? `Pick 3 supporting statements (you picked ${picked.length}).` : notes.length ? `Careful: ${[...new Set(notes)].join("; ")}.` : "3 confirmed facts. Strong." });

  // 3. Analysis (35)
  const sane = looksLikeWriting(r.analysis);
  const aw = words(r.analysis).length;
  if (!sane.ok) {
    lines.push({ id: "analysis", label: "Analysis", points: 0, max: 35, tip: sane.reason! });
    flags.push(sane.reason!);
  } else {
    lines.push({ id: "a-length", label: "Analysis length (60 to 250 words)", points: wordPoints(aw, 60, 250, 8), max: 8, tip: aw < 60 ? `Develop your argument: ${aw} of 60 words.` : "Good length." });
    const am = mentions(r.analysis);
    lines.push({ id: "a-actors", label: "Discusses at least 2 actors", points: am.length >= 2 ? 7 : am.length ? 4 : 0, max: 7, tip: am.length >= 2 ? `You covered ${am.slice(0, 3).join(", ")}.` : "Explain what at least 2 of the actors want or will do." });
    const terms = (e.briefing.keyTerms ?? []).map((k) => k.term.toLowerCase());
    const usedTerm = terms.some((t) => r.analysis.toLowerCase().includes(t.toLowerCase()));
    lines.push({ id: "a-terms", label: "Uses a key term correctly", points: terms.length === 0 || usedTerm ? 5 : 0, max: 5, tip: usedTerm || !terms.length ? "Good use of the vocabulary." : `Use 1 of the key terms: ${terms.slice(0, 3).join(", ")}.` });
    const causal = hasAny(r.analysis, CAUSAL);
    lines.push({ id: "a-causal", label: "Explains cause and effect", points: causal ? 8 : 0, max: 8, tip: causal ? "You explain why it matters." : 'Connect cause to effect: "because...", "which means...".' });
    const bal = hasAny(r.analysis, BALANCE);
    lines.push({ id: "a-balance", label: "Considers another view or a risk", points: bal ? 7 : 0, max: 7, tip: bal ? "You weighed the other side." : 'Add a counterpoint or risk: "however...", "unless...".' });
  }

  // 4. Outlook + confidence + signpost (20)
  const ow = words(r.outlook).length;
  const outlookPts = looksLikeWriting(r.outlook).ok ? (ow >= 8 ? 8 : 4) : 0;
  const signPts = looksLikeWriting(r.signpost).ok && words(r.signpost).length >= 6 ? 7 : 0;
  const confPts = CONFIDENCE.some((c) => c.id === r.confidence) ? 5 : 0;
  lines.push({ id: "outlook", label: "Forecast with a confidence level", points: outlookPts + confPts, max: 13, tip: ow < 8 ? "State a specific forecast: what happens next, and by when." : "A clear, testable forecast." });
  lines.push({ id: "signpost", label: "What would change your mind", points: signPts, max: 7, tip: signPts ? "Good analysts name their signposts." : "Name a sign that would prove you wrong (6+ words)." });

  // 5. Stakes (10)
  const names = new Set(e.briefing.involved.map((a) => a.name));
  const gains = r.gains.filter((g) => names.has(g));
  const loses = r.loses.filter((g) => names.has(g) && !gains.includes(g));
  lines.push({ id: "stakes", label: "Who gains and who loses", points: (gains.length ? 5 : 0) + (loses.length ? 5 : 0), max: 10, tip: gains.length && loses.length ? "Stakes mapped." : "Pick at least 1 actor who gains and 1 who loses." });

  // Originality: copying the briefing is summarising, not analysing.
  const all = `${r.bluf} ${r.analysis} ${r.outlook}`;
  const copied = copiedShare(all, src);
  if (copied > 0.3) {
    flags.push("Much of this repeats the briefing word for word. Analysis means your own words and judgment.");
    for (const l of lines) if (l.id !== "evidence" && l.id !== "stakes") l.points = Math.round(l.points * 0.35);
  }
  return finish(lines, flags);
}

/** Rewards for a graded report: up to 120 coins and 90 XP. */
export const reportRewards = (score: number) => ({ coins: Math.round(score * 1.2), xp: Math.round(score * 0.9) });
/** Rewards for a passed Academy exercise. */
export const exerciseRewards = (score: number) => (score >= 50 ? { coins: Math.round(score * 0.5), xp: Math.round(score * 0.4) } : { coins: 0, xp: Math.round(score * 0.1) });
