"use client";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { select } from "d3-selection";
import "d3-transition";
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { feature, mesh } from "topojson-client";
import type { Feature, FeatureCollection, Geometry, MultiLineString } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { NewsEvent } from "@/lib/types";
import { US_STATE_BY_CODE, US_STATE_BY_FIPS, US_TOPIC_META } from "@/lib/us";
import { NavIcon } from "../ui/icons";
import { MarkerLayer, positionMarkers } from "./Markers";

interface UsGeo {
  states: Feature<Geometry, { name: string }>[];
  borders: MultiLineString;
  nation: MultiLineString;
}

let usPromise: Promise<UsGeo> | null = null;
function loadUs(): Promise<UsGeo> {
  if (!usPromise) {
    const url = process.env.NEXT_PUBLIC_STANDALONE === "1" ? "./geo/us-states-10m.json" : "/geo/us-states-10m.json";
    usPromise = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("U.S. map data failed to load");
        return r.json();
      })
      .then((topo: Topology<{ states: GeometryCollection<{ name: string }> }>) => {
        const fc = feature(topo, topo.objects.states) as FeatureCollection<Geometry, { name: string }>;
        return {
          // the 50 states and DC (territories are outside the Albers USA projection)
          states: fc.features.filter((f) => US_STATE_BY_FIPS.has(String(f.id))),
          borders: mesh(topo, topo.objects.states, (a, b) => a !== b),
          nation: mesh(topo, topo.objects.states, (a, b) => a === b),
        };
      });
    usPromise.catch(() => {
      usPromise = null;
    });
  }
  return usPromise;
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** soft atlas greens and tans, varied per state so borders read without heavy lines */
function stateTone(code: string, lat: number, lng: number) {
  const dry = lng < -102 && lat < 44 && code !== "CA";
  const base = dry ? [216, 191, 138] : lat > 45 ? [127, 168, 108] : lat < 31 ? [95, 159, 92] : [141, 181, 116];
  const v = ((hash(code) % 9) - 4) * 3;
  return `rgb(${base.map((c) => Math.max(0, Math.min(255, c + v))).join(",")})`;
}

export interface USMapProps {
  events: NewsEvent[];
  completed: Set<string>;
  selectedState: string | null;
  onState: (code: string | null) => void;
  onEvent: (id: string) => void;
  showLabels: boolean;
}

