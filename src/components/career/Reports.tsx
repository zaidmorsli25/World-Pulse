"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { careerOf } from "@/lib/game/career";
import { deskOf, DESKS_BY_ID } from "@/lib/game/desks";
import { CONFIDENCE, type ConfidenceId, type FieldReportInput, type Grade } from "@/lib/learn/grade";
import type { ClaimKind, NewsEvent } from "@/lib/types";
import { sound } from "@/lib/client/sound";
import { useGame } from "../game/GameProvider";
import { CLAIM_KIND } from "../briefing/BriefingModal";
import { useFocusTrap, useLayer } from "../ui/Modal";
import { Confetti, fmtDay } from "../ui/bits";
import { CategoryIcon, CATEGORY_META, Coin, NavIcon, XpIcon } from "../ui/icons";
import { RubricList } from "./Courses";
import { GlassCard, GradeSeal, GRADE_STYLE } from "./ui";

export function ReportsTab() {
  const g = useGame();
  const { player, news } = g;
  const c = careerOf(player);
  const open = (news?.events ?? []).filter((e) => player.quizRecords[e.quizId] && !c.reports[e.id]);
  const unread = (news?.events ?? []).filter((e) => !player.quizRecords[e.quizId]).length;
  const filed = Object.entries(c.reports).sort((a, b) => b[1].at.localeCompare(a[1].at));
  const avg = c.stats.reports ? Math.round(c.stats.reportPoints / c.stats.reports) : 0;
  return (
    <div className="space-y-5">
      <GlassCard className="p-5" glow="#f7c552">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[min(100%,16rem)] flex-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">How field reports work</div>
            <h3 className="font-display text-xl font-bold">Write like an intelligence analyst</h3>
            <p className="mt-1 text-sm text-white/70">
              After you pass a story&apos;s quiz, file a report: a bottom line, the 3 strongest pieces of evidence, your own analysis, a forecast with a confidence level, and who gains or loses. Each report is graded instantly on a transparent rubric and pays up to <b className="text-gold-300">120 coins</b> and <b className="text-[#8cf0b0]">90 XP</b>, plus mastery for that story&apos;s desk and Tradecraft.
            </p>
          </div>
          <div className="flex gap-3 text-center">
            <div className="rounded-2xl bg-white/5 px-4 py-2 ring-1 ring-white/10">
              <div className="font-display text-2xl font-bold">{c.stats.reports}</div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-white/50">Filed</div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-2 ring-1 ring-white/10">
              <div className="font-display text-2xl font-bold">{avg || "–"}</div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-white/50">Average</div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-2 ring-1 ring-white/10">
              <div className="font-display text-2xl font-bold">{c.stats.bestReport || "–"}</div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-white/50">Best</div>
            </div>
          </div>
        </div>
      </GlassCard>

      <div>
        <h3 className="font-display text-lg font-semibold">Ready to report</h3>
        {open.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-white/5 p-4 text-sm text-white/65 ring-1 ring-white/10">
            {unread ? (
              <>
                Pass a story&apos;s quiz to unlock its report.{" "}
                <button className="font-semibold text-gold-300 underline" onClick={() => g.go("briefing")}>
                  {unread} stories waiting
                </button>
              </>
            ) : (
              "You've reported on every story you've read. New stories arrive through the day."
            )}
          </p>
        ) : (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {open.map((e) => (
              <button key={e.id} onClick={() => g.openReport(e.id)} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3 text-left ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-gold-400/50">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: CATEGORY_META[e.category].color }}>
                  <CategoryIcon category={e.category} size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-semibold">{e.title}</span>
                  <span className="text-[11px] text-white/55">{DESKS_BY_ID.get(deskOf(e.category))!.name} desk</span>
                </span>
                <span className="shrink-0 rounded-xl bg-gold-400 px-2.5 py-1 text-xs font-bold text-navy-900">Write</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold">Your dossier</h3>
        {filed.length === 0 ? (
          <p className="mt-2 text-sm text-white/55">No reports filed yet.</p>
        ) : (
          <div className="mt-2 space-y-2">
            {filed.map(([id, r]) => {
              const gs = GRADE_STYLE[r.letter] ?? GRADE_STYLE.D;
              const conf = CONFIDENCE.find((x) => x.id === r.confidence);
              return (
                <div key={id} className="flex gap-3 rounded-2xl bg-white/[0.05] p-3 ring-1 ring-white/10">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-xl font-bold" style={{ background: gs.bg, color: gs.text }}>
                    {r.letter}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{r.title}</div>
                    {r.bluf && <div className="mt-0.5 line-clamp-2 text-xs italic text-white/70">&ldquo;{r.bluf}&rdquo;</div>}
                    {r.outlook && (
                      <div className="mt-1 line-clamp-2 text-xs text-white/60">
                        Forecast{conf ? ` (${conf.label.toLowerCase()})` : ""}: {r.outlook}
                      </div>
                    )}
                    <div className="mt-1 text-[11px] text-white/45">
                      {fmtDay(r.at)} · {r.score}/100 · +{r.coins} coins · +{r.xp} XP
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the report form

const SECTIONS: { key: "whatHappened" | "background" | "whyItMatters" | "whatNext"; ref: string; label: string }[] = [
  { key: "whatHappened", ref: "w", label: "What happened" },
  { key: "background", ref: "b", label: "Background" },
  { key: "whyItMatters", ref: "m", label: "Why it matters" },
  { key: "whatNext", ref: "n", label: "What's next" },
];

const CAUSAL = /\b(because|therefore|as a result|which means|leads? to|led to|due to|consequently|so that|in turn|thus|hence|since)\b/i;
const BALANCE = /\b(however|but|although|on the other hand|yet|despite|unless|while|even so|risk|uncertain|unclear|alternatively|critics)\b/i;

export function FieldReportModal() {
  const g = useGame();
  const e = g.reportEventId ? g.eventsById.get(g.reportEventId) : undefined;
  useLayer(!!e, () => g.openReport(null));
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(!!e, box);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {e && (
        <motion.div ref={box} tabIndex={-1} key={e.id} className="fixed inset-0 z-[58] flex flex-col bg-[#08111f] text-white outline-none" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} role="dialog" aria-modal="true" aria-label={`Field report: ${e.title}`}>
          <ReportForm e={e} onClose={() => g.openReport(null)} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const EMPTY: FieldReportInput = { bluf: "", evidence: [], analysis: "", outlook: "", confidence: "likely", signpost: "", gains: [], loses: [] };

function ReportForm({ e, onClose }: { e: NewsEvent; onClose: () => void }) {
  const g = useGame();
  const key = `wp-report-draft-${e.id}`;
  const [r, setR] = useState<FieldReportInput>(() => {
    try {
      return { ...EMPTY, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
    } catch {
      return EMPTY;
    }
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ grade: Grade; coins: number; xp: number } | null>(null);
  const filed = g.player.career?.reports[e.id];
  const quizDone = !!g.player.quizRecords[e.quizId];
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(r));
    } catch {
      /* ignore */
    }
  }, [key, r]);
  const set = <K extends keyof FieldReportInput>(k: K, v: FieldReportInput[K]) => setR((x) => ({ ...x, [k]: v }));
  const words = (t: string) => (t.match(/[A-Za-zÀ-ÿ0-9'’-]+/g) ?? []).length;
  const aw = words(r.analysis);
  const actors = e.briefing.involved.map((a) => a.name);
  const mentioned = useMemo(() => actors.filter((a) => r.analysis.toLowerCase().includes(a.toLowerCase().split(" ").slice(-1)[0])), [actors, r.analysis]);
  const usedTerm = (e.briefing.keyTerms ?? []).some((k) => r.analysis.toLowerCase().includes(k.term.toLowerCase()));
  const checks = [
    { ok: aw >= 60, label: `${aw}/60+ words` },
    { ok: mentioned.length >= 2, label: "2+ actors discussed" },
    { ok: usedTerm || !(e.briefing.keyTerms ?? []).length, label: "uses a key term" },
    { ok: CAUSAL.test(r.analysis), label: "cause and effect" },
    { ok: BALANCE.test(r.analysis), label: "a counterpoint or risk" },
  ];
  const toggleEvidence = (ref: string) => set("evidence", r.evidence.includes(ref) ? r.evidence.filter((x) => x !== ref) : r.evidence.length >= 3 ? r.evidence : [...r.evidence, ref]);
  const toggleStake = (name: string, side: "gains" | "loses") => {
    const other = side === "gains" ? "loses" : "gains";
    setR((x) => ({ ...x, [side]: x[side].includes(name) ? x[side].filter((n) => n !== name) : [...x[side], name], [other]: x[other].filter((n) => n !== name) }));
  };
  const submit = async () => {
    setBusy(true);
    const res = await g.career({ action: "report", eventId: e.id, report: r });
    setBusy(false);
    if (res) {
      const d = res.data as { grade: Grade; coins: number; xp: number };
      setResult(d);
      sound.play(d.grade.score >= 62 ? "achievement" : "coin");
      try {
        localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    }
  };
  const ready = words(r.bluf) >= 5 && r.evidence.length >= 1 && aw >= 20 && words(r.outlook) >= 4;

  const header = (
    <div className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-gold-400/15 to-transparent px-4 py-3 sm:px-6">
      <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close report">
        <NavIcon.close size={18} />
      </button>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-widest text-gold-300">Field report</div>
        <div className="truncate font-display font-semibold">{e.title}</div>
      </div>
    </div>
  );

  if (result || filed) {
    return (
      <>
        {header}
        <div className="scroll-thin flex-1 overflow-y-auto">
          <div className="relative mx-auto max-w-2xl px-5 py-8">
            {result && result.grade.score >= 78 && <Confetti count={36} />}
            {result ? (
              <>
                <div className="flex items-center gap-5">
                  <GradeSeal letter={result.grade.letter} score={result.grade.score} size={104} />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white/55">{GRADE_STYLE[result.grade.letter].label}</div>
                    <h2 className="font-display text-2xl font-bold">Report filed</h2>
                    <div className="mt-1 flex gap-4 font-display text-lg font-bold">
                      <span className="flex items-center gap-1 text-gold-300">
                        <Coin size={20} /> +{result.coins}
                      </span>
                      <span className="flex items-center gap-1 text-[#8cf0b0]">
                        <XpIcon size={18} /> +{result.xp}
                      </span>
                    </div>
                  </div>
                </div>
                <RubricList grade={result.grade} />
              </>
            ) : (
              <p className="text-white/70">You already filed a report on this story ({filed!.letter}, {filed!.score}/100). Find it in Academy → Field reports.</p>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <button className="btn btn-blue" onClick={() => { onClose(); g.openAcademy("reports"); }}>
                Open my dossier
              </button>
              <button className="btn btn-dark" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      <div className="scroll-thin flex-1 overflow-y-auto" style={{ scrollbarColor: "rgba(255,255,255,.2) transparent" }}>
        <div className="mx-auto max-w-3xl space-y-6 px-5 py-6 sm:px-8">
          {!quizDone && <div className="rounded-2xl bg-[#e5484d]/15 p-3 text-sm ring-1 ring-[#e5484d]/40">Pass this story&apos;s quiz first. You can draft now; it saves on this device.</div>}
          <Step n={1} title="Bottom line up front" hint="1 sentence: your main judgment. Name the key actor and say why it matters.">
            <textarea rows={2} value={r.bluf} onChange={(x) => set("bluf", x.target.value.slice(0, 300))} className="w-full resize-none rounded-2xl bg-white/[0.06] px-4 py-3 text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus:ring-gold-400" placeholder="e.g. The ceasefire is likely to collapse within weeks because neither side has given up its core demand." />
            <div className="mt-1 text-right text-xs text-white/50">{words(r.bluf)} words (8 to 35)</div>
          </Step>
          <Step n={2} title="Pick your 3 strongest pieces of evidence" hint="Confirmed facts are strong evidence. Allegations are weak. Opinions and outlooks are not evidence at all.">
            <div className="space-y-3">
              {SECTIONS.map((s) => (
                <div key={s.key}>
                  <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-white/45">{s.label}</div>
                  <div className="space-y-1.5">
                    {(e.briefing[s.key] ?? []).map((c, i) => {
                      const ref = `${s.ref}${i}`;
                      const on = r.evidence.includes(ref);
                      return (
                        <button key={ref} onClick={() => toggleEvidence(ref)} className={`flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left text-sm ring-1 transition ${on ? "bg-gold-400/15 ring-gold-400" : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.08]"}`}>
                          <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-xs font-bold ${on ? "bg-gold-400 text-navy-900" : "bg-white/10"}`}>{on ? r.evidence.indexOf(ref) + 1 : ""}</span>
                          <KindChip kind={c.kind} />
                          <span className="text-white/85">{c.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-white/50">{r.evidence.length}/3 selected</div>
          </Step>
          <Step n={3} title="Your analysis" hint="Explain what it means and why. Discuss what at least 2 actors want, use the vocabulary, connect cause and effect, and weigh a counterpoint. Your own words: copying the briefing loses points.">
            <textarea value={r.analysis} onChange={(x) => set("analysis", x.target.value.slice(0, 2400))} rows={9} className="w-full rounded-2xl bg-white/[0.06] p-4 text-[15px] leading-relaxed text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus:ring-gold-400" placeholder="Write your analysis..." />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {checks.map((c) => (
                <span key={c.label} className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${c.ok ? "bg-land-500/20 text-[#a8f0b5] ring-land-400/50" : "bg-white/5 text-white/55 ring-white/15"}`}>
                  {c.ok ? "✓ " : ""}
                  {c.label}
                </span>
              ))}
            </div>
            {(e.briefing.keyTerms ?? []).length > 0 && <div className="mt-2 text-xs text-white/50">Key terms: {(e.briefing.keyTerms ?? []).map((k) => k.term).join(", ")}</div>}
          </Step>
          <Step n={4} title="Forecast" hint="What happens next, and by when? Then say how confident you are, and what would prove you wrong.">
            <textarea rows={2} value={r.outlook} onChange={(x) => set("outlook", x.target.value.slice(0, 300))} className="w-full resize-none rounded-2xl bg-white/[0.06] px-4 py-3 text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus:ring-gold-400" placeholder="e.g. Talks will resume before the end of the month, but no deal will be signed." />
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {CONFIDENCE.map((c) => (
                <button key={c.id} onClick={() => set("confidence", c.id as ConfidenceId)} className={`rounded-xl px-2 py-2 text-left ring-1 ${r.confidence === c.id ? "bg-ocean-500/30 ring-ocean-400" : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.08]"}`}>
                  <div className="text-xs font-bold">{c.label}</div>
                  <div className="text-[10px] text-white/55">{c.range}</div>
                </button>
              ))}
            </div>
            <input value={r.signpost} onChange={(x) => set("signpost", x.target.value.slice(0, 240))} className="mt-3 w-full rounded-2xl bg-white/[0.06] px-4 py-3 text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus:ring-gold-400" placeholder="I'd change my mind if..." />
          </Step>
          <Step n={5} title="Who gains, who loses?" hint="Tap once for gains, again for loses.">
            <div className="flex flex-wrap gap-2">
              {actors.map((a) => {
                const gain = r.gains.includes(a);
                const lose = r.loses.includes(a);
                return (
                  <button key={a} onClick={() => (gain ? toggleStake(a, "loses") : lose ? toggleStake(a, "loses") : toggleStake(a, "gains"))} className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${gain ? "bg-land-500/25 text-[#a8f0b5] ring-land-400" : lose ? "bg-[#e5484d]/20 text-[#ffb4b4] ring-[#e5484d]" : "bg-white/5 text-white/75 ring-white/15"}`}>
                    {gain ? "▲ " : lose ? "▼ " : ""}
                    {a}
                  </button>
                );
              })}
            </div>
          </Step>
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/5 p-4 ring-1 ring-white/10">
            <p className="text-xs text-white/60">1 report per story, so make it count. Drafts save automatically on this device.</p>
            <button className="btn btn-primary shrink-0" disabled={busy || !ready || !quizDone} onClick={submit}>
              Submit for grading
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function KindChip({ kind }: { kind: ClaimKind }) {
  const colors: Record<ClaimKind, string> = { fact: "bg-land-500/25 text-[#a8f0b5]", allegation: "bg-[#f97316]/25 text-[#ffc38a]", disputed: "bg-[#e5484d]/25 text-[#ffb4b4]", opinion: "bg-[#8e4ec6]/30 text-[#e0c6ff]", prediction: "bg-ocean-400/25 text-[#a9d6ff]" };
  return <span className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${colors[kind]}`}>{CLAIM_KIND[kind].label}</span>;
}

function Step({ n, title, hint, children }: { n: number; title: string; hint: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-400 font-display font-bold text-navy-900">{n}</span>
        <div>
          <h3 className="font-display text-lg font-semibold">{title}</h3>
          <p className="text-xs text-white/60">{hint}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
