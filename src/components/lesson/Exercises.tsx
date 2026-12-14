"use client";
// The practice exercises a news lesson can contain. Each one reports a single result through
// onResult (true = right on the first try) and then shows the right answer in place.
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { sound } from "@/lib/client/sound";
import { LABEL_CHOICES, type Exercise } from "@/lib/learn/newsLesson";
import { LETTERS, QuizRegionMap } from "../briefing/MiniMap";
import { FigureBadge } from "../figures/FigureBadge";
import { NavIcon } from "../ui/icons";
import { ChoiceButton, Kicker } from "./kit";

type Props<K extends Exercise["kind"]> = { x: Extract<Exercise, { kind: K }>; answered: boolean; onResult: (ok: boolean) => void };

const EX_META: Record<Exercise["kind"], { label: string; icon: React.ReactNode }> = {
  locate: { label: "Find it on the map", icon: <NavIcon.pin size={15} /> },
  term: { label: "Key idea check", icon: <NavIcon.bulb size={15} /> },
  gap: { label: "Fill the gap", icon: <NavIcon.pencil size={15} /> },
  label: { label: "Fact or claim?", icon: <NavIcon.scale size={15} /> },
  order: { label: "Put it in order", icon: <NavIcon.timeline size={15} /> },
  match: { label: "Match the players", icon: <NavIcon.users size={15} /> },
  who: { label: "Who's who", icon: <NavIcon.figures size={15} /> },
};

