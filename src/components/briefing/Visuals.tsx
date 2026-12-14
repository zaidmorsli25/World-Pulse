"use client";
// Visual learning aids inside a briefing: key ideas (concept icons + terms), a connection map of
// who is involved, and a timeline. Deliberately small: the text is still the main event.
import { useState } from "react";
import { FIGURES_BY_ID } from "@/data/figures";
import { usePortrait } from "@/lib/client/portraits";
import { COUNTRY_BY_ID } from "@/lib/client/world";
import type { Involved, NewsEvent } from "@/lib/types";
import { useGame } from "../game/GameProvider";
import { CATEGORY_META, NavIcon } from "../ui/icons";
import { ConceptIcon, CONCEPTS, conceptsFor } from "./Concepts";

/** Key ideas: concept icons for the story, plus the briefing's own key terms. */
export function KeyIdeas({ e }: { e: NewsEvent }) {
  const ids = conceptsFor(e, 4);
  const terms = e.briefing.keyTerms ?? [];
  const [open, setOpen] = useState<string | null>(null);
  if (!ids.length && !terms.length) return null;
  return (
    <section className="mb-6 rounded-2xl bg-ocean-400/[0.07] p-4 ring-1 ring-ocean-400/20" aria-label="Key ideas">
      <h3 className="mb-2.5 flex items-center gap-2 font-display text-base font-bold text-navy-900">
        <NavIcon.bulb size={16} className="inline-block align-[-2px]" /> Key ideas in this story
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ids.map((id) => {
          const on = open === id;
          return (
            <button key={id} onClick={() => setOpen(on ? null : id)} aria-expanded={on} className={`flex flex-col items-center gap-1 rounded-2xl bg-white p-2.5 text-center ring-1 transition hover:-translate-y-0.5 ${on ? "ring-2 ring-ocean-500" : "ring-parchment-200"}`}>
              <ConceptIcon id={id} size={40} />
              <span className="text-sm font-bold leading-tight text-navy-900">{CONCEPTS[id].label}</span>
              {on && <span className="text-xs leading-snug text-navy-700">{CONCEPTS[id].meaning}</span>}
            </button>
          );
        })}
      </div>
      {!open && <p className="mt-2 text-xs text-navy-700/70">Tap an idea to see what it means.</p>}
      {terms.length > 0 && (
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          {terms.map((t) => (
            <div key={t.term} className="rounded-xl bg-white px-3 py-2 ring-1 ring-parchment-200">
              <dt className="text-sm font-bold text-navy-900">{t.term}</dt>
              <dd className="text-sm leading-snug text-navy-800">{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

const W = 640;
const H = 340;

function nodeLook(p: Involved) {
  const country = p.kind === "country" && p.ref ? COUNTRY_BY_ID.get(p.ref) : undefined;
  const fig = p.kind === "figure" && p.ref ? FIGURES_BY_ID.get(p.ref) : undefined;
  const color = p.kind === "country" ? "#2d86cc" : p.kind === "figure" ? "#8e4ec6" : p.kind === "organization" ? "#12a594" : "#c0712a";
  return { country, fig, color };
}

function Node({ p, x, y, onOpen }: { p: Involved; x: number; y: number; onOpen?: () => void }) {
  const { country, fig, color } = nodeLook(p);
  const photo = usePortrait(fig?.id);
  const pic = fig?.portrait ?? photo;
  const r = 24;
  const words = p.name.length > 22 ? p.name.slice(0, 21) + "…" : p.name;
  const clip = `cm-${p.name.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <g className={onOpen ? "cursor-pointer" : ""} onClick={onOpen} role={onOpen ? "button" : undefined} aria-label={onOpen ? `${p.name}: ${p.role}` : undefined} tabIndex={onOpen ? 0 : undefined} onKeyDown={(e) => onOpen && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}>
      <title>{`${p.name}: ${p.role}`}</title>
      <circle cx={x} cy={y} r={r + 4} fill={color} opacity=".18" />
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={color} strokeWidth="3" />
      {pic ? (
        <>
          <defs>
            <clipPath id={clip}>
              <circle cx={x} cy={y} r={r - 2} />
            </clipPath>
          </defs>
          <image href={pic.url} x={x - r} y={y - r} width={r * 2} height={r * 2} preserveAspectRatio="xMidYMin slice" clipPath={`url(#${clip})`} />
        </>
      ) : (
        <text x={x} y={y + 8} textAnchor="middle" fontSize="22">
          {country?.flag ?? (p.kind === "figure" ? "🧑‍💼" : p.kind === "organization" ? "🏛️" : "👥")}
        </text>
      )}
      <text x={x} y={y + r + 16} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0d1a2e" fontFamily="'Nunito Variable', system-ui" paintOrder="stroke" stroke="#fbf8f1" strokeWidth="4">
        {words}
      </text>
    </g>
  );
}

function EdgeLabel({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  const t = text.length > 26 ? text.slice(0, 25) + "…" : text;
  const w = t.length * 6.1 + 14;
  return (
    <g pointerEvents="none">
      <rect x={x - w / 2} y={y - 10} width={w} height={20} rx={10} fill="#fff" stroke={color} strokeWidth="1.5" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1f3a68" fontFamily="'Nunito Variable', system-ui">
        {t}
      </text>
    </g>
  );
}

function orderForCircle(people: Involved[], links: { from: string; to: string }[]): Involved[] {
  const adj = new Map(people.map((p) => [p.name, [] as string[]]));
  for (const l of links) {
    adj.get(l.from)?.push(l.to);
    adj.get(l.to)?.push(l.from);
  }
  const deg = (n: string) => adj.get(n)?.length ?? 0;
  const order: string[] = [];
  const seen = new Set<string>();
  for (const start of [...people.map((p) => p.name)].sort((a, b) => deg(b) - deg(a))) {
    if (seen.has(start)) continue;
    const q = [start];
    seen.add(start);
    while (q.length) {
      const n = q.shift()!;
      order.push(n);
      for (const m of [...(adj.get(n) ?? [])].sort((a, b) => deg(b) - deg(a)))
        if (!seen.has(m)) {
          seen.add(m);
          q.push(m);
        }
    }
  }
  // Leaves (actors with a single link) sit right next to the one they link to.
  const core = order.filter((n) => deg(n) > 1);
  const out = core.length ? [...core] : [...order];
  if (core.length)
    for (const n of order) {
      if (deg(n) > 1) continue;
      const nb = adj.get(n)?.[0];
      const at = nb ? out.indexOf(nb) : -1;
      if (at < 0) out.push(n);
      else out.splice(at + 1, 0, n);
    }
  return out.map((n) => people.find((p) => p.name === n)!);
}

/**
 * Connection map. With the briefing's own `connections` it draws who does what to whom; older
 * briefings fall back to a hub with each actor's role on its spoke.
 */
export function ConnectionMap({ e }: { e: NewsEvent }) {
  const { openFigure, openEvent, flyToCountry, openCountry } = useGame();
  const all = e.briefing.involved.slice(0, 8);
  const links = (e.briefing.connections ?? []).filter((c) => all.some((p) => p.name === c.from) && all.some((p) => p.name === c.to));
  const hub = links.length < 2;
  // Around the circle, put linked actors next to each other (breadth-first from the busiest one),
  // which keeps lines short and mostly uncrossed.
  const people = hub ? all : orderForCircle(all, links);
  if (people.length < 2) return null;
  const meta = CATEGORY_META[e.category];
  const cx = W / 2;
  const cy = H / 2 - 6;
  const rx = hub ? 235 : 230;
  const ry = hub ? 112 : 118;
  const pos = new Map(people.map((p, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / people.length + (people.length === 2 ? Math.PI / 2 : 0);
    return [p.name, { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }];
  }));
  const open = (p: Involved) => {
    const { country, fig } = nodeLook(p);
    if (fig) return () => openFigure(fig.id);
    if (country)
      return () => {
        openEvent(null);
        flyToCountry(country.id);
        openCountry(country.id);
      };
    return undefined;
  };
  return (
    <figure className="mb-3 overflow-hidden rounded-2xl bg-[#fbf8f1] ring-1 ring-parchment-200">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={hub ? "Who is involved and their role" : "How the people and countries in this story are connected"}>
        <defs>
          <pattern id="cm-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#e3dccb" />
          </pattern>
          <marker id="cm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#7c8ca5" />
          </marker>
        </defs>
        <rect width={W} height={H} fill="url(#cm-dots)" />
        {hub
          ? people.map((p) => {
              const q = pos.get(p.name)!;
              return <line key={p.name} x1={cx} y1={cy} x2={q.x} y2={q.y} stroke={nodeLook(p).color} strokeWidth="2.5" strokeDasharray="1 6" strokeLinecap="round" opacity=".7" />;
            })
          : links.map((l, i) => {
              const a = pos.get(l.from)!;
              const b = pos.get(l.to)!;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const len = Math.hypot(dx, dy) || 1;
              const pad = 32;
              return <line key={i} x1={a.x + (dx / len) * pad} y1={a.y + (dy / len) * pad} x2={b.x - (dx / len) * pad} y2={b.y - (dy / len) * pad} stroke="#7c8ca5" strokeWidth="2.2" markerEnd="url(#cm-arrow)" />;
            })}
        {hub && (
          <g>
            <circle cx={cx} cy={cy} r="34" fill={meta.color} stroke="#fff" strokeWidth="4" />
            <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="'Fredoka Variable', system-ui">
              The story
            </text>
          </g>
        )}
        {hub
          ? people.map((p) => {
              const q = pos.get(p.name)!;
              return <EdgeLabel key={`l${p.name}`} x={(cx + q.x) / 2} y={(cy + q.y) / 2} text={p.role} color={nodeLook(p).color} />;
            })
          : links.map((l, i) => {
              const a = pos.get(l.from)!;
              const b = pos.get(l.to)!;
              return <EdgeLabel key={`l${i}`} x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} text={l.label} color="#7c8ca5" />;
            })}
        {people.map((p) => {
          const q = pos.get(p.name)!;
          return <Node key={p.name} p={p} x={q.x} y={q.y} onOpen={open(p)} />;
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-parchment-200 px-3 py-2 text-xs text-navy-700/80">
        {(
          [
            ["#2d86cc", "Country"],
            ["#8e4ec6", "Person"],
            ["#12a594", "Organisation"],
            ["#c0712a", "Group"],
          ] as const
        )
          .filter(([, k]) => people.some((p) => ({ Country: "country", Person: "figure", Organisation: "organization", Group: "group" })[k] === p.kind))
          .map(([c, k]) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} /> {k}
            </span>
          ))}
        <span className="ml-auto">Tap a country or person to learn more</span>
      </figcaption>
    </figure>
  );
}

/** Key moments, oldest first. Horizontal on wide screens, vertical on phones. */
export function StoryTimeline({ e }: { e: NewsEvent }) {
  const t = e.briefing.timeline ?? [];
  if (t.length < 2) return null;
  const color = CATEGORY_META[e.category].color;
  return (
    <div className="mt-4 rounded-2xl bg-[#fbf8f1] p-4 ring-1 ring-parchment-200" aria-label="Timeline">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-navy-700/70"><NavIcon.timeline size={12} className="inline-block align-[-2px]" /> Timeline</p>
      <ol className="hidden items-start sm:flex">
        {t.map((x, i) => (
          <li key={i} className="relative flex-1 px-1.5 text-center">
            {i < t.length - 1 && <span className="absolute left-1/2 top-[7px] h-0.5 w-full" style={{ background: color, opacity: 0.4 }} />}
            <span className="relative mx-auto block h-4 w-4 rounded-full ring-4 ring-[#fbf8f1]" style={{ background: i === t.length - 1 ? color : "#fff", border: `3px solid ${color}` }} />
            <span className="mt-1.5 block text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
              {x.when}
            </span>
            <span className="mt-0.5 block text-sm leading-snug text-navy-900">{x.text}</span>
          </li>
        ))}
      </ol>
      <ol className="relative grid gap-3 sm:hidden">
        <span className="absolute bottom-2 left-[7px] top-2 w-0.5" style={{ background: color, opacity: 0.4 }} aria-hidden />
        {t.map((x, i) => (
          <li key={i} className="relative flex gap-3">
            <span className="relative mt-1 block h-4 w-4 shrink-0 rounded-full" style={{ background: i === t.length - 1 ? color : "#fff", border: `3px solid ${color}` }} />
            <span>
              <span className="block text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
                {x.when}
              </span>
              <span className="block text-sm leading-snug text-navy-900">{x.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------- analysis aids (Dec 2026)

const LIKELIHOOD_STYLE: Record<string, { label: string; pct: number; color: string }> = {
  "almost-certain": { label: "Almost certain", pct: 97, color: "#15803d" },
  "very-likely": { label: "Very likely", pct: 87, color: "#16a34a" },
  likely: { label: "Likely", pct: 67, color: "#65a30d" },
  even: { label: "Roughly even", pct: 50, color: "#ca8a04" },
  unlikely: { label: "Unlikely", pct: 32, color: "#ea580c" },
  "very-unlikely": { label: "Very unlikely", pct: 12, color: "#dc2626" },
  remote: { label: "Almost no chance", pct: 3, color: "#991b1b" },
};

/** How each side describes its own position. */
export function Perspectives({ e }: { e: NewsEvent }) {
  const list = e.briefing.perspectives ?? [];
  if (list.length < 2) return null;
  const tints = ["#3e8ed0", "#d6409f", "#e0a526", "#12a594"];
  return (
    <section className="mb-6">
      <h3 className="mb-1 flex items-center gap-2 font-display text-lg font-bold text-navy-900">
        <NavIcon.users size={16} className="inline-block align-[-2px]" /> How each side sees it
      </h3>
      <p className="mb-3 text-xs text-navy-700/70">Each party in its own terms, as reported. Understanding a view is not the same as agreeing with it.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((p, i) => {
          const inv = e.briefing.involved.find((x) => x.name === p.actor);
          const flag = inv?.kind === "country" && inv.ref ? COUNTRY_BY_ID.get(inv.ref)?.flag : undefined;
          return (
            <div key={p.actor} className="relative rounded-2xl border-2 bg-white p-4 pt-3 shadow-sm" style={{ borderColor: `${tints[i % 4]}55` }}>
              <div className="mb-1.5 flex items-center gap-2 font-display text-sm font-bold" style={{ color: tints[i % 4] }}>
                <span className="text-lg">{flag ?? (inv?.kind === "figure" ? "🧑‍💼" : inv?.kind === "organization" ? "🏛️" : "👥")}</span>
                {p.actor}
              </div>
              <p className="text-[15px] leading-relaxed text-navy-800">
                <span className="mr-1 font-serif text-2xl leading-none" style={{ color: tints[i % 4] }} aria-hidden>
                  “
                </span>
                {p.view}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Possible futures with estimative likelihoods and signposts to watch. */
export function Scenarios({ e }: { e: NewsEvent }) {
  const list = e.briefing.scenarios ?? [];
  if (list.length < 2) return null;
  return (
    <section className="mb-6 rounded-2xl bg-gradient-to-br from-navy-900 to-[#1c2f55] p-5 text-white">
      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
        <NavIcon.telescope size={16} className="inline-block align-[-2px]" /> Scenarios to watch
      </h3>
      <p className="mt-0.5 text-xs text-white/60">WorldPulse analysis, not reporting. Likelihoods use the estimative scale intelligence analysts use.</p>
      <div className="mt-4 space-y-3">
        {list.map((s) => {
          const st = LIKELIHOOD_STYLE[s.likelihood] ?? LIKELIHOOD_STYLE.even;
          return (
            <div key={s.name} className="rounded-xl bg-white/[0.06] p-4 ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display font-bold">{s.name}</div>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: `${st.color}33`, color: "#fff", boxShadow: `inset 0 0 0 1px ${st.color}` }}>
                  {st.label}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${st.pct}%`, background: st.color }} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/85">{s.text}</p>
              <p className="mt-2 text-xs text-gold-300">
                <span className="font-bold uppercase tracking-wider">Signpost:</span> <span className="text-white/80">{s.signpost}</span>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
