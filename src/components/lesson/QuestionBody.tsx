"use client";
// The answer area of a quiz question (choices, map or silhouettes), shared by the classic quiz
// and the card lessons so a question looks and behaves the same wherever it appears.
import { motion } from "framer-motion";
import type { PublicQuizQuestion } from "@/lib/types";
import { CountrySilhouette, LETTERS, QuizRegionMap } from "../briefing/MiniMap";
import { FigureBadge } from "../figures/FigureBadge";

export const TYPE_LABEL: Record<string, string> = {
  multiple_choice: "Multiple choice",
  true_false: "True or false",
  country_id: "Identify the country",
  figure_id: "Identify the leader",
  cause_effect: "Cause and effect",
  map: "Map challenge",
};

export interface Feedback {
  correct: boolean;
  answerIndex: number;
}

export function QuestionBody({ q, sel, fb, busy, onChoose }: { q: PublicQuizQuestion; sel: number | null; fb: Feedback | null; busy: boolean; onChoose: (i: number) => void }) {
  return (
    <>
      {q.type === "map" && q.countryIds && (
        <div className="mt-4">
          <QuizRegionMap countryIds={q.countryIds} selected={sel} correct={fb ? fb.answerIndex : null} onPick={onChoose} disabled={!!fb || busy} />
        </div>
      )}

      {q.type === "country_id" && q.countryIds ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {q.countryIds.map((cid, i) => {
            const state = fb ? (i === fb.answerIndex ? "right" : i === sel ? "wrong" : "idle") : sel === i ? "sel" : "idle";
            return (
              <button
                key={cid}
                disabled={!!fb || busy}
                onClick={() => onChoose(i)}
                className={`rounded-2xl border-4 p-2 transition ${state === "right" ? "border-land-500" : state === "wrong" ? "border-[#e5484d]" : state === "sel" ? "border-gold-400" : "border-transparent hover:border-ocean-400"}`}
                aria-label={`Silhouette ${LETTERS[i]}${fb ? `: ${q.choices[i]}` : ""}`}
              >
                <div className="origin-top scale-[0.62] sm:scale-75" style={{ height: 120 }}>
                  <CountrySilhouette id={cid} />
                </div>
                <div className="font-display font-bold text-navy-900">
                  {LETTERS[i]}
                  {fb && <span className="font-medium"> · {q.choices[i]}</span>}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className={`mt-4 grid gap-2.5 ${q.type === "true_false" ? "grid-cols-2" : "grid-cols-1"}`}>
          {q.choices.map((c, i) => {
            const state = fb ? (i === fb.answerIndex ? "right" : i === sel ? "wrong" : "idle") : "idle";
            return (
              <motion.button
                key={i}
                whileTap={fb ? undefined : { scale: 0.985 }}
                disabled={!!fb || busy}
                onClick={() => onChoose(i)}
                className={`choice flex min-h-[3.25rem] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold leading-snug transition sm:text-base ${
                  state === "right"
                    ? "border-land-600 bg-[#e6f4df] text-[#234f1a]"
                    : state === "wrong"
                      ? "border-[#e5484d] bg-[#fdecec] text-[#8f1f24]"
                      : sel === i
                        ? "border-ocean-500 bg-ocean-400/10 text-navy-900"
                        : fb
                          ? "border-parchment-200 bg-white text-navy-900/45"
                          : "border-parchment-200 bg-white text-navy-900 hover:border-ocean-400 hover:bg-ocean-400/5"
                }`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${state === "right" ? "bg-land-600 text-white" : state === "wrong" ? "bg-[#e5484d] text-white" : "bg-navy-900/[0.06] text-navy-700"}`}>
                  {state === "right" ? "✓" : state === "wrong" ? "✕" : q.type === "map" ? LETTERS[i] : i + 1}
                </span>
                {q.type === "figure_id" && q.figureIds?.[i] && <FigureBadge id={q.figureIds[i]} size={36} />}
                <span className="flex-1">{c}</span>
              </motion.button>
            );
          })}
        </div>
      )}
    </>
  );
}