/** Number keys 1..n pick an option while the exercise is open. */
function useNumberKeys(n: number, active: boolean, pick: (i: number) => void) {
  useEffect(() => {
    if (!active) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT")) return;
      const k = parseInt(e.key, 10);
      if (k >= 1 && k <= n) {
        e.preventDefault();
        pick(k - 1);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [n, active, pick]);
}

function Locate({ x, answered, onResult }: Props<"locate">) {
  const [sel, setSel] = useState<number | null>(null);
  const pick = (i: number) => {
    if (answered || sel !== null) return;
    setSel(i);
    onResult(i === x.answer);
  };
  useNumberKeys(x.countryIds.length, !answered, pick);
  return (
    <>
      <QuizRegionMap countryIds={x.countryIds} selected={sel} correct={answered ? x.answer : null} onPick={pick} disabled={answered} />
      {/* the same choice without the map: letters only until answered, so the map still does the teaching */}
      <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Pick a lettered country">
        {x.countryIds.map((id, i) => (
          <ChoiceButton key={id} onClick={() => pick(i)} disabled={answered} state={answered ? (i === x.answer ? "right" : i === sel ? "wrong" : "dim") : "idle"} className="!min-h-[2.75rem] justify-center !px-2 text-center">
            <span className="block text-center">
              <span className="font-display">{LETTERS[i]}</span>
              {answered && <span className="block truncate text-xs font-medium opacity-80">{x.names[i]}</span>}
            </span>
          </ChoiceButton>
        ))}
      </div>
    </>
  );
}

function Choices({ options, answer, answered, onResult, hints }: { options: string[]; answer: number; answered: boolean; onResult: (ok: boolean) => void; hints?: string[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const pick = (i: number) => {
    if (answered || sel !== null) return;
    setSel(i);
    onResult(i === answer);
  };
  useNumberKeys(options.length, !answered, pick);
  return (
    <div className="grid gap-2.5">
      {options.map((o, i) => (
        <ChoiceButton key={i} hotkey={String(i + 1)} onClick={() => pick(i)} disabled={answered} state={answered ? (i === answer ? "right" : i === sel ? "wrong" : "dim") : "idle"}>
          {o}
          {hints?.[i] && <span className="mt-0.5 block text-xs font-medium opacity-70">{hints[i]}</span>}
        </ChoiceButton>
      ))}
    </div>
  );
}

function Gap({ x, answered, onResult }: Props<"gap">) {
  const [sel, setSel] = useState<number | null>(null);
  const pick = (i: number) => {
    if (answered || sel !== null) return;
    setSel(i);
    onResult(i === x.answer);
  };
  useNumberKeys(x.choices.length, !answered, pick);
  const shown = answered ? x.choices[x.answer] : sel !== null ? x.choices[sel] : null;
  return (
    <>
      <p className="rounded-2xl border-2 border-parchment-200 bg-white p-4 text-[17px] leading-relaxed text-navy-900">
        {x.before}
        <span className={`mx-1 inline-block min-w-[6rem] rounded-lg border-b-[3px] px-2 text-center font-semibold ${answered ? "border-land-600 bg-[#e6f4df] text-[#234f1a]" : "border-navy-900/30 bg-navy-900/[0.04] text-navy-900/40"}`}>{shown ?? "?"}</span>
        {x.after}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {x.choices.map((c, i) => (
          <ChoiceButton key={c} hotkey={String(i + 1)} onClick={() => pick(i)} disabled={answered} state={answered ? (i === x.answer ? "right" : i === sel ? "wrong" : "dim") : "idle"} className="!w-auto">
            {c}
          </ChoiceButton>
        ))}
      </div>
    </>
  );
}

function Label({ x, answered, onResult }: Props<"label">) {
  return (
    <>
      <blockquote className="mb-3 rounded-2xl border-l-4 border-ocean-500 bg-white p-4 text-[17px] leading-relaxed text-navy-900 shadow-sm">“{x.text}”</blockquote>
      <Choices options={LABEL_CHOICES.map((c) => c.label)} hints={LABEL_CHOICES.map((c) => c.hint)} answer={LABEL_CHOICES.findIndex((c) => c.kind === x.answer)} answered={answered} onResult={onResult} />
    </>
  );
}

/** Tap the moments in order. The exercise checks itself when the last one is placed. */
function Order({ x, answered, onResult }: Props<"order">) {
  const [seq, setSeq] = useState<number[]>([]);
  const n = x.items.length;
  const tap = (i: number) => {
    if (answered) return;
    if (seq.includes(i)) {
      setSeq(seq.filter((s) => s !== i));
      sound.play("click");
      return;
    }
    const next = [...seq, i];
    setSeq(next);
    sound.play("click");
    if (next.length === n) onResult(next.every((item, pos) => x.order[item] === pos));
  };
  useNumberKeys(n, !answered, tap);
  // once answered, show the moments in their true order with their dates
  const shown = answered ? x.items.map((it, i) => ({ it, i })).sort((a, b) => x.order[a.i] - x.order[b.i]) : x.items.map((it, i) => ({ it, i }));
  return (
    <>
      <ol className="grid gap-2.5">
        {shown.map(({ it, i }) => {
          const pos = seq.indexOf(i);
          const right = answered && pos === x.order[i];
          return (
            <motion.li layout key={i}>
              <button
                onClick={() => tap(i)}
                disabled={answered}
                className={`choice flex min-h-[3.25rem] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold leading-snug transition ${answered ? (right ? "border-land-600 bg-[#e6f4df]" : "border-[#f0c987] bg-[#fff4e2]") : pos >= 0 ? "border-ocean-500 bg-ocean-400/10" : "border-parchment-200 bg-white hover:border-ocean-400"}`}
                aria-label={`${it.text}${pos >= 0 ? `, placed ${pos + 1}` : ""}`}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${answered ? "bg-navy-800 text-white" : pos >= 0 ? "bg-ocean-500 text-white" : "border-2 border-dashed border-navy-900/25 text-navy-900/30"}`}>{answered ? x.order[i] + 1 : pos >= 0 ? pos + 1 : ""}</span>
                <span className="min-w-0 flex-1 text-navy-900">
                  {answered && <span className="block text-xs font-bold uppercase tracking-wider text-ocean-700">{it.when}</span>}
                  {it.text}
                </span>
              </button>
            </motion.li>
          );
        })}
      </ol>
      {!answered && (
        <p className="mt-2 text-sm text-navy-700/70">
          Tap the earliest moment first. Tap again to undo. {seq.length}/{n} placed.
        </p>
      )}
    </>
  );
}

const PAIR_COLORS = ["#2d86cc", "#d6409f", "#12a594", "#e0a526"];

/** Tap a player, then their part. Checks itself once everyone has a part. */
function Match({ x, answered, onResult }: Props<"match">) {
  const [active, setActive] = useState<number | null>(null);
  // links[leftIndex] = rightIndex
  const [links, setLinks] = useState<Record<number, number>>({});
  const tapLeft = (i: number) => {
    if (answered) return;
    sound.play("click");
    setActive(active === i ? null : i);
  };
  const tapRight = (j: number) => {
    if (answered) return;
    sound.play("click");
    const next = { ...links };
    for (const k of Object.keys(next)) if (next[Number(k)] === j) delete next[Number(k)];
    const from = active ?? x.left.findIndex((_, i) => next[i] === undefined);
    if (from < 0) return;
    next[from] = j;
    setLinks(next);
    setActive(null);
    if (Object.keys(next).length === x.left.length) onResult(x.left.every((_, i) => next[i] === x.pairs[i]));
  };
  const final = answered ? Object.fromEntries(x.pairs.map((j, i) => [i, j])) : links;
  const ownerOf = (j: number) => x.left.findIndex((_, i) => final[i] === j);
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="grid content-start gap-2">
        {x.left.map((name, i) => {
          const linked = final[i] !== undefined;
          const wrong = answered && links[i] !== x.pairs[i];
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => tapLeft(i)}
              aria-pressed={active === i}
              className={`choice flex min-h-[3rem] items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left text-[15px] font-semibold transition ${active === i ? "border-navy-800 bg-navy-900/5" : "border-parchment-200 bg-white hover:border-ocean-400"}`}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: linked ? PAIR_COLORS[i % 4] : "#c9cfd8" }}>
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 text-navy-900">{name}</span>
              {answered && <span className={`text-sm font-bold ${wrong ? "text-[#b4262b]" : "text-land-600"}`}>{wrong ? "✕" : "✓"}</span>}
            </button>
          );
        })}
      </div>
      <div className="grid content-start gap-2">
        {x.right.map((role, j) => {
          const owner = ownerOf(j);
          return (
            <button key={j} disabled={answered} onClick={() => tapRight(j)} className={`choice flex min-h-[3rem] items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left text-sm font-medium leading-snug transition ${owner >= 0 ? "bg-white" : "border-dashed border-navy-900/20 bg-white/60 hover:border-ocean-400"}`} style={owner >= 0 ? { borderColor: PAIR_COLORS[owner % 4] } : undefined}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: owner >= 0 ? PAIR_COLORS[owner % 4] : "transparent", border: owner >= 0 ? "none" : "2px dashed rgba(13,26,46,.25)" }}>
                {owner >= 0 ? owner + 1 : ""}
              </span>
              <span className="min-w-0 flex-1 text-navy-800">{role}</span>
            </button>
          );
        })}
      </div>
      {!answered && <p className="text-sm text-navy-700/70 sm:col-span-2">Tap a name, then the part they play.</p>}
    </div>
  );
}

export function ExerciseView({ x, answered, onResult }: { x: Exercise; answered: boolean; onResult: (ok: boolean) => void }) {
  const meta = EX_META[x.kind];
  return (
    <div>
      <Kicker icon={meta.icon} color="#6b2fa3">
        {meta.label}
      </Kicker>
      <h2 className="mb-4 mt-1.5 font-display text-xl font-bold leading-snug text-navy-900 sm:text-2xl">{x.prompt}</h2>
      {x.kind === "locate" && <Locate x={x} answered={answered} onResult={onResult} />}
      {x.kind === "term" && <Choices options={x.choices} answer={x.answer} answered={answered} onResult={onResult} />}
      {x.kind === "who" && (
        <>
          <div className="mb-4 flex justify-center">
            <FigureBadge id={x.figureId} size={88} />
          </div>
          <Choices options={x.choices} answer={x.answer} answered={answered} onResult={onResult} />
        </>
      )}
      {x.kind === "gap" && <Gap x={x} answered={answered} onResult={onResult} />}
      {x.kind === "label" && <Label x={x} answered={answered} onResult={onResult} />}
      {x.kind === "order" && <Order x={x} answered={answered} onResult={onResult} />}
      {x.kind === "match" && <Match x={x} answered={answered} onResult={onResult} />}
    </div>
  );
}
