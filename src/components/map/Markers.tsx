"use client";
import { updatedSinceStudied } from "@/lib/learn/newsLesson";
import type { GeoProjection } from "d3-geo";
import type { ZoomTransform } from "d3-zoom";
import { AnimatePresence, motion } from "framer-motion";
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { sound } from "@/lib/client/sound";
import type { NewsEvent, Tier } from "@/lib/types";
import { dayKey, localNow } from "@/lib/game/engine";
import { useGame } from "../game/GameProvider";
import { CATEGORY_META, CategoryIcon, Coin, NavIcon } from "../ui/icons";

export const TIER_SIZE: Record<Tier, number> = { minor: 30, notable: 36, significant: 44, major: 52, global: 62 };
export const TIER_LABEL: Record<Tier, string> = { minor: "Minor", notable: "Notable", significant: "Significant", major: "Major", global: "Global" };

interface Placed {
  e: NewsEvent;
  /** position on the un-zoomed map */
  bx: number;
  by: number;
  /** position at the current zoom level, before panning (only used for clustering) */
  x: number;
  y: number;
  size: number;
}
interface Group {
  x: number;
  y: number;
  members: Placed[];
}

/**
 * Moves every marker to its spot for the given zoom/pan. Called directly from the map's zoom
 * handler (and after each render), so markers move in the very same frame as the map itself
 * instead of a frame later, which is what made them wobble during fast drags.
 */
export function positionMarkers(layer: HTMLElement | null, t: ZoomTransform) {
  if (!layer) return;
  const w = layer.clientWidth;
  const h = layer.clientHeight;
  layer.querySelectorAll<HTMLElement>("[data-bx]").forEach((el) => {
    const x = t.applyX(Number(el.dataset.bx));
    const y = t.applyY(Number(el.dataset.by));
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.style.visibility = x < -80 || y < -80 || x > w + 80 || y > h + 80 ? "hidden" : "";
  });
}

/** Browsers send emulated mouse events right after a tap; those are not real hovers. */
let lastTouchAt = 0;
const isRealHover = (pointerType: string) => pointerType !== "touch" && Date.now() - lastTouchAt > 800;

export interface MarkerExtras {
  /** colors of the trends this story belongs to */
  dots?: string[];
  /** faded because another trend or story is in focus */
  dim?: boolean;
  /** pointer or keyboard focus entered/left the marker */
  onHover?: (on: boolean) => void;
}

