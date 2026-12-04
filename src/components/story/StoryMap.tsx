"use client";
import { geoMercator, geoPath } from "d3-geo";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { useWorld } from "@/lib/client/world";
import type { MapChange, StoryMapSpec, StoryPin } from "@/lib/story/types";

export interface MapState {
  on: Set<string>;
  cut: Set<string>;
  pulse: Set<string>;
  caption: string | null;
}

/** Starting map state, then every decision's map change applied in order. */
export function mapStateFor(spec: StoryMapSpec, changes: MapChange[]): MapState {
  const on = new Set(spec.on);
  const cut = new Set(spec.cut ?? []);
  let pulse = new Set<string>();
  let caption: string | null = null;
  for (const c of changes) {
    for (const id of c.on ?? []) {
      on.add(id);
      cut.delete(id);
    }
    for (const id of c.off ?? []) on.delete(id);
    for (const id of c.cut ?? []) {
      cut.add(id);
      on.delete(id);
    }
    pulse = new Set(c.pulse ?? []);
    caption = c.caption;
  }
  return { on, cut, pulse, caption };
}

const W = 800;
const H = 470;

const ROUTE_STYLE = {
  ship: { stroke: "#ffd76a", width: 2.6, dash: "3 7", animate: true },
  pipe: { stroke: "#4fd1c5", width: 3.4, dash: "", animate: false },
  trade: { stroke: "#c49bff", width: 2.4, dash: "8 6", animate: true },
  link: { stroke: "#7cc4ff", width: 2, dash: "2 5", animate: false },
} as const;

const PIN_COLOR: Record<StoryPin["kind"], string> = {
  you: "#ffc933",
  capital: "#7cc4ff",
  chokepoint: "#ff6b6b",
  port: "#4fd1c5",
  city: "#e6edf5",
  hq: "#8fd3ff",
  rival: "#ff9f6b",
  ally: "#7cc4ff",
};

