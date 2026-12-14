"use client";
import { geoCentroid, geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { select } from "d3-selection";
import "d3-transition";
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COUNTRY_BY_ID, useWorld } from "@/lib/client/world";
import { labelPoint } from "@/lib/client/labelPoint";
import type { NewsEvent } from "@/lib/types";
import { NavIcon } from "../ui/icons";
import type { PublicTrend } from "@/lib/trends";
import { MapLife } from "./MapLife";
import { MarkerLayer, positionMarkers } from "./Markers";
import { leadStory, TrendLines, visibleLinks, type Thread } from "./TrendLines";
import { CATEGORY_META } from "../ui/icons";
import { landTone, nightCircles, OCEAN_LABELS } from "./style";

/** Static star field around the globe. */
const STARS = Array.from({ length: 140 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * 100, y: r(2) * 100, s: r(3) < 0.85 ? 1 : 2, o: 0.25 + r(4) * 0.6 };
});

export interface MapProps {
  events: NewsEvent[];
  completed: Set<string>;
  selectedCountry: string | null;
  onCountry: (id: string) => void;
  onEvent: (id: string) => void;
  focus: { id: string; nonce: number } | null;
  regionFocus: { region: string; nonce: number } | null;
  showLabels: boolean;
  showGraticule: boolean;
  trends: PublicTrend[];
  /** the trend picked in the lens */
  lensTrendId: string | null;
  trendLinesAlways: boolean;
  /** shade the half of the world where it is currently night */
  showNight?: boolean;
  /** decorative ships and aircraft (never shown with reduced motion) */
  mapLife?: boolean;
}

const REGION_BOXES: Record<string, [[number, number], [number, number]]> = {
  World: [[-170, -58], [180, 80]],
  Africa: [[-20, -36], [52, 38]],
  Americas: [[-140, -56], [-34, 72]],
  Asia: [[25, -11], [150, 56]],
  Europe: [[-25, 34], [45, 71]],
  Oceania: [[110, -48], [180, 5]],
  "Middle East": [[25, 12], [63, 42]],
};

/** On-screen size of a country name, in pixels: readable for small countries, never huge. */
function labelSize(area: number, k: number) {
  const side = Math.sqrt(area) * k;
  return Math.max(12, Math.min(18, 9.5 + side * 0.03));
}

