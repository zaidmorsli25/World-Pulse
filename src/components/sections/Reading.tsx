"use client";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { GUIDES, GUIDES_BY_ID, type Guide } from "@/data/explainers";
import type { PublicTrend } from "@/lib/trends";
import type { Claim, NewsEvent, SourceRef } from "@/lib/types";
import { useGame } from "../game/GameProvider";
import { fmtDay, SectionPanel } from "../ui/bits";

/**
 * Reading Room: a calm, no-quiz way to read the big trends and the stories behind them.
 * Everything here comes from the news payload, which the offline wrapper keeps on the device,
 * so it works on a plane once the game has been opened online.
 */

function Paras({ claims }: { claims: Claim[] }) {
  if (!claims?.length) return null;
  return (
    <>
      {claims.map((c, i) => (
        <p key={i} className="mb-2 leading-relaxed">
          {c.text}
        </p>
      ))}
    </>
  );
}

function Sources({ sources }: { sources: SourceRef[] }) {
  if (!sources?.length) return null;
  return (
    <div className="mt-3 border-t border-parchment-200 pt-2 text-sm">
      <p className="font-semibold text-navy-800">Read the original reporting</p>
      <ul className="mt-1 space-y-1">
        {sources.map((s) => (
          <li key={s.id}>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noreferrer" className="text-ocean-600 underline">
                {s.publication}: {s.headline}
              </a>
            ) : (
              <span>
                {s.publication}: {s.headline}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StoryArticle({ e }: { e: NewsEvent }) {
  const b = e.briefing;
  return (
    <div className="space-y-4 text-[17px] text-navy-900">
      <section>
        <h4 className="mb-1 font-display text-lg font-bold">What happened</h4>
        <Paras claims={b.whatHappened} />
      </section>
      {b.background?.length > 0 && (
        <section>
          <h4 className="mb-1 font-display text-lg font-bold">Background</h4>
          <Paras claims={b.background} />
        </section>
      )}
      {b.involved?.length > 0 && (
        <section>
          <h4 className="mb-1 font-display text-lg font-bold">Who is involved</h4>
          <ul className="space-y-1">
            {b.involved.map((p, i) => (
              <li key={i}>
                <b>{p.name}</b>: {p.role}
              </li>
            ))}
          </ul>
        </section>
      )}
      {b.whyItMatters?.length > 0 && (
        <section>
          <h4 className="mb-1 font-display text-lg font-bold">Why it matters</h4>
          <Paras claims={b.whyItMatters} />
        </section>
      )}
      {b.whatNext?.length > 0 && (
        <section>
          <h4 className="mb-1 font-display text-lg font-bold">What to watch next</h4>
          <Paras claims={b.whatNext} />
        </section>
      )}
      {b.timeline && b.timeline.length > 0 && (
        <section>
          <h4 className="mb-1 font-display text-lg font-bold">Timeline</h4>
          <ul className="space-y-1">
            {b.timeline.map((t, i) => (
              <li key={i}>
                <b>{t.when}</b>: {t.text}
              </li>
            ))}
          </ul>
        </section>
      )}
      {b.keyTerms && b.keyTerms.length > 0 && (
        <section>
          <h4 className="mb-1 font-display text-lg font-bold">Key terms</h4>
          <ul className="space-y-1">
            {b.keyTerms.map((k, i) => (
              <li key={i}>
                <b>{k.term}</b>: {k.meaning}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Sources sources={e.sources} />
    </div>
  );
}

function StoryCard({ e, note }: { e: NewsEvent; note?: string }) {
  return (
    <details className="group rounded-2xl bg-white/80 ring-1 ring-parchment-200 open:bg-white">
      <summary className="flex cursor-pointer list-none items-start gap-3 p-4">
        <span className="mt-1 text-navy-500 transition group-open:rotate-90">▶</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-navy-900">{e.title}</span>
          <span className="block text-xs text-navy-700/70">
            {fmtDay(e.eventDate)} · {e.briefing.readingMinutes || 2} min read
          </span>
          {note && <span className="mt-1 block text-sm text-navy-700">{note}</span>}
        </span>
      </summary>
      <div className="px-4 pb-5 sm:px-10">
        <StoryArticle e={e} />
      </div>
    </details>
  );
}

function TrendBlock({ t, byId }: { t: PublicTrend; byId: Map<string, NewsEvent> }) {
  return (
    <article className="rounded-3xl bg-parchment-50 p-5 ring-1 ring-parchment-200">
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />
        <h3 className="font-display text-xl font-bold text-navy-900">{t.name}</h3>
      </div>
      <p className="mt-1 text-sm italic text-navy-700">{t.cause}</p>
      {GUIDES_BY_ID.get(t.id) && (
        <div className="mt-3">
          <GuideCard g={GUIDES_BY_ID.get(t.id)!} />
        </div>
      )}
      <div className="mt-3 space-y-2 text-[17px] leading-relaxed text-navy-900">
        {t.summary.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {t.timeline?.length > 0 && (
        <div className="mt-4">
          <h4 className="font-display font-bold text-navy-900">How it got here</h4>
          <ul className="mt-1 space-y-1 text-navy-900">
            {t.timeline.map((x, i) => (
              <li key={i}>
                <b>{x.date}</b>: {x.text}
              </li>
            ))}
          </ul>
        </div>
      )}
      <h4 className="mt-4 font-display font-bold text-navy-900">The stories behind it</h4>
      <div className="mt-2 space-y-2">
        {t.links.map((l) => {
          const e = byId.get(l.eventId);
          if (e) return <StoryCard key={l.eventId} e={e} note={`${l.label}: ${l.note}`} />;
          return (
            <div key={l.eventId} className="rounded-2xl bg-white/60 p-4 ring-1 ring-parchment-200">
              <p className="font-semibold text-navy-900">{l.eventTitle}</p>
              <p className="text-sm text-navy-700">
                {l.label}: {l.note}
              </p>
              {l.source.url && (
                <a href={l.source.url} target="_blank" rel="noreferrer" className="text-sm text-ocean-600 underline">
                  {l.source.publication}: {l.source.headline}
                </a>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}

function GuideView({ g }: { g: Guide }) {
  return (
    <article className="space-y-5 text-[17px] leading-relaxed text-navy-900">
      <p className="text-navy-700">{g.dek}</p>
      <p className="text-xs text-navy-700/70">
        {g.minutes} min read · facts checked {g.asOf}
      </p>
      {g.chapters.map((c) => (
        <section key={c.heading}>
          <h4 className="mb-2 font-display text-xl font-bold">{c.heading}</h4>
          {c.paragraphs.map((p, i) => (
            <p key={i} className="mb-3">
              {p}
            </p>
          ))}
        </section>
      ))}
      <section>
        <h4 className="mb-2 font-display text-xl font-bold">Key players</h4>
        <ul className="space-y-1.5">
          {g.players.map((p) => (
            <li key={p.name}>
              <b>{p.name}</b>: {p.role}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h4 className="mb-2 font-display text-xl font-bold">Words to know</h4>
        <ul className="space-y-1.5">
          {g.terms.map((t) => (
            <li key={t.term}>
              <b>{t.term}</b>: {t.meaning}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h4 className="mb-2 font-display text-xl font-bold">What to watch</h4>
        <ul className="list-disc space-y-1 pl-5">
          {g.watch.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>
      <div className="border-t border-parchment-200 pt-2 text-sm">
        <p className="font-semibold text-navy-800">Reporting this guide draws on</p>
        <ul className="mt-1 space-y-1">
          {g.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="text-ocean-600 underline">
                {s.publication}: {s.headline}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function GuideCard({ g, open }: { g: Guide; open?: boolean }) {
  return (
    <details open={open} className="group rounded-3xl bg-white/85 ring-1 ring-parchment-200">
      <summary className="flex cursor-pointer list-none items-start gap-3 p-5">
        <span className="mt-1 text-navy-500 transition group-open:rotate-90">▶</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-xl font-bold text-navy-900">In depth: {g.title}</span>
          <span className="block text-sm text-navy-700">{g.minutes} min read</span>
        </span>
      </summary>
      <div className="px-5 pb-6 sm:px-10">
        <GuideView g={g} />
      </div>
    </details>
  );
}

export function ReadingSection() {
  const { news } = useGame();
  const [tab, setTab] = useState<"guides" | "trends" | "stories">("guides");
  const [full, setFull] = useState(false);
  const events = useMemo(() => [...(news?.events ?? [])].sort((a, b) => b.importance.score - a.importance.score), [news]);
  const byId = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const trends = (news?.trends ?? []).filter((t) => t.status === "active");
  const offline = typeof navigator !== "undefined" && !navigator.onLine;

  const body = (
    <>
      {offline && <p className="mb-3 rounded-2xl bg-gold-300/30 px-4 py-2 text-sm text-navy-900">You&apos;re offline. Showing what is saved on this device.</p>}
      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            ["guides", `In-depth guides (${GUIDES.length})`],
            ["trends", `Big trends (${trends.length})`],
            ["stories", `All stories (${events.length})`],
          ] as const
        ).map(([id, label]) => (
          <button key={id} className={`btn !py-1.5 text-sm ${tab === id ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
        <button className="btn btn-ghost ml-auto !py-1.5 text-sm" onClick={() => setFull((f) => !f)}>
          {full ? "✕ Exit full screen" : "⤢ Full screen"}
        </button>
      </div>
      <div className="mx-auto max-w-3xl space-y-5 pb-10">
        {tab === "guides" && GUIDES.map((g) => <GuideCard key={g.id} g={g} />)}
        {tab === "trends" &&
          (trends.length ? trends.map((t) => <TrendBlock key={t.id} t={t} byId={byId} />) : <p className="text-navy-700">No trends are active right now.</p>)}
        {tab === "stories" && (events.length ? events.map((e) => <StoryCard key={e.id} e={e} />) : <p className="text-navy-700">No stories saved yet.</p>)}
        <p className="text-xs text-navy-700/70">Written in WorldPulse&apos;s own words from the approved outlets. Tap a source to read the full article (needs a connection).</p>
      </div>
    </>
  );

  if (full && typeof document !== "undefined")
    return createPortal(
      <div className="fixed inset-0 z-[1000] overflow-y-auto bg-parchment-50 px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
        <h1 className="mb-3 font-display text-2xl font-bold text-navy-900">Reading Room</h1>
        {body}
      </div>,
      document.body,
    );

  return (
    <SectionPanel title="Reading Room" subtitle="Sit back and read. No quizzes, no timers. Saved on this device for offline reading.">
      {body}
    </SectionPanel>
  );
}