export function StoryMap({
  spec,
  state,
  warmup,
  height = "auto",
}: {
  spec: StoryMapSpec;
  state: MapState;
  warmup?: { options: string[]; picked: string | null; answer: string; onPick: (id: string) => void };
  height?: number | "auto";
}) {
  const { world } = useWorld();
  const geo = useMemo(() => {
    const [[w, s], [e, n]] = spec.frame;
    const proj = geoMercator().fitExtent(
      [
        [14, 14],
        [W - 14, H - 14],
      ],
      { type: "MultiPoint", coordinates: [[w, s], [e, n], [w, n], [e, s]] },
    );
    const path = geoPath(proj);
    const pt = (ll: [number, number]) => proj(ll) ?? [0, 0];
    return { proj, path, pt };
  }, [spec.frame]);

  const land = useMemo(() => {
    if (!world) return [];
    return world.features.map((f) => ({ id: String(f.id), d: geo.path(f) ?? "" })).filter((f) => f.d);
  }, [world, geo]);
  const borders = useMemo(() => (world ? geo.path(world.borders) ?? "" : ""), [world, geo]);

  const answered = warmup?.picked != null;
  const pins = warmup ? spec.pins.filter((p) => warmup.options.includes(p.id)) : spec.pins;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl ring-1 ring-white/10" style={{ background: "radial-gradient(120% 90% at 50% 40%, #12406e 0%, #0a2647 55%, #071a33 100%)", aspectRatio: height === "auto" ? `${W} / ${H}` : undefined, height: height === "auto" ? undefined : height }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Crisis map">
        <defs>
          <filter id="sm-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <pattern id="sm-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#sm-grid)" />
        {land.map((f) => (
          <path key={f.id} d={f.d} fill={f.id === spec.you ? "#c99a2e" : spec.tint?.includes(f.id) ? "#3c8d84" : "#2f5a45"} stroke={f.id === spec.you ? "#ffd76a" : "none"} strokeWidth={f.id === spec.you ? 1.4 : 0} opacity={f.id === spec.you ? 1 : 0.92} />
        ))}
        <path d={borders} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth={0.6} />

        {/* routes */}
        {!warmup &&
          spec.routes.map((r) => {
            const isOn = state.on.has(r.id);
            const isCut = state.cut.has(r.id);
            if (!isOn && !isCut) return null;
            const pts = r.points.map(geo.pt);
            const d = "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");
            const st = ROUTE_STYLE[r.kind];
            const mid = pts[Math.floor(pts.length / 2)];
            return (
              <g key={r.id}>
                {isOn && <path d={d} fill="none" stroke={st.stroke} strokeWidth={st.width + 5} opacity={0.18} strokeLinecap="round" strokeLinejoin="round" />}
                <motion.path
                  d={d}
                  fill="none"
                  stroke={isCut ? "#ff5d5d" : st.stroke}
                  strokeWidth={isCut ? 2.2 : st.width}
                  strokeDasharray={isCut ? "6 7" : st.dash || undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={isOn && st.animate ? "wp-route" : undefined}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isCut ? 0.75 : 1 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
                {isCut && (
                  <g transform={`translate(${mid[0]} ${mid[1]})`}>
                    <circle r={9} fill="#3a0d12" stroke="#ff5d5d" strokeWidth={1.5} />
                    <path d="M-4 -4L4 4M4 -4L-4 4" stroke="#ff8a8a" strokeWidth={2} strokeLinecap="round" />
                  </g>
                )}
              </g>
            );
          })}

        {/* pins */}
        {pins.map((p, i) => {
          const [x, y] = geo.pt(p.at);
          if (!Number.isFinite(x) || x < -20 || x > W + 20 || y < -20 || y > H + 20) return null;
          const isAnswer = warmup && p.id === warmup.answer;
          const isPicked = warmup && p.id === warmup.picked;
          const color = warmup ? (answered ? (isAnswer ? "#ffc933" : isPicked ? "#ff5d5d" : "#9aa8b6") : "#ffffff") : PIN_COLOR[p.kind];
          const pulse = (!warmup && state.pulse.has(p.id)) || (answered && isAnswer);
          const showLabel = (!warmup && (!p.quiet || state.pulse.has(p.id))) || answered;
          const letter = String.fromCharCode(65 + i);
          const fs = p.kind === "you" ? 19 : 16;
          const text = p.label + (p.fictional ? " (fictional)" : "");
          const tw = text.length * fs * 0.56;
          const left = p.labelSide === "left" || (p.labelSide !== "below" && x + 10 + tw > W - 6);
          const below = y < 28 || p.labelSide === "below";
          return (
            <g key={p.id} transform={`translate(${x} ${y})`} className={warmup && !answered ? "cursor-pointer" : undefined} onClick={() => warmup && !answered && warmup.onPick(p.id)} role={warmup ? "button" : undefined} aria-label={warmup ? `Option ${letter}` : p.label}>
              {pulse && <circle r={10} fill="none" stroke={color} strokeWidth={2.5} className="wp-pulse" />}
              {warmup && !answered && <circle r={18} fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)" strokeDasharray="3 3" />}
              <circle r={warmup ? 11 : p.kind === "you" ? 8 : 6.5} fill={color} stroke="#0b1424" strokeWidth={2} filter={pulse ? undefined : undefined} />
              {p.kind === "chokepoint" && !warmup && <circle r={2} fill="#0b1424" />}
              {warmup && !answered && (
                <text y={4} textAnchor="middle" fontSize={13} fontWeight={800} fill="#0b1424">
                  {letter}
                </text>
              )}
              {showLabel && (
                <text x={left ? -10 : below ? -6 : 10} y={below ? 24 : -9} textAnchor={left ? "end" : "start"} fontSize={fs} fontWeight={700} fill={p.kind === "you" ? "#ffe08a" : "#f2f6fb"} stroke="#071a33" strokeWidth={3.5} paintOrder="stroke" style={{ letterSpacing: 0.2 }}>
                  {text}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {!warmup && state.caption && (
        <motion.div key={state.caption} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute inset-x-3 bottom-3 rounded-xl bg-[#071a33]/85 px-3 py-2 text-center text-xs font-semibold text-white shadow-lg ring-1 ring-white/10 sm:text-sm">
          {state.caption}
        </motion.div>
      )}
      {!warmup && <MapLegend spec={spec} state={state} />}
    </div>
  );
}

function MapLegend({ spec, state }: { spec: StoryMapSpec; state: MapState }) {
  const shown = spec.routes.filter((r) => state.on.has(r.id) || state.cut.has(r.id));
  if (!shown.length) return null;
  return (
    <div className={`absolute top-2 hidden max-w-[45%] ${spec.legend === "tr" ? "right-2" : "left-2"} space-y-1 rounded-xl bg-[#071a33]/80 px-2.5 py-2 text-[11px] font-semibold text-white/85 ring-1 ring-white/10 sm:block`}>
      {shown.map((r) => {
        const cut = state.cut.has(r.id);
        return (
          <div key={r.id} className="flex items-center gap-2">
            <span className="inline-block h-0.5 w-5 rounded" style={{ background: cut ? "#ff5d5d" : ROUTE_STYLE[r.kind].stroke }} />
            <span className={cut ? "text-[#ff9a9a] line-through decoration-1" : ""}>{r.label}</span>
          </div>
        );
      })}
    </div>
  );
}
