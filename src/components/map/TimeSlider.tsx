"use client";
// The map's time slider: today's stories, or everything from the past week or month. Stories that
// have left the map come back as read-only markers, clearly dated.
import { useEffect, useMemo, useState } from "react";
import type { Backend } from "@/lib/client/backend";
import type { NewsEvent } from "@/lib/types";
import { ClaimList } from "../briefing/Claims";
import { fmtDay } from "../ui/bits";
import { CATEGORY_META, CategoryIcon, NavIcon } from "../ui/icons";
import { Modal } from "../ui/Modal";

export type Era = "today" | "week" | "month";
const ERAS: { id: Era; label: string; days: number }[] = [
  { id: "today", label: "Today", days: 0 },
  { id: "week", label: "Past week", days: 7 },
  { id: "month", label: "Past month", days: 30 },
];

/** Loads the archive the first time the slider leaves "Today". */
export function useArchive(backend: Backend, era: Era) {
  const [events, setEvents] = useState<NewsEvent[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (era === "today" || events || failed) return;
    let alive = true;
    backend
      .archive()
      .then((r) => alive && setEvents(r.events))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [backend, era, events, failed]);
  const shown = useMemo(() => {
    if (era === "today" || !events) return [];
    const days = ERAS.find((x) => x.id === era)!.days;
    const from = Date.now() - days * 86400000;
    return events.filter((e) => Date.parse(e.eventDate) >= from || Date.parse(e.updatedAt) >= from);
  }, [era, events]);
  return { archived: shown, loading: era !== "today" && !events && !failed, failed };
}

export function TimeSlider({ era, setEra, count, loading, failed }: { era: Era; setEra: (e: Era) => void; count: number; loading: boolean; failed: boolean }) {
  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1" data-testid="time-slider">
      <div className="flex items-center gap-1 rounded-2xl bg-navy-900/85 p-1 shadow-game backdrop-blur" role="group" aria-label="Show stories from">
        <span className="hidden pl-2 pr-1 text-white/70 sm:block" aria-hidden>
          <NavIcon.clock size={16} />
        </span>
        {ERAS.map((x) => (
          <button key={x.id} onClick={() => setEra(x.id)} aria-pressed={era === x.id} className={`rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${era === x.id ? "bg-gold-400 text-navy-900" : "text-white hover:bg-white/10"}`}>
            {x.label}
          </button>
        ))}
      </div>
      {era !== "today" && (
        <p className="max-w-[17rem] rounded-2xl bg-navy-950/80 px-3 py-1 text-center text-[11px] font-semibold text-white/85 sm:max-w-none" role="status">
          {loading ? "Loading past stories…" : failed ? "Past stories could not load. Try again later." : count === 0 ? "No older stories in this period yet. The archive fills as stories leave the map." : `${count} earlier ${count === 1 ? "story" : "stories"} shown faded with ${count === 1 ? "its" : "their"} date, for reading only`}
        </p>
      )}
    </div>
  );
}

/** A past story, read-only: what happened, why it mattered and the sources, with its dates. */
export function ArchiveCard({ event: e, onClose }: { event: NewsEvent | null; onClose: () => void }) {
  const meta = e ? CATEGORY_META[e.category] : null;
  return (
    <Modal open={!!e} onClose={onClose} label={e ? `Archived story: ${e.title}` : "Archived story"} wide>
      {e && meta && (
        <div className="flex max-h-[88dvh] flex-col">
          <header className="shrink-0 px-5 pb-4 pt-6 text-white sm:px-8" style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.dark})` }}>
            <div className="flex flex-wrap items-center gap-2 pr-10 text-xs font-bold uppercase tracking-wider">
              <CategoryIcon category={e.category} size={15} /> {meta.label}
              <span className="rounded-full bg-black/25 px-2 py-0.5">From the archive</span>
            </div>
            <h2 className="mt-1.5 pr-8 font-display text-2xl font-bold leading-tight">{e.title}</h2>
            <p className="mt-1 text-sm text-white/85">
              Happened {fmtDay(e.eventDate)} · last updated {fmtDay(e.updatedAt)} · {e.sources.length} source{e.sources.length === 1 ? "" : "s"}
            </p>
          </header>
          <div className="scroll-thin flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-8">
            <p className="rounded-2xl bg-parchment-100 px-4 py-2.5 text-sm text-navy-800">This story has left the live map, so it may be out of date. It is kept here for reading, with no quiz.</p>
            <section>
              <h3 className="mb-2 font-display text-lg font-bold text-navy-900">What happened</h3>
              <ClaimList claims={e.briefing.whatHappened} sources={e.sources} />
            </section>
            {e.briefing.whyItMatters.length > 0 && (
              <section>
                <h3 className="mb-2 font-display text-lg font-bold text-navy-900">Why it mattered</h3>
                <ClaimList claims={e.briefing.whyItMatters} sources={e.sources} />
              </section>
            )}
            {e.briefing.background.length > 0 && (
              <section>
                <h3 className="mb-2 font-display text-lg font-bold text-navy-900">Background</h3>
                <ClaimList claims={e.briefing.background} sources={e.sources} />
              </section>
            )}
            <section>
              <h3 className="mb-2 font-display text-lg font-bold text-navy-900">Sources</h3>
              <ul className="space-y-1.5 text-sm">
                {e.sources.map((s) => (
                  <li key={s.id}>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ocean-700">{s.publication}</span>
                    <span className="text-[11px] text-navy-700/70"> · {fmtDay(s.publishedAt)}</span>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="block font-semibold text-navy-900 underline decoration-navy-900/25 underline-offset-2">
                        {s.headline}
                      </a>
                    ) : (
                      <span className="block text-navy-800">{s.headline}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </Modal>
  );
}