function WorldMapInner(p: MapProps) {
  const { world, error } = useWorld();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<HTMLDivElement, unknown> | null>(null);
  const markerLayerRef = useRef<HTMLDivElement>(null);
  /** The latest zoom transform, updated synchronously on every pan/zoom frame. */
  const liveT = useRef<ZoomTransform>(zoomIdentity);
  const [size, setSize] = useState({ w: 1200, h: 700 });
  const [t, setT] = useState<ZoomTransform>(zoomIdentity);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const raf = useRef(0);
  /** the marker under the pointer (or tapped once on a touch screen) */
  const [hoverEvent, setHoverEvent] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(320, e.contentRect.width), h: Math.max(320, e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const projection = useMemo(() => {
    const pad = Math.min(size.w, size.h) * 0.04;
    return geoNaturalEarth1().fitExtent(
      [
        [pad, pad],
        [size.w - pad, size.h - pad],
      ],
      { type: "Sphere" },
    );
  }, [size]);
  const path = useMemo(() => geoPath(projection), [projection]);

  const shapes = useMemo(() => {
    if (!world) return null;
    return {
      countries: world.features.map((f) => {
        const id = String(f.id);
        const info = COUNTRY_BY_ID.get(id);
        return {
          id,
          d: path(f) ?? "",
          area: path.area(f),
          centroid: labelPoint(f, path, projection),
          fill: landTone(id, geoCentroid(f)[1]),
          disputed: !!info?.disputed,
          name: info?.name ?? f.properties.name,
        };
      }),
      land: path(world.land) ?? "",
      borders: path(world.borders) ?? "",
      sphere: path({ type: "Sphere" }) ?? "",
      graticule: path(geoGraticule10()) ?? "",
    };
  }, [world, path, projection]);

  // d3-zoom: pan + zoom with mouse, wheel, touch and trackpad. It listens on the whole map area,
  // markers included, so scrolling or pinching over a marker still zooms the map.
  useEffect(() => {
    const svg = wrapRef.current;
    if (!svg) return;
    const z = d3zoom<HTMLDivElement, unknown>()
      .scaleExtent([1, 48])
      .translateExtent([
        [-size.w * 0.15, -size.h * 0.1],
        [size.w * 1.15, size.h * 1.1],
      ])
      .on("zoom", (ev) => {
        liveT.current = ev.transform;
        if (gRef.current) gRef.current.setAttribute("transform", ev.transform.toString());
        // Move the markers in the same frame as the map so they never lag or wobble while dragging.
        positionMarkers(markerLayerRef.current, ev.transform);
        cancelAnimationFrame(raf.current);
        raf.current = requestAnimationFrame(() => setT(ev.transform));
      });
    zoomRef.current = z;
    select(svg).call(z).on("dblclick.zoom", null);
    // The projection is refitted on resize, so the old transform no longer matches it. Start
    // from a fresh view; on tall phone screens zoom in a little so the land isn't a thin strip.
    const k = size.h > size.w * 1.1 ? Math.min(2.4, (size.h / size.w) * 0.9) : 1;
    select(svg).call(z.transform, zoomIdentity.translate(size.w / 2, size.h / 2).scale(k).translate(-size.w / 2, -size.h / 2));
    return () => {
      select(svg).on(".zoom", null);
    };
  }, [size]);

  const reduced = () => document.documentElement.classList.contains("reduce-motion");

  const zoomToBounds = useCallback(
    (b: [[number, number], [number, number]], maxK = 12) => {
      const svg = wrapRef.current;
      const z = zoomRef.current;
      if (!svg || !z) return;
      const [[x0, y0], [x1, y1]] = b;
      const k = Math.min(maxK, 0.82 / Math.max((x1 - x0) / size.w, (y1 - y0) / size.h));
      const tr = zoomIdentity
        .translate(size.w / 2, size.h / 2)
        .scale(Math.max(1, k))
        .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      select(svg)
        .transition()
        .duration(reduced() ? 0 : 750)
        .call(z.transform, tr);
    },
    [size],
  );

  const zoomBy = (f: number) => {
    const svg = wrapRef.current;
    if (svg && zoomRef.current)
      select(svg)
        .transition()
        .duration(reduced() ? 0 : 300)
        .call(zoomRef.current.scaleBy, f);
  };
  const reset = () => {
    const svg = wrapRef.current;
    if (svg && zoomRef.current)
      select(svg)
        .transition()
        .duration(reduced() ? 0 : 600)
        .call(zoomRef.current.transform, zoomIdentity);
  };

  // Fly to a country (search results, "show on map" links).
  useEffect(() => {
    if (!p.focus || !world) return;
    const f = world.byId.get(p.focus.id);
    if (!f) return;
    // Use the largest polygon's bounds for countries with far-flung territories.
    const b = path.bounds(f);
    const wide = b[1][0] - b[0][0] > size.w * 0.5;
    if (wide) {
      const c = projection(geoCentroid(f)) ?? [size.w / 2, size.h / 2];
      zoomToBounds([
        [c[0] - 60, c[1] - 40],
        [c[0] + 60, c[1] + 40],
      ]);
    } else zoomToBounds(b, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.focus?.nonce, world]);

  useEffect(() => {
    if (!p.regionFocus) return;
    if (p.regionFocus.region === "World") return reset();
    const box = REGION_BOXES[p.regionFocus.region];
    if (!box) return;
    const a = projection(box[0]);
    const b = projection(box[1]);
    if (a && b)
      zoomToBounds([
        [Math.min(a[0], b[0]), Math.min(a[1], b[1])],
        [Math.max(a[0], b[0]), Math.max(a[1], b[1])],
      ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.regionFocus?.nonce]);

  // live day/night terminator, refreshed every 5 minutes
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setClock(Date.now()), 5 * 60_000);
    return () => clearInterval(id);
  }, []);
  const night = useMemo(() => (p.showNight === false ? [] : nightCircles(new Date(clock)).map((c) => path(c) ?? "")), [clock, path, p.showNight]);
  const oceans = useMemo(() => OCEAN_LABELS.map((o) => ({ ...o, xy: projection(o.at) })).filter((o) => o.xy), [projection]);

  const k = t.k;
  const labels = useMemo(() => {
    if (!shapes || !p.showLabels) return [];
    return shapes.countries
      // show a name only once the country is wide enough on screen to hold it
      .filter((c) => c.id !== "ATA" && Number.isFinite(c.centroid[0]) && Math.sqrt(c.area) * k > Math.max(44, c.name.length * labelSize(c.area, k) * 0.42))
      .sort((a, b) => b.area - a.area)
      .slice(0, 90);
  }, [shapes, k, p.showLabels]);

  // ---- Trends: dots on markers, threads between linked stories, and the lens ----
  const onMap = useMemo(() => {
    const m = new Map<string, [number, number]>();
    for (const e of p.events) {
      const xy = projection([e.location.lng, e.location.lat]);
      if (xy) m.set(e.id, xy);
    }
    return m;
  }, [p.events, projection]);
  const eventMap = useMemo(() => new Map(p.events.map((e) => [e.id, e])), [p.events]);
  const active = useMemo(() => p.trends.filter((t) => t.status === "active" && visibleLinks(t, onMap).length >= 2), [p.trends, onMap]);
  const trendDots = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const t of active) for (const l of visibleLinks(t, onMap)) m.set(l.eventId, [...(m.get(l.eventId) ?? []), t.color]);
    return m;
  }, [active, onMap]);
  const lens = active.find((t) => t.id === p.lensTrendId) ?? null;
  const { threads, highlight } = useMemo(() => {
    const ids = (ts: PublicTrend[]) => new Set(ts.flatMap((t) => visibleLinks(t, onMap).map((l) => l.eventId)));
    const hovered = hoverEvent ? active.filter((t) => visibleLinks(t, onMap).some((l) => l.eventId === hoverEvent) && (!lens || t.id === lens.id)) : [];
    if (hovered.length) return { threads: hovered.map((trend) => ({ trend, hub: hoverEvent! })) as Thread[], highlight: ids(hovered) };
    const shown = lens ? [lens] : p.trendLinesAlways ? active : [];
    return {
      threads: shown.map((trend) => ({ trend, hub: leadStory(trend, onMap) })).filter((x): x is Thread => !!x.hub),
      highlight: lens ? ids([lens]) : null,
    };
  }, [hoverEvent, active, lens, p.trendLinesAlways, onMap]);
  const lensCountries = useMemo(() => new Set(lens ? visibleLinks(lens, onMap).flatMap((l) => eventMap.get(l.eventId)?.countries ?? [l.country]) : []), [lens, onMap, eventMap]);

  // Picking a trend frames its stories, leaving room for the trend card (left on desktop, bottom on phones).
  useEffect(() => {
    if (!lens) return;
    const pts = visibleLinks(lens, onMap).map((l) => onMap.get(l.eventId)!);
    if (pts.length < 2) return;
    let x0 = Math.min(...pts.map((q) => q[0])) - 40;
    let x1 = Math.max(...pts.map((q) => q[0])) + 40;
    const y0 = Math.min(...pts.map((q) => q[1])) - 40;
    let y1 = Math.max(...pts.map((q) => q[1])) + 40;
    if (size.w < 640) y1 += (y1 - y0) * 1.1;
    else x0 -= Math.max(120, (x1 - x0) * 0.4);
    x1 += 10;
    zoomToBounds([[x0, y0], [x1, y1]], 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lens?.id]);

  const handleEvent = useCallback(
    (id: string, pointerType: string) => {
      // On touch screens the first tap on a trend story shows its threads; the second opens it.
      if (pointerType === "touch" && trendDots.has(id) && hoverEvent !== id) {
        setHoverEvent(id);
        setArmed(true);
        return;
      }
      setArmed(false);
      setHoverEvent(null);
      p.onEvent(id);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trendDots, hoverEvent, p.onEvent],
  );
  const handleHover = useCallback((id: string | null) => {
    setArmed(false);
    setHoverEvent((h) => (id ? id : h && armedRef.current ? h : null));
  }, []);
  const armedRef = useRef(false);
  armedRef.current = armed;

  const eventCountries = useMemo(() => new Set(p.events.flatMap((e) => e.countries.slice(0, 1))), [p.events]);
  /** each story's main country glows in its category colour (the most important story wins) */
  const hotspots = useMemo(() => {
    const m = new Map<string, string>();
    for (const e of [...p.events].sort((a, b) => a.importance.score - b.importance.score)) if (e.countries[0]) m.set(e.countries[0], CATEGORY_META[e.category]?.color ?? "#f7c552");
    return m;
  }, [p.events]);
  const hovered = hover ? COUNTRY_BY_ID.get(hover.id) : null;

  return (
    <div ref={wrapRef} className="absolute inset-0 touch-none overflow-hidden" style={{ background: "radial-gradient(ellipse at 50% 45%, #10274a 0%, #08142a 55%, #040a17 100%)" }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {STARS.map((st, i) => (
          <circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.s * 0.6} fill="#fff" opacity={st.o} />
        ))}
      </svg>
      <svg ref={svgRef} width={size.w} height={size.h} className="block touch-none select-none" role="img" aria-label="Interactive world map. Use the search box to find countries, or the zoom buttons to zoom.">
        <defs>
          <radialGradient id="ocean" cx="50%" cy="42%" r="72%">
            <stop offset="0%" stopColor="#1f5f99" />
            <stop offset="55%" stopColor="#164a80" />
            <stop offset="100%" stopColor="#0c2f58" />
          </radialGradient>
          <radialGradient id="oceanShine" cx="38%" cy="28%" r="60%">
            <stop offset="0%" stopColor="#7fd3ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#7fd3ff" stopOpacity="0" />
          </radialGradient>
          <pattern id="waves" width="46" height="24" patternUnits="userSpaceOnUse">
            <path d="M2 14 q 6 -6 12 0 t 12 0" fill="none" stroke="#bfe6ff" strokeOpacity="0.05" strokeWidth="1.2" />
          </pattern>

          <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="#3b5a2f" strokeOpacity="0.35" strokeWidth="1.6" />
          </pattern>
          <filter id="landShadow" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <g ref={gRef}>
          {shapes && (
            <>
              {/* atmosphere halo around the globe */}
              <path d={shapes.sphere} fill="none" stroke="#5cc8ff" strokeOpacity={0.08} strokeWidth={26} vectorEffect="non-scaling-stroke" />
              <path d={shapes.sphere} fill="none" stroke="#7fd6ff" strokeOpacity={0.16} strokeWidth={10} vectorEffect="non-scaling-stroke" />
              <path d={shapes.sphere} fill="url(#ocean)" />
              <path d={shapes.sphere} fill="url(#waves)" />
              <path d={shapes.sphere} fill="url(#oceanShine)" />
              {p.showGraticule && <path d={shapes.graticule} fill="none" stroke="#9fd8ff" strokeOpacity={0.09} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />}
              {oceans.map((o) =>
                k < 3.5 ? (
                  <text key={o.name + o.at[0]} x={o.xy![0]} y={o.xy![1]} textAnchor="middle" fontSize={(12 * o.size) / k} letterSpacing={`${(0.42 * o.size * 12) / k}px`} fontStyle="italic" fontWeight={500} fill="#a8d8ff" fillOpacity={0.32} pointerEvents="none" fontFamily="Georgia, 'Times New Roman', serif">
                    {o.name}
                  </text>
                ) : null,
              )}
              {/* continental shelf: layered glows step the water from deep to shallow */}
              <path d={shapes.land} fill="none" stroke="#2c86c9" strokeOpacity={0.18} strokeWidth={16} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={shapes.land} fill="none" stroke="#49a9e3" strokeOpacity={0.22} strokeWidth={8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={shapes.land} fill="none" stroke="#9fe1ff" strokeOpacity={0.45} strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={shapes.land} fill="#03142b" opacity={0.5} transform="translate(1.2 2.2)" filter="url(#landShadow)" />
              <g>
                {shapes.countries.map((c) => {
                  const sel = p.selectedCountry === c.id;
                  return (
                    <path
                      key={c.id}
                      d={c.d}
                      className="country"
                      fill={sel ? "#f7c552" : c.fill}
                      onPointerMove={(e) => setHover({ id: c.id, x: e.clientX, y: e.clientY })}
                      onPointerLeave={() => setHover((h) => (h?.id === c.id ? null : h))}
                      onClick={() => {
                        setHoverEvent(null);
                        setArmed(false);
                        p.onCountry(c.id);
                      }}
                    />
                  );
                })}
              </g>
              {/* story hotspots glow in their category colour */}
              {shapes.countries
                .filter((c) => hotspots.has(c.id) && c.id !== p.selectedCountry)
                .map((c) => (
                  <path key={`h-${c.id}`} d={c.d} fill={hotspots.get(c.id)} fillOpacity={0.2} stroke={hotspots.get(c.id)} strokeOpacity={0.75} strokeWidth={1.3} vectorEffect="non-scaling-stroke" pointerEvents="none" />
                ))}
              {hover && hover.id !== p.selectedCountry && (
                <path d={shapes.countries.find((c) => c.id === hover.id)?.d} fill="#ffffff" fillOpacity={0.2} stroke="#fff" strokeOpacity={0.9} strokeWidth={1.2} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              )}
              {shapes.countries
                .filter((c) => c.disputed)
                .map((c) => (
                  <path key={`d-${c.id}`} d={c.d} fill="url(#hatch)" stroke="#3b5a2f" strokeOpacity={0.6} strokeDasharray="3 2" strokeWidth={0.8} vectorEffect="non-scaling-stroke" pointerEvents="none" />
                ))}
              {lens && (
                <g pointerEvents="none">
                  <path d={shapes.land} fill="#0b1d33" opacity={0.3} />
                  {shapes.countries
                    .filter((c) => lensCountries.has(c.id))
                    .map((c) => (
                      <path key={`t-${c.id}`} d={c.d} fill={lens.color} fillOpacity={0.55} stroke="#fff" strokeOpacity={0.9} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
                    ))}
                </g>
              )}
              <path d={shapes.borders} fill="none" stroke="#fbf6e6" strokeOpacity={0.5} strokeWidth={0.7} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              <path d={shapes.land} fill="none" stroke="#1d3b2a" strokeOpacity={0.55} strokeWidth={0.8} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              {p.mapLife && !lens && !reduced() && <MapLife projection={projection} k={Math.round(k * 2) / 2} />}
              {/* night side of the planet, right now */}
              {night.map((d, i) => (
                <path key={`n-${i}`} d={d} fill="#020a1a" fillOpacity={0.055} pointerEvents="none" />
              ))}
              {p.selectedCountry && (
                <path d={shapes.countries.find((c) => c.id === p.selectedCountry)?.d} fill="none" stroke="#fff" strokeWidth={2.4} vectorEffect="non-scaling-stroke" pointerEvents="none" />
              )}
              {labels.map((c) => (
                <text
                  key={`l-${c.id}`}
                  x={c.centroid[0]}
                  y={c.centroid[1]}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={labelSize(c.area, k) / k}
                  fontFamily="'Fredoka Variable', system-ui"
                  fontWeight={600}
                  fill={eventCountries.has(c.id) ? "#141d14" : "#23301f"}
                  fillOpacity={0.82}
                  stroke="#f7f3e6"
                  strokeOpacity={0.65}
                  strokeWidth={2.2 / k}
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  {c.name}
                </text>
              ))}
              {threads.length > 0 && <TrendLines threads={threads} pos={onMap} events={eventMap} k={k} />}
            </>
          )}
        </g>
      </svg>

      <MarkerLayer ref={markerLayerRef} liveTransform={liveT} events={p.events} completed={p.completed} projection={projection} transform={t} onEvent={handleEvent} zoomToBounds={zoomToBounds} size={size} trendDots={trendDots} highlight={highlight} onHover={handleHover} />

      {armed && hoverEvent && (
        <div className="pointer-events-none absolute bottom-40 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-950/85 px-4 py-1.5 text-xs font-semibold text-white shadow-game sm:bottom-8">Tap the marker again to open its briefing</div>
      )}

      {hovered && hover && (
        <div className="pointer-events-none fixed z-30 rounded-xl bg-navy-900/90 px-3 py-1.5 text-sm font-semibold text-white shadow-game" style={{ left: hover.x + 14, top: hover.y + 14 }}>
          <span className="mr-1.5">{hovered.flag}</span>
          {hovered.name}
          {hovered.disputed && <span className="ml-2 text-xs font-normal text-gold-300">disputed status</span>}
        </div>
      )}

      <div className="absolute bottom-[152px] right-3 z-20 flex flex-col gap-2 sm:bottom-6 sm:right-4">
        <button className="btn btn-ghost h-11 w-11 !p-0" onClick={() => zoomBy(1.8)} aria-label="Zoom in">
          <NavIcon.plus size={20} />
        </button>
        <button className="btn btn-ghost h-11 w-11 !p-0" onClick={() => zoomBy(1 / 1.8)} aria-label="Zoom out">
          <NavIcon.minus size={20} />
        </button>
        <button className="btn btn-ghost h-11 w-11 !p-0" onClick={reset} aria-label="Reset map view">
          <NavIcon.home size={20} />
        </button>
      </div>

      {!world && !error && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="hud-pill animate-pulse font-display text-lg">Loading the world…</div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="panel p-6 text-center">
            <p className="font-display text-lg">The map could not load.</p>
            <button className="btn btn-blue mt-3" onClick={() => location.reload()}>
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const WorldMap = memo(WorldMapInner);
