/**
 * Deterministic validation applied to every briefing and quiz before players can see it,
 * whether written by the AI pipeline or by hand (demo content is tested with the same rules).
 */
import countries from "@/data/generated/countries.json";
import { FIGURE_IDS } from "@/data/figures";
import { LIKELIHOODS, type Briefing, type Claim, type Perspective, type QuizQuestion, type Scenario } from "../types";

export const COUNTRY_IDS = new Set((countries as { id: string }[]).map((c) => c.id));

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9%]+/g, " ")
    .trim();

export function briefingText(b: Pick<Briefing, "whatHappened" | "background" | "whyItMatters" | "whatNext" | "involved" | "timeline" | "keyTerms" | "perspectives" | "scenarios">): string {
  return (
    [...b.whatHappened, ...b.background, ...b.whyItMatters, ...b.whatNext].map((c) => c.text).join(" ") +
    " " +
    b.involved.map((i) => `${i.name} ${i.role}`).join(" ") +
    (b.timeline?.length ? " " + b.timeline.map((t) => `${t.when} ${t.text}`).join(" ") : "") +
    (b.keyTerms?.length ? " " + b.keyTerms.map((t) => `${t.term} ${t.meaning}`).join(" ") : "") +
    (b.perspectives?.length ? " " + b.perspectives.map((p) => `${p.actor} ${p.view}`).join(" ") : "") +
    (b.scenarios?.length ? " " + b.scenarios.map((x) => `${x.name} ${x.text} ${x.signpost}`).join(" ") : "")
  );
}

/**
 * Keeps only well-formed analysis aids. A perspective must cite reporting from the story (a view
 * nobody reported is never shown) and name someone in the briefing; scenarios need a valid
 * likelihood and a signpost.
 */
export function sanitizeAnalysis(
  b: Pick<Briefing, "involved">,
  g: { perspectives?: { actor: string; view: string; sources: string[] }[]; scenarios?: { name: string; likelihood: string; text: string; signpost: string }[] },
  sourceIds: Set<string>,
): { perspectives: Perspective[]; scenarios: Scenario[] } {
  const names = new Map(b.involved.map((i) => [normalize(i.name), i.name]));
  const seen = new Set<string>();
  const perspectives = (g.perspectives ?? [])
    .map((p) => ({ actor: names.get(normalize(p.actor ?? "")) ?? "", view: (p.view ?? "").trim().slice(0, 320), sources: (p.sources ?? []).filter((s) => sourceIds.has(s)) }))
    .filter((p) => {
      if (!p.actor || p.view.length < 12 || !p.sources.length || seen.has(p.actor)) return false;
      seen.add(p.actor);
      return true;
    })
    .slice(0, 4);
  const scenarios = (g.scenarios ?? [])
    .map((x) => ({ name: (x.name ?? "").trim().slice(0, 60), likelihood: x.likelihood as Scenario["likelihood"], text: (x.text ?? "").trim().slice(0, 320), signpost: (x.signpost ?? "").trim().slice(0, 200) }))
    .filter((x) => x.name && x.text && x.signpost && (LIKELIHOODS as readonly string[]).includes(x.likelihood))
    .slice(0, 3);
  return { perspectives: perspectives.length >= 2 ? perspectives : [], scenarios: scenarios.length >= 2 ? scenarios : [] };
}

/** Keeps only well-formed visual aids: connection ends must name someone in the briefing. */
export function sanitizeVisuals(b: Pick<Briefing, "involved">, g: { connections?: { from: string; to: string; label: string }[]; timeline?: { when: string; text: string }[]; keyTerms?: { term: string; meaning: string }[] }) {
  const names = new Map(b.involved.map((i) => [normalize(i.name), i.name]));
  const seen = new Set<string>();
  const connections = (g.connections ?? [])
    .map((c) => ({ from: names.get(normalize(c.from ?? "")), to: names.get(normalize(c.to ?? "")), label: (c.label ?? "").trim().slice(0, 40) }))
    .filter((c): c is { from: string; to: string; label: string } => {
      if (!c.from || !c.to || c.from === c.to || !c.label) return false;
      const k = [c.from, c.to].sort().join("|");
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 8);
  const timeline = (g.timeline ?? [])
    .map((t) => ({ when: (t.when ?? "").trim().slice(0, 24), text: (t.text ?? "").trim().slice(0, 220) }))
    .filter((t) => t.when && t.text)
    .slice(0, 6);
  const keyTerms = (g.keyTerms ?? [])
    .map((t) => ({ term: (t.term ?? "").trim().slice(0, 40), meaning: (t.meaning ?? "").trim().slice(0, 260) }))
    .filter((t) => t.term && t.meaning)
    .slice(0, 4);
  return { connections, timeline, keyTerms };
}

export interface QuestionIssue {
  index: number;
  problem: string;
}

export function validateQuestion(q: Omit<QuizQuestion, "id">, text: string): string | null {
  if (!q.prompt?.trim()) return "empty prompt";
  if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 5) return "needs 2 to 5 choices";
  if (q.choices.some((c) => !c?.trim())) return "empty choice";
  if (new Set(q.choices.map(normalize)).size !== q.choices.length) return "duplicate choices";
  if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex >= q.choices.length) return "answer index out of range";
  if (q.skill !== undefined && !["recall", "inference", "critical"].includes(q.skill)) return "unknown skill";
  if (q.type === "true_false" && (q.choices.length !== 2 || normalize(q.choices[0]) !== "true" || normalize(q.choices[1]) !== "false")) return "true/false choices must be True, False";
  if (q.type === "map" || q.type === "country_id") {
    if (!q.countryIds || q.countryIds.length !== q.choices.length) return "countryIds must align with choices";
    if (q.countryIds.some((id) => !COUNTRY_IDS.has(id))) return "unknown country id";
  }
  if (q.type === "figure_id") {
    if (!q.figureIds || q.figureIds.length !== q.choices.length) return "figureIds must align with choices";
    if (q.figureIds.some((id) => !FIGURE_IDS.has(id))) return "unknown figure id";
  }
  if (!q.explanation?.trim()) return "missing explanation";
  if (!q.evidence?.trim() || !normalize(text).includes(normalize(q.evidence))) return "evidence not found in briefing";
  return null;
}

export function validateQuiz(questions: Omit<QuizQuestion, "id">[], text: string) {
  const valid: Omit<QuizQuestion, "id">[] = [];
  const issues: QuestionIssue[] = [];
  questions.forEach((q, index) => {
    const problem = validateQuestion(q, text);
    if (problem) issues.push({ index, problem });
    else valid.push(q);
  });
  // Recall first, then inference, then critical thinking: the quiz builds from what happened to why.
  const rank = { recall: 0, inference: 1, critical: 2 } as const;
  const ordered = valid.slice(0, 7).map((q, i) => ({ q, i })).sort((a, b) => rank[a.q.skill ?? "recall"] - rank[b.q.skill ?? "recall"] || a.i - b.i).map((x) => x.q);
  return { valid: ordered, issues };
}

/** Keeps only citations to articles in the cluster; event claims must keep at least one. */
export function sanitizeClaims(claims: Claim[], articleIds: Set<string>, requireSource: boolean): Claim[] {
  return claims
    .map((c) => ({ text: c.text.trim().slice(0, 600), kind: c.kind, sources: (c.sources ?? []).filter((s) => articleIds.has(s)) }))
    .filter((c) => c.text && (!requireSource || c.sources.length > 0));
}