export function MarkerButton({ e, size, done, onClick, tabIndex, dots, dim, onHover }: { e: NewsEvent; size: number; done: boolean; onClick: (pointerType: string) => void; tabIndex?: number } & MarkerExtras) {
  const lastPointer = useRef("mouse");
  // the hover card opens downward for markers near the top of the screen, where the toolbar sits
  const [below, setBelow] = useState(false);
  const place = (el: HTMLElement) => setBelow(el.getBoundingClientRect().top < 300);
  const { player, news } = useGame();
  const meta = CATEGORY_META[e.category];
  const rec = player.quizRecords[e.quizId];
  const partial = !!rec?.partial;
  const finished = !!rec && !partial;
  done = finished;
  const old = !!e.archived;
  const updated = updatedSinceStudied(e, rec);
  const answered = partial ? (rec.answers ?? []).filter((a) => a !== null).length : 0;
  const questions = partial ? (rec.answers ?? []).length : 0;
  const mission = player.career?.mission;
  const recommended = !old && !finished && !!mission && mission.day === dayKey(localNow()) && !mission.claimed && mission.steps.some((st) => st.kind === "story" && !st.done && st.eventId === e.id);
  const fresh = !old && !e.isDemo && Date.now() - Date.parse(e.eventDate) < 18 * 3600_000;
  const coinsLeft = Math.max(0, (news?.maxCoins?.[e.id] ?? 0) - (rec?.coinsAwarded ?? 0));
  const first = e.briefing.whatHappened[0]?.text ?? "";
  const global = e.importance.tier === "global" || e.importance.tier === "major";
  return (
    <motion.button
      type="button"
      tabIndex={tabIndex}
      onPointerDown={(ev) => {
        lastPointer.current = ev.pointerType;
        if (ev.pointerType === "touch") lastTouchAt = Date.now();
      }}
      onPointerEnter={(ev) => {
        place(ev.currentTarget);
        if (isRealHover(ev.pointerType)) onHover?.(true);
      }}
      onPointerLeave={(ev) => isRealHover(ev.pointerType) && onHover?.(false)}
      onFocus={(ev) => {
        place(ev.currentTarget);
        if (ev.currentTarget.matches(":focus-visible")) onHover?.(true);
      }}
      onBlur={() => onHover?.(false)}
      onClick={(ev) => {
        ev.stopPropagation();
        sound.play("click");
        // a keyboard "click" has no pointer down before it
        const pt = (ev.nativeEvent as PointerEvent).pointerType || lastPointer.current;
        if (pt === "touch") lastTouchAt = Date.now();
        onClick(ev.detail === 0 && !pt ? "keyboard" : pt);
        lastPointer.current = "mouse";
      }}
      whileHover={{ scale: 1.12, y: -3 }}
      whileTap={{ scale: 0.92 }}
      className="group relative grid place-items-center rounded-[28%] text-white outline-none"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(160deg, ${meta.color} 0%, ${meta.dark} 100%)`,
        boxShadow: `0 ${size * 0.1}px 0 ${meta.dark}, 0 ${size * 0.16}px ${size * 0.3}px rgba(8,17,31,0.45), inset 0 2px 0 rgba(255,255,255,0.35)`,
        border: "2px solid rgba(255,255,255,0.85)",
        outline: recommended ? "3px solid #f7c552" : undefined,
        outlineOffset: recommended ? 3 : undefined,
        opacity: dim ? 0.32 : old ? 0.62 : done ? 0.7 : 1,
        filter: dim ? "saturate(0.4)" : old ? "saturate(0.25)" : done ? "saturate(0.55)" : undefined,
        transition: "opacity 200ms, filter 200ms",
      }}
      aria-label={`${old ? `Archived story from ${new Date(e.eventDate).toLocaleDateString(undefined, { month: "long", day: "numeric" })}: ${e.title}. ` : ""}${meta.label} story: ${e.title}. Importance ${TIER_LABEL[e.importance.tier]}.${done ? " Completed." : partial ? ` In progress, ${answered} of ${questions} questions answered.` : ""}${recommended ? " In today's mission." : ""}`}
    >
      {old && <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-900/90 px-1.5 text-[9px] font-bold text-white/90">{new Date(e.eventDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>}
      {global && !done && !old && <span className="absolute inset-0 -z-10 animate-pulseRing rounded-[28%]" style={{ background: meta.color }} />}
      <CategoryIcon category={e.category} size={size * 0.58} />
      {done && (
        <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-land-500 text-white ring-2 ring-white">
          <NavIcon.check size={12} />
        </span>
      )}
      {partial && (
        <span className="absolute -right-2 -top-2 grid h-[22px] w-[22px] place-items-center rounded-full ring-2 ring-white" style={{ background: `conic-gradient(#2d86cc ${(answered / Math.max(1, questions)) * 360}deg, #dbe6f2 0deg)` }} aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-white" />
        </span>
      )}
      {recommended && !partial && (
        <span className="absolute -right-2 -top-2 grid h-[22px] w-[22px] place-items-center rounded-full bg-gold-400 text-navy-900 ring-2 ring-white" aria-hidden>
          <NavIcon.target size={13} />
        </span>
      )}
      {fresh && !done && <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-[#ff7a1a] ring-2 ring-white" aria-hidden />}
      {updated && (
        <span className="absolute -bottom-1.5 -left-1.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-ocean-500 text-white ring-2 ring-white" title="Updated since you studied it" aria-hidden>
          <NavIcon.refresh size={11} />
        </span>
      )}
      {dots && dots.length > 0 && (
        <span className="absolute -left-1.5 -top-1.5 flex gap-0.5" aria-hidden>
          {dots.map((c) => (
            <span key={c} className="block h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ background: c, boxShadow: "0 1px 3px rgba(8,17,31,0.5)" }} />
          ))}
        </span>
      )}
      {e.isDemo && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-navy-900/85 px-1.5 text-[8px] font-bold uppercase tracking-wider text-gold-300">demo</span>}
      <span className={`pointer-events-none absolute left-1/2 z-10 hidden w-64 ${below ? "top-full mt-3.5" : "bottom-full mb-2.5"} -translate-x-1/2 rounded-2xl bg-navy-900/95 px-3.5 py-3 text-left text-xs font-medium leading-snug text-white shadow-game ring-1 ring-white/10 group-hover:block group-focus-visible:block`}>
        <span className="mb-1 flex flex-wrap items-center gap-x-1.5 text-[10px] font-bold uppercase tracking-wider">
          <span style={{ color: meta.color }}>{meta.label}</span>
          <span className="text-white/50">{TIER_LABEL[e.importance.tier]}</span>
          {fresh && <span className="rounded-full bg-[#ff7a1a]/25 px-1.5 text-[#ffb27a]">Developing</span>}
          {updated && <span className="rounded-full bg-ocean-400/30 px-1.5 text-[#a9d6ff]">Updated</span>}
          {recommended && <span className="rounded-full bg-gold-400/25 px-1.5 text-gold-300">Today&apos;s mission</span>}
        </span>
        <span className="block font-display text-sm font-semibold leading-snug">{e.title}</span>
        {first && <span className="mt-1 line-clamp-2 block font-normal text-white/70">{first}</span>}
        <span className="mt-2 flex items-center gap-3 border-t border-white/10 pt-2 text-[11px] font-semibold text-white/85">
          {old ? (
            <span className="flex items-center gap-1 text-white/80">
              <NavIcon.clock size={13} /> From the archive · reading only
            </span>
          ) : done ? (
            <span className="flex items-center gap-1 text-[#a8f0b5]">
              <NavIcon.check size={13} /> Completed
            </span>
          ) : (
            <>
              <span className="flex items-center gap-1">
                <NavIcon.clock size={13} /> {partial ? `${answered}/${questions} answered` : "1, 3 or 6 min"}
              </span>
              {coinsLeft > 0 && (
                <span className="flex items-center gap-1 text-gold-300">
                  <Coin size={12} /> up to {coinsLeft}
                </span>
              )}
            </>
          )}
        </span>
      </span>
    </motion.button>
  );
}

export const MarkerLayer = forwardRef<
  HTMLDivElement,
  {
    events: NewsEvent[];
    completed: Set<string>;
    projection: GeoProjection;
    transform: ZoomTransform;
    liveTransform: MutableRefObject<ZoomTransform>;
    onEvent: (id: string, pointerType: string) => void;
    zoomToBounds: (b: [[number, number], [number, number]], maxK?: number) => void;
    size: { w: number; h: number };
    trendDots: Map<string, string[]>;
    /** when set, markers outside it fade */
    highlight: Set<string> | null;
    onHover: (id: string | null) => void;
  }
>(function MarkerLayer({ events, completed, projection, transform, liveTransform, onEvent, zoomToBounds, trendDots, highlight, onHover }, ref) {
  const extras = (id: string): MarkerExtras => ({ dots: trendDots.get(id), dim: !!highlight && !highlight.has(id), onHover: (on) => onHover(on ? id : null) });
  const [expanded, setExpanded] = useState<number | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => layerRef.current as HTMLDivElement);

  const base = useMemo(
    () =>
      events
        .map((e) => {
          const p = projection([e.location.lng, e.location.lat]);
          return p ? { e, bx: p[0], by: p[1] } : null;
        })
        .filter(Boolean) as { e: NewsEvent; bx: number; by: number }[],
    [events, projection],
  );

  // Greedy screen-space clustering: biggest events first, smaller ones merge into nearby groups.
  // Distances on screen depend only on the zoom level, not on panning, so this only reruns on zoom.
  const k = transform.k;
  const groups = useMemo(() => {
    const placed: Placed[] = base
      .map(({ e, bx, by }) => ({ e, bx, by, x: bx * k, y: by * k, size: TIER_SIZE[e.importance.tier] }))
      .sort((a, b) => b.e.importance.score - a.e.importance.score);
    const gs: Group[] = [];
    for (const m of placed) {
      const g = gs.find((g) => Math.hypot(g.x - m.x, g.y - m.y) < (g.members[0].size + m.size) / 2 + 4);
      if (g) g.members.push(m);
      else gs.push({ x: m.x, y: m.y, members: [m] });
    }
    return gs;
  }, [base, k]);

  // Place markers for the current view before the browser paints.
  useLayoutEffect(() => positionMarkers(layerRef.current, liveTransform.current));

  // collapse an expanded group when the zoom level changes
  const zoomKey = Math.round(transform.k * 10);
  useEffect(() => setExpanded(null), [zoomKey]);

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 z-10">
      {groups.map((g, gi) => {
        const lead = g.members[0];
        if (g.members.length === 1)
          return (
            <div key={lead.e.id} data-bx={lead.bx} data-by={lead.by} className="pointer-events-auto absolute left-0 top-0 will-change-transform">
              <div style={{ marginLeft: -lead.size / 2, marginTop: -lead.size / 2 }}>
                <MarkerButton e={lead.e} size={lead.size} done={completed.has(lead.e.quizId)} onClick={(pt) => onEvent(lead.e.id, pt)} {...extras(lead.e.id)} />
              </div>
            </div>
          );
        const isOpen = expanded === gi;
        const r = Math.max(56, g.members.length * 14);
        const groupDim = !!highlight && !g.members.some((m) => highlight.has(m.e.id));
        const groupDots = [...new Set(g.members.flatMap((m) => trendDots.get(m.e.id) ?? []))];
        return (
          <div key={`g-${lead.e.id}`} data-bx={lead.bx} data-by={lead.by} className="pointer-events-auto absolute left-0 top-0 will-change-transform">
            <AnimatePresence>
              {isOpen &&
                g.members.map((m, i) => {
                  const a = (i / g.members.length) * Math.PI * 2 - Math.PI / 2;
                  const s = Math.min(m.size, 46);
                  return (
                    <motion.div
                      key={m.e.id}
                      className="absolute z-20"
                      initial={{ x: -s / 2, y: -s / 2, opacity: 0, scale: 0.4 }}
                      animate={{ x: Math.cos(a) * r - s / 2, y: Math.sin(a) * r - s / 2, opacity: 1, scale: 1 }}
                      exit={{ x: -s / 2, y: -s / 2, opacity: 0, scale: 0.4 }}
                      transition={{ type: "spring", stiffness: 380, damping: 26, delay: i * 0.02 }}
                    >
                      <MarkerButton e={m.e} size={s} done={completed.has(m.e.quizId)} onClick={(pt) => onEvent(m.e.id, pt)} {...extras(m.e.id)} />
                    </motion.div>
                  );
                })}
            </AnimatePresence>
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={(ev) => {
                ev.stopPropagation();
                sound.play("click");
                const xs = g.members.map((m) => m.x);
                const ys = g.members.map((m) => m.y);
                const spread = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
                if (spread > 6 && k < 30) {
                  const bxs = g.members.map((m) => m.bx);
                  const bys = g.members.map((m) => m.by);
                  const pad = 40 / k;
                  zoomToBounds(
                    [
                      [Math.min(...bxs) - pad, Math.min(...bys) - pad],
                      [Math.max(...bxs) + pad, Math.max(...bys) + pad],
                    ],
                    48,
                  );
                } else setExpanded(isOpen ? null : gi);
              }}
              className="absolute grid place-items-center rounded-[28%] border-2 border-white/90 text-white"
              style={{
                width: lead.size + 6,
                height: lead.size + 6,
                left: -(lead.size + 6) / 2,
                top: -(lead.size + 6) / 2,
                background: `linear-gradient(160deg, ${CATEGORY_META[lead.e.category].color}, ${CATEGORY_META[lead.e.category].dark})`,
                boxShadow: "0 5px 0 rgba(8,17,31,0.45), 0 8px 18px rgba(8,17,31,0.45), 6px -6px 0 -2px rgba(255,255,255,0.75), 6px -6px 0 0 rgba(13,26,46,0.6)",
                opacity: groupDim ? 0.32 : 1,
                transition: "opacity 200ms",
              }}
              aria-label={`${g.members.length} news events in this area. ${isOpen ? "Collapse" : "Show them"}`}
              aria-expanded={isOpen}
            >
              <CategoryIcon category={lead.e.category} size={(lead.size + 6) * 0.5} />
              {groupDots.length > 0 && (
                <span className="absolute -left-1.5 -top-1.5 flex gap-0.5" aria-hidden>
                  {groupDots.map((c) => (
                    <span key={c} className="block h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ background: c }} />
                  ))}
                </span>
              )}
              <span className="absolute -right-2.5 -top-2.5 grid h-6 min-w-6 place-items-center rounded-full bg-gold-400 px-1 font-display text-xs font-bold text-navy-900 ring-2 ring-white">{g.members.length}</span>
            </motion.button>
          </div>
        );
      })}
    </div>
  );
});