function USMapInner(p: USMapProps) {
  const [geo, setGeo] = useState<UsGeo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const markerLayerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<ZoomBehavior<HTMLDivElement, unknown> | null>(null);
  const liveT = useRef<ZoomTransform>(zoomIdentity);
  const raf = useRef(0);
  const [size, setSize] = useState({ w: 1200, h: 700 });
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null);

  useEffect(() => {
    let alive = true;
    loadUs()
      .then((g) => alive && setGeo(g))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(320, e.contentRect.width), h: Math.max(320, e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const phone = size.w < 640;
  // Fit the states, leaving room for the HUD on top and the story list (right on desktop, bottom sheet on phones).
  const fitted = useMemo(() => {
    if (!geo) return geoAlbersUsa();
    const box: [[number, number], [number, number]] = phone
      ? [
          [14, 140],
          [size.w - 14, size.h * 0.62 - 84],
        ]
      : [
          [110, 100],
          [size.w - Math.min(440, size.w * 0.35), size.h - 50],
        ];
    return geoAlbersUsa().fitExtent(box, { type: "FeatureCollection", features: geo.states });
  }, [geo, size, phone]);
  const fpath = useMemo(() => geoPath(fitted), [fitted]);

  const shapes = useMemo(() => {
    if (!geo) return null;
    return {
      states: geo.states.map((f) => {
        const st = US_STATE_BY_FIPS.get(String(f.id))!;
        const c = fitted([st.lng, st.lat]) ?? fpath.centroid(f);
        return { code: st.code, name: st.name, d: fpath(f) ?? "", area: fpath.area(f), label: c, fill: stateTone(st.code, st.lat, st.lng) };
      }),
      borders: fpath(geo.borders) ?? "",
      nation: fpath(geo.nation) ?? "",
    };
  }, [geo, fitted, fpath]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const z = d3zoom<HTMLDivElement, unknown>()
      .scaleExtent([1, 40])
      .translateExtent([
        [-size.w * 0.2, -size.h * 0.2],
        [size.w * 1.2, size.h * 1.2],
      ])
      .on("zoom", (ev) => {
        liveT.current = ev.transform;
        if (gRef.current) gRef.current.setAttribute("transform", ev.transform.toString());
        positionMarkers(markerLayerRef.current, ev.transform);
        cancelAnimationFrame(raf.current);
        raf.current = requestAnimationFrame(() => setT(ev.transform));
      });
    zoomRef.current = z;
    select(el).call(z).on("dblclick.zoom", null);
    select(el).call(z.transform, zoomIdentity);
    return () => {
      select(el).on(".zoom", null);
    };
  }, [size]);

  const reduced = () => document.documentElement.classList.contains("reduce-motion");
  const zoomToBounds = useCallback(
    (b: [[number, number], [number, number]], maxK = 10) => {
      const el = wrapRef.current;
      const z = zoomRef.current;
      if (!el || !z) return;
      const [[x0, y0], [x1, y1]] = b;
      const cx = phone ? size.w / 2 : (size.w - Math.min(440, size.w * 0.35)) / 2 + 50;
      const cy = phone ? (140 + size.h * 0.62 - 84) / 2 : size.h / 2;
      const k = Math.min(maxK, 0.7 / Math.max((x1 - x0) / size.w, (y1 - y0) / size.h));
      const tr = zoomIdentity.translate(cx, cy).scale(Math.max(1, k)).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      select(el).transition().duration(reduced() ? 0 : 700).call(z.transform, tr);
    },
    [size, phone],
  );
  const zoomBy = (f: number) => {
    const el = wrapRef.current;
    if (el && zoomRef.current) select(el).transition().duration(reduced() ? 0 : 300).call(zoomRef.current.scaleBy, f);
  };
  const reset = useCallback(() => {
    const el = wrapRef.current;
    if (el && zoomRef.current) select(el).transition().duration(reduced() ? 0 : 600).call(zoomRef.current.transform, zoomIdentity);
  }, []);

  // Fly to the picked state, or back out when it is cleared.
  const sel = p.selectedState;
  useEffect(() => {
    if (!geo) return;
    if (!sel) return reset();
    const f = geo.states.find((s) => US_STATE_BY_FIPS.get(String(s.id))?.code === sel);
    if (f) zoomToBounds(fpath.bounds(f), sel === "DC" ? 40 : 4.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, geo]);

  const k = t.k;
  const hot = useMemo(() => {
    const m = new Map<string, string>();
    for (const e of [...p.events].sort((a, b) => a.importance.score - b.importance.score)) {
      const code = e.usState ?? "DC";
      m.set(code, e.usTopic ? US_TOPIC_META[e.usTopic].color : "#f7c552");
    }
    return m;
  }, [p.events]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of p.events) m.set(e.usState ?? "DC", (m.get(e.usState ?? "DC") ?? 0) + 1);
    return m;
  }, [p.events]);
  const hovered = hover ? US_STATE_BY_CODE.get(hover.code) : null;

  return (
    <div ref={wrapRef} className="absolute inset-0 touch-none overflow-hidden" style={{ background: "radial-gradient(ellipse at 45% 40%, #1a3a66 0%, #0d2244 50%, #061227 100%)" }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id="usgrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M36 0H0V36" fill="none" stroke="#8fc6ff" strokeOpacity="0.06" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#usgrid)" />
      </svg>
      <svg width={size.w} height={size.h} className="block touch-none select-none" role="img" aria-label="Map of the United States. Pick a state to see its stories.">
        <defs>
          <filter id="usShadow" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <g ref={gRef}>
          {shapes && (
            <>
              <path d={shapes.nation} fill="none" stroke="#5cc8ff" strokeOpacity={0.14} strokeWidth={22} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={shapes.nation} fill="none" stroke="#9fe1ff" strokeOpacity={0.4} strokeWidth={6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <g filter="url(#usShadow)" opacity={0.55} transform="translate(3 6)">
                {shapes.states.map((s) => (
                  <path key={`sh-${s.code}`} d={s.d} fill="#020a1a" />
                ))}
              </g>
              {shapes.states.map((s) => {
                const isSel = p.selectedState === s.code;
                return (
                  <path
                    key={s.code}
                    d={s.d}
                    className="country"
                    fill={isSel ? "#f7c552" : s.fill}
                    onPointerMove={(e) => setHover({ code: s.code, x: e.clientX, y: e.clientY })}
                    onPointerLeave={() => setHover((h) => (h?.code === s.code ? null : h))}
                    onClick={() => p.onState(isSel ? null : s.code)}
                  />
                );
              })}
              {shapes.states
                .filter((s) => hot.has(s.code) && s.code !== p.selectedState)
                .map((s) => (
                  <path key={`hot-${s.code}`} d={s.d} fill={hot.get(s.code)} fillOpacity={0.22} stroke={hot.get(s.code)} strokeOpacity={0.8} strokeWidth={1.4} vectorEffect="non-scaling-stroke" pointerEvents="none" />
                ))}
              {hover && hover.code !== p.selectedState && (
                <path d={shapes.states.find((s) => s.code === hover.code)?.d} fill="#fff" fillOpacity={0.2} stroke="#fff" strokeOpacity={0.9} strokeWidth={1.2} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              )}
              <path d={shapes.borders} fill="none" stroke="#fbf6e6" strokeOpacity={0.75} strokeWidth={0.9} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              {p.selectedState && (
                <path d={shapes.states.find((s) => s.code === p.selectedState)?.d} fill="none" stroke="#fff" strokeWidth={2.6} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              )}
              {p.showLabels &&
                shapes.states
                  .filter((s) => s.code !== "DC" && Math.sqrt(s.area) * k > 34)
                  .map((s) => {
                    const big = Math.sqrt(s.area) * k > s.name.length * 9;
                    return (
                      <text
                        key={`l-${s.code}`}
                        x={s.label[0]}
                        y={s.label[1]}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={(big ? 12.5 : 11) / k}
                        fontFamily="'Fredoka Variable', system-ui"
                        fontWeight={600}
                        fill="#1f2b1c"
                        fillOpacity={0.8}
                        stroke="#f7f3e6"
                        strokeOpacity={0.6}
                        strokeWidth={2.2 / k}
                        paintOrder="stroke"
                        pointerEvents="none"
                      >
                        {big ? s.name : s.code}
                      </text>
                    );
                  })}
            </>
          )}
        </g>
      </svg>

      <MarkerLayer
        ref={markerLayerRef}
        liveTransform={liveT}
        events={p.events}
        completed={p.completed}
        projection={fitted}
        transform={t}
        onEvent={(id) => p.onEvent(id)}
        zoomToBounds={zoomToBounds}
        size={size}
        trendDots={EMPTY}
        highlight={null}
        onHover={NOOP}
      />

      {hovered && hover && (
        <div className="pointer-events-none fixed z-30 rounded-xl bg-navy-900/90 px-3 py-1.5 text-sm font-semibold text-white shadow-game" style={{ left: hover.x + 14, top: hover.y + 14 }}>
          {hovered.name}
          <span className="ml-2 text-xs font-normal text-gold-300">{counts.get(hovered.code) ? `${counts.get(hovered.code)} ${counts.get(hovered.code) === 1 ? "story" : "stories"}` : "no stories yet"}</span>
        </div>
      )}

      <div className="absolute bottom-6 right-3 z-20 hidden flex-col gap-2 sm:flex sm:bottom-6 sm:right-[calc(min(26rem,34vw)+28px)]">
        <button className="btn btn-ghost h-11 w-11 !p-0" onClick={() => zoomBy(1.8)} aria-label="Zoom in">
          <NavIcon.plus size={20} />
        </button>
        <button className="btn btn-ghost h-11 w-11 !p-0" onClick={() => zoomBy(1 / 1.8)} aria-label="Zoom out">
          <NavIcon.minus size={20} />
        </button>
        <button className="btn btn-ghost h-11 w-11 !p-0" onClick={() => p.onState(null)} aria-label="Show the whole country">
          <NavIcon.home size={20} />
        </button>
      </div>

      {!geo && !error && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="hud-pill animate-pulse font-display text-lg">Loading the United States…</div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="panel p-6 text-center">
            <p className="font-display text-lg">The U.S. map could not load.</p>
            <button className="btn btn-blue mt-3" onClick={() => location.reload()}>
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const EMPTY = new Map<string, string[]>();
const NOOP = () => {};

export const USMap = memo(USMapInner);
