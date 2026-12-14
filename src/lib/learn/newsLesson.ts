/**
 * News lessons: turns a briefing into a short run of cards, each ending in something to do.
 *
 * Everything here is derived from the briefing the newsroom already wrote (its labelled claims,
 * key terms, timeline and the countries involved), so no extra writing is needed per story and
 * nothing is invented: an exercise can only ask about what the briefing itself says. The functions
 * are pure and seeded by the event id, so the browser and the server build the same lesson.
 */
import countries from "@/data/generated/countries.json";
import { FIGURES, FIGURES_BY_ID } from "@/data/figures";
import type { Claim, ClaimKind, LessonDepth, NewsEvent } from "../types";

interface CountryRow {
  id: string;
  name: string;
  region: string | null;
  subregion: string | null;
  borders: string[];
  independent?: boolean;
  unMember?: boolean;
}
const ROWS = countries as CountryRow[];
const BY_ID = new Map(ROWS.map((c) => [c.id, c]));

export function seeded(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function shuffled<T>(xs: readonly T[], rnd: () => number): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Splits a long headline into a short headline and a subtitle, e.g. "Canada and India conclude a
 * free trade deal, resetting ties after years of tension" becomes "Canada and India conclude a
 * free trade deal" + "Resetting ties after years of tension". Short headlines are left whole.
 */
export function splitHeadline(title: string): { head: string; sub: string | null } {
  const t = title.trim();
  if (t.length <= 58) return { head: t, sub: null };
  const cut = (i: number, skip: number) => {
    const head = t.slice(0, i).trim();
    const rest = t.slice(i + skip).trim();
    if (head.length < 22 || rest.length < 12) return null;
    return { head, sub: rest.charAt(0).toUpperCase() + rest.slice(1) };
  };
  for (const sep of [": ", "; ", " — ", " – "]) {
    const i = t.indexOf(sep);
    if (i > 0) {
      const r = cut(i, sep.length);
      if (r) return r;
    }
  }
  // a comma that is not inside a number ("1,200") or a short list
  for (let i = t.indexOf(", "); i > 0; i = t.indexOf(", ", i + 1)) {
    if (/\d$/.test(t.slice(0, i)) && /^\d/.test(t.slice(i + 2))) continue;
    const r = cut(i, 2);
    if (r && !/^(and|or)\b/i.test(r.sub)) return r;
  }
  for (const word of [" after ", " as ", " amid ", " while ", " despite ", " following "]) {
    const i = t.indexOf(word, 24);
    if (i > 0) {
      const r = cut(i, 1);
      if (r) return r;
    }
  }
  return { head: t, sub: null };
}

// ---------------------------------------------------------------- exercises

export const LABEL_CHOICES: { kind: ClaimKind; label: string; hint: string }[] = [
  { kind: "fact", label: "Confirmed fact", hint: "The reporting establishes it" },
  { kind: "allegation", label: "Unconfirmed claim", hint: "One side says so; not independently confirmed" },
  { kind: "opinion", label: "Analysis or opinion", hint: "Someone's interpretation" },
  { kind: "prediction", label: "Forecast", hint: "What may happen; uncertain" },
];

export type Exercise =
  | { id: string; kind: "locate"; prompt: string; countryIds: string[]; names: string[]; answer: number; why: string }
  | { id: string; kind: "term"; prompt: string; term: string; choices: string[]; answer: number; why: string }
  | { id: string; kind: "gap"; prompt: string; before: string; after: string; choices: string[]; answer: number; why: string }
  | { id: string; kind: "label"; prompt: string; text: string; answer: ClaimKind; why: string }
  | { id: string; kind: "order"; prompt: string; items: { when: string; text: string }[]; /** items[i] belongs at position order[i] */ order: number[]; why: string }
  | { id: string; kind: "who"; prompt: string; figureId: string; choices: string[]; answer: number; why: string }
  | { id: string; kind: "match"; prompt: string; left: string[]; right: string[]; /** right[pairs[i]] goes with left[i] */ pairs: number[]; why: string };

/** Meanings used as wrong options when a briefing has too few key terms of its own. */
const SPARE_MEANINGS = [
  "A tax a government charges on goods brought in from abroad.",
  "A formal agreement between countries that is binding under international law.",
  "A pause in fighting agreed by the sides in a conflict.",
  "Penalties, usually economic, used to pressure a government to change course.",
  "A vote in which citizens choose who will hold public office.",
  "A meeting of heads of state or government to settle major questions.",
  "The authority of a state to govern itself without outside interference.",
  "A group of countries that promise to defend or support one another.",
  "The rate a central bank sets for lending, which steers borrowing costs across an economy.",
  "Help given to people in a crisis, such as food, shelter and medical care.",
];

const LABEL_WHY: Record<ClaimKind, string> = {
  fact: "The reporting establishes this, so the briefing marks it Confirmed.",
  allegation: "This is what one side says. It has not been independently confirmed, so treat it as a claim.",
  disputed: "The sides give conflicting accounts, so it stays an open claim rather than a settled fact.",
  opinion: "This is an interpretation of events, not an event itself.",
  prediction: "This is about what may happen next. Forecasts are uncertain by nature.",
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");

function locate(e: NewsEvent, rnd: () => number): Exercise | null {
  const target = e.countries.map((id) => BY_ID.get(id)).find((c) => c && c.independent !== false);
  if (!target) return null;
  const pool = ROWS.filter((c) => c.id !== target.id && c.independent !== false && c.unMember !== false && !e.countries.includes(c.id));
  const near = shuffled(pool.filter((c) => target.borders.includes(c.id)), rnd);
  const sub = shuffled(pool.filter((c) => c.subregion === target.subregion && !target.borders.includes(c.id)), rnd);
  const reg = shuffled(pool.filter((c) => c.region === target.region && c.subregion !== target.subregion), rnd);
  const wrong = [...near, ...sub, ...reg].slice(0, 3);
  if (wrong.length < 3) return null;
  const opts = shuffled([target, ...wrong], rnd);
  return {
    id: "locate",
    kind: "locate",
    prompt: `Where is ${target.name}? Pick it on the map.`,
    countryIds: opts.map((c) => c.id),
    names: opts.map((c) => c.name),
    answer: opts.indexOf(target),
    why: `${target.name} is in ${target.subregion ?? target.region ?? "this region"}${target.borders.length ? `, bordering ${target.borders.slice(0, 3).map((b) => BY_ID.get(b)?.name).filter(Boolean).join(", ")}` : ""}.`,
  };
}

function termCheck(e: NewsEvent, i: number, rnd: () => number): Exercise | null {
  const terms = (e.briefing.keyTerms ?? []).filter((k) => k.term && k.meaning);
  const k = terms[i];
  if (!k) return null;
  const others = terms.filter((x) => x !== k).map((x) => x.meaning);
  const spare = shuffled(SPARE_MEANINGS.filter((m) => !others.includes(m) && m.slice(0, 24) !== k.meaning.slice(0, 24)), rnd);
  const wrong = [...shuffled(others, rnd), ...spare].slice(0, 2);
  if (wrong.length < 2) return null;
  const choices = shuffled([k.meaning, ...wrong], rnd);
  return { id: `term:${i}`, kind: "term", prompt: `What does “${k.term}” mean?`, term: k.term, choices, answer: choices.indexOf(k.meaning), why: `${k.term}: ${k.meaning}` };
}

/** A sentence from the briefing with one of its key terms blanked out. */
function gap(e: NewsEvent, rnd: () => number): Exercise | null {
  const terms = (e.briefing.keyTerms ?? []).filter((k) => k.term && k.term.length >= 4);
  if (terms.length < 3) return null;
  const claims = [...e.briefing.whatHappened, ...e.briefing.background, ...e.briefing.whyItMatters];
  for (const k of shuffled(terms, rnd)) {
    const re = new RegExp(`\\b${esc(k.term)}\\b`, "i");
    const hit = claims.find((c) => re.test(c.text) && c.text.length < 260);
    if (!hit) continue;
    const m = re.exec(hit.text)!;
    const wrong = shuffled(terms.filter((x) => x !== k), rnd).slice(0, 2).map((x) => x.term);
    const choices = shuffled([k.term, ...wrong], rnd).map((t) => t.toLowerCase());
    return {
      id: "gap",
      kind: "gap",
      prompt: "Fill the gap with the right term.",
      before: hit.text.slice(0, m.index),
      after: hit.text.slice(m.index + m[0].length),
      choices,
      answer: choices.indexOf(k.term.toLowerCase()),
      why: `${k.term}: ${k.meaning}`,
    };
  }
  return null;
}

/** Fact, claim, analysis or forecast? Uses a statement from "What happens next" or a non-fact claim. */
function label(e: NewsEvent, rnd: () => number): Exercise | null {
  const b = e.briefing;
  const ok = (c: Claim) => c.text.length >= 40 && c.text.length <= 240;
  // prefer statements the lesson has not shown with their label yet
  const unseen = [...b.whatNext, ...b.whyItMatters.slice(2), ...b.background.slice(2), ...b.whatHappened.slice(3)].filter(ok);
  const all: Claim[] = unseen.length >= 2 ? unseen : [...b.whatNext, ...b.whyItMatters, ...b.whatHappened, ...b.background].filter(ok);
  const soft = all.filter((c) => c.kind !== "fact");
  const hard = all.filter((c) => c.kind === "fact");
  // prefer the more instructive non-fact claims, but sometimes ask about a fact so "claim" is not always right
  const pick = soft.length && (rnd() < 0.75 || !hard.length) ? soft[Math.floor(rnd() * soft.length)] : hard[Math.floor(rnd() * hard.length)];
  if (!pick) return null;
  const answer: ClaimKind = pick.kind === "disputed" ? "allegation" : pick.kind;
  return { id: "label", kind: "label", prompt: "How should an analyst treat this statement?", text: pick.text, answer, why: LABEL_WHY[pick.kind] };
}

function order(e: NewsEvent, rnd: () => number): Exercise | null {
  const tl = (e.briefing.timeline ?? []).filter((t) => t.when && t.text);
  if (tl.length < 3) return null;
  // keep it quick: the first, the last and up to 2 from the middle
  const idx = tl.length <= 4 ? tl.map((_, i) => i) : [0, ...shuffled(tl.slice(1, -1).map((_, i) => i + 1), rnd).slice(0, 2).sort((a, b) => a - b), tl.length - 1];
  const chosen = idx.map((i) => tl[i]);
  let perm = shuffled(chosen.map((_, i) => i), rnd);
  if (perm.every((v, i) => v === i)) perm = [...perm.slice(1), perm[0]];
  return {
    id: "order",
    kind: "order",
    prompt: "Put these moments in order, earliest first.",
    items: perm.map((i) => ({ when: chosen[i].when, text: clip(chosen[i].text, 110) })),
    order: perm,
    why: chosen.map((t) => `${t.when}: ${clip(t.text, 70)}`).join(" → "),
  };
}

/** Match the players in the story to the part they play. */
function match(e: NewsEvent, rnd: () => number): Exercise | null {
  const seen = new Set<string>();
  const cast = e.briefing.involved.filter((p) => p.name && p.role && p.role.length <= 90 && !seen.has(p.name) && seen.add(p.name)).slice(0, 4);
  if (cast.length < 3) return null;
  const right = shuffled(cast.map((_, i) => i), rnd);
  return {
    id: "match",
    kind: "match",
    prompt: "Match each player to their part in this story.",
    left: cast.map((p) => p.name),
    right: right.map((i) => cast[i].role),
    pairs: cast.map((_, i) => right.indexOf(i)),
    why: cast.map((p) => `${p.name}: ${p.role}`).join(" · "),
  };
}

/** "Which office does this person hold?", for a story that features someone in the figures directory. */
function who(e: NewsEvent, rnd: () => number): Exercise | null {
  const f = e.figures.map((id) => FIGURES_BY_ID.get(id)).find((x) => !!x);
  if (!f) return null;
  // wrong options: real offices of the same kind held by other people, so none is absurd
  const others = shuffled(FIGURES.filter((o) => o.id !== f.id && o.position !== f.position && (o.role === f.role || o.country === f.country)), rnd);
  const wrong = [...new Set(others.map((o) => o.position))].slice(0, 3);
  if (wrong.length < 3) return null;
  const choices = shuffled([f.position, ...wrong], rnd);
  return { id: "who", kind: "who", prompt: `Which office does ${f.name} hold?`, figureId: f.id, choices, answer: choices.indexOf(f.position), why: `${f.name}: ${f.position}${f.country ? "" : f.organization ? `, ${f.organization}` : ""}. Checked on ${f.verifiedAsOf}.` };
}

/** True when the briefing was rewritten more than 2 hours after the player last studied it. */
export const updatedSinceStudied = (e: Pick<NewsEvent, "updatedAt" | "archived">, rec: { lastAttemptAt: string } | undefined): boolean => !!rec && !e.archived && Date.parse(e.updatedAt) - Date.parse(rec.lastAttemptAt) > 2 * 3600_000;

/** Every practice exercise this story supports, in a stable order. */
export function buildExercises(e: NewsEvent): Exercise[] {
  const rnd = seeded(`ex:${e.id}`);
  return [locate(e, rnd), termCheck(e, 0, rnd), label(e, rnd), order(e, rnd), match(e, rnd), gap(e, rnd), termCheck(e, 1, rnd), who(e, rnd)].filter((x): x is Exercise => !!x);
}

// ---------------------------------------------------------------- the card run

export type LessonCard =
  | { kind: "headline"; claims: Claim[] }
  | { kind: "read"; title: string; icon: "background" | "why" | "next" | "views"; claims: Claim[]; note?: string }
  | { kind: "term"; term: string; meaning: string }
  | { kind: "exercise"; exercise: Exercise }
  | { kind: "question"; index: number }
  | { kind: "views" }
  | { kind: "scenarios" };

/** Rough seconds a card takes, used for the "about N min" promise (measured against real play). */
const CARD_SECONDS: Record<LessonCard["kind"], number> = { headline: 14, read: 13, term: 8, exercise: 12, question: 16, views: 18, scenarios: 16 };

export function lessonSeconds(cards: LessonCard[]): number {
  return cards.reduce((n, c) => n + CARD_SECONDS[c.kind], 0);
}

/** "about 1 min", "about 3 min" */
export const lessonMinutes = (cards: LessonCard[]) => Math.max(1, Math.round(lessonSeconds(cards) / 60));

/**
 * The cards of a lesson. `questions` are the quiz question indexes this depth asks
 * (lessonQuestions in the engine); `skip` are question indexes already banked.
 */
export function buildLesson(e: NewsEvent, depth: LessonDepth, questions: number[], skip: number[] = []): LessonCard[] {
  const b = e.briefing;
  const ex = buildExercises(e);
  const get = (id: string) => ex.find((x) => x.id === id);
  const push = (cards: LessonCard[], id: string) => {
    const x = get(id);
    if (x) cards.push({ kind: "exercise", exercise: x });
  };
  const qs = questions.filter((i) => !skip.includes(i));
  const terms = (b.keyTerms ?? []).filter((k) => k.term && k.meaning);
  const cards: LessonCard[] = [{ kind: "headline", claims: b.whatHappened.slice(0, depth === "quick" ? 2 : 3) }];

  if (depth === "quick") {
    if (terms[0]) cards.push({ kind: "term", term: terms[0].term, meaning: terms[0].meaning });
    if (get("locate")) push(cards, "locate");
    else push(cards, "term:0");
    if (b.whyItMatters[0]) cards.push({ kind: "read", title: "Why it matters", icon: "why", claims: b.whyItMatters.slice(0, 1) });
    for (const i of qs) cards.push({ kind: "question", index: i });
    return cards;
  }

  push(cards, "locate");
  if (b.background.length) cards.push({ kind: "read", title: "The background", icon: "background", claims: b.background.slice(0, depth === "deep" ? 4 : 2) });
  if (terms[0]) {
    cards.push({ kind: "term", term: terms[0].term, meaning: terms[0].meaning });
    push(cards, "term:0");
  }
  if (qs[0] !== undefined) cards.push({ kind: "question", index: qs[0] });
  if (b.whyItMatters.length) cards.push({ kind: "read", title: "Why it matters", icon: "why", claims: b.whyItMatters.slice(0, depth === "deep" ? 4 : 2) });
  push(cards, "label");
  if (qs[1] !== undefined) cards.push({ kind: "question", index: qs[1] });
  if (get("order")) push(cards, "order");
  else push(cards, "match");
  push(cards, "who");
  if (b.whatNext.length) cards.push({ kind: "read", title: "What happens next", icon: "next", claims: b.whatNext.slice(0, depth === "deep" ? 4 : 2), note: "Forecasts are possibilities, not certainties." });
  if (qs[2] !== undefined) cards.push({ kind: "question", index: qs[2] });
  if (depth === "standard") return cards;

  if (b.perspectives?.length) cards.push({ kind: "views" });
  if (get("order")) push(cards, "match");
  if (terms[1]) {
    cards.push({ kind: "term", term: terms[1].term, meaning: terms[1].meaning });
    push(cards, "term:1");
  }
  if (qs[3] !== undefined) cards.push({ kind: "question", index: qs[3] });
  push(cards, "gap");
  if (b.scenarios?.length) cards.push({ kind: "scenarios" });
  for (const i of qs.slice(4)) cards.push({ kind: "question", index: i });
  return cards;
}

/** Stories about loss of life or suffering: no confetti, no cheering, a quiet close. */
export function isSensitive(e: Pick<NewsEvent, "category" | "title" | "briefing">): boolean {
  if (e.category === "humanitarian" || e.category === "conflict") return true;
  const text = `${e.title} ${e.briefing.whatHappened.map((c) => c.text).join(" ")}`.toLowerCase();
  return /\b(kill(s|ed|ing)?|dead|deaths?|died|dies|massacre|earthquake|famine|genocide|bomb(ing|ed)?|shooting|attack(s|ed)?|hostages?|casualt(y|ies)|wounded|victims?|disaster|flood(s|ing)?|cyclone|hurricane|tsunami|epidemic|crash(ed)?|war crimes?)\b/.test(text);
}
