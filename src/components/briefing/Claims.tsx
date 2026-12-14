"use client";
// Labelled statements with tappable evidence. Every statement in a briefing says how certain it
// is, and (for live news) which published reports support it.
import { useState } from "react";
import type { Claim, ClaimKind, SourceRef } from "@/lib/types";
import { ping } from "@/lib/client/metric";
import { fmtDate } from "../ui/bits";
import { NavIcon } from "../ui/icons";

export const CLAIM_KIND: Record<ClaimKind, { label: string; cls: string; tip: string }> = {
  fact: { label: "Confirmed", cls: "bg-land-500/15 text-land-600", tip: "The reporting establishes this" },
  allegation: { label: "Claim", cls: "bg-[#f97316]/15 text-[#b45309]", tip: "Said by one side; not independently confirmed" },
  disputed: { label: "Disputed", cls: "bg-[#e5484d]/15 text-[#b4262b]", tip: "Credible accounts disagree about this" },
  opinion: { label: "Analysis", cls: "bg-[#8e4ec6]/15 text-[#6b2fa3]", tip: "An interpretation of events, not an event" },
  prediction: { label: "Outlook", cls: "bg-ocean-400/15 text-ocean-700", tip: "What may happen; uncertain" },
};

/** "BBC News", "AP + 2" */
function sourceSummary(refs: SourceRef[]): string {
  const pubs = [...new Set(refs.map((r) => (r.publication === "Associated Press" ? "AP" : r.publication === "The New York Times" ? "NYT" : r.publication === "The Wall Street Journal" ? "WSJ" : r.publication)))];
  return pubs.length <= 1 ? (pubs[0] ?? "") : `${pubs[0]} + ${pubs.length - 1}`;
}

/**
 * A confirmed report that someone said something. The saying is established; whether what they
 * said is true is a separate question, so it gets its own label.
 */
const SAID = /\b(said|says|say|stated|announced|declared|claimed|told|according to|insisted|warned|promised|vowed|pledged|denied|argued)\b/i;
export const isStatement = (c: Claim) => c.kind === "fact" && SAID.test(c.text);
const STATEMENT = { label: "Statement", cls: "bg-[#6b2fa3]/12 text-[#5a2590]", tip: "It is confirmed that this was said. Whether it is true is a separate question" };

function ClaimRow({ c, sources, size }: { c: Claim; sources: Map<string, SourceRef>; size: "md" | "lg" }) {
  const [open, setOpen] = useState(false);
  const refs = (c.sources ?? []).map((id) => sources.get(id)).filter((s): s is SourceRef => !!s);
  const k = isStatement(c) ? STATEMENT : (CLAIM_KIND[c.kind] ?? CLAIM_KIND.fact);
  return (
    <li className={`leading-relaxed text-navy-900 ${size === "lg" ? "text-[17px]" : ""}`}>
      <div className="flex gap-3">
        <span className={`chip mt-1 h-fit w-[5.4rem] shrink-0 justify-center ${k.cls}`} title={k.tip}>
          {k.label}
        </span>
        <span className="min-w-0">
          {c.text}{" "}
          {refs.length > 0 && (
            <button
              onClick={() => {
                if (!open) ping("source_open");
                setOpen((o) => !o);
              }}
              aria-expanded={open} className="ml-0.5 inline-flex translate-y-[-1px] items-center gap-1 rounded-full border border-navy-900/15 bg-white px-2 py-px align-middle text-[11px] font-semibold text-navy-700 transition hover:border-ocean-500 hover:text-ocean-700" title="Show the reporting behind this statement">
              <NavIcon.link size={11} />
              {sourceSummary(refs)}
            </button>
          )}
        </span>
      </div>
      {open && (
        <ul className="ml-[6.15rem] mt-1.5 space-y-1.5 rounded-xl border border-navy-900/10 bg-white p-2.5 text-sm">
          {refs.map((s) => (
            <li key={s.id}>
              <span className="text-[11px] font-bold uppercase tracking-wider text-ocean-700">{s.publication}</span>
              <span className="text-[11px] text-navy-700/70"> · published {fmtDate(s.publishedAt)}</span>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="block font-semibold text-navy-900 underline decoration-navy-900/25 underline-offset-2 hover:decoration-ocean-500">
                  {s.headline} ↗
                </a>
              ) : (
                <span className="block text-navy-800">{s.headline}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function ClaimList({ claims, sources, size = "md" }: { claims: Claim[]; sources?: SourceRef[]; size?: "md" | "lg" }) {
  const map = new Map((sources ?? []).filter((s) => s.publication !== "Demo").map((s) => [s.id, s]));
  return (
    <ul className={size === "lg" ? "space-y-3.5" : "space-y-2.5"}>
      {claims.map((c, i) => (
        <ClaimRow key={i} c={c} sources={map} size={size} />
      ))}
    </ul>
  );
}
