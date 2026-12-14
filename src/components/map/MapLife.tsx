"use client";
// Decoration only: slow dots along the world's main sea lanes and a few long-haul air corridors.
// Nothing here is tracked traffic. Drawn faintly so stories stay the loudest thing on the map,
// and not drawn at all when motion is reduced or the player turns it off in Settings.
import type { GeoProjection } from "d3-geo";
import { memo, useMemo } from "react";

type LngLat = [number, number];

/** Sea lanes through the chokepoints the game teaches (waypoints as longitude, latitude). */
const SEA_LANES: { id: string; name: string; pts: LngLat[]; seconds: number }[] = [
  { id: "asia-europe", name: "East Asia to Europe by the Suez Canal", seconds: 210, pts: [[122, 31], [119, 22], [110, 12], [104.5, 1.5], [98, 6], [80, 5], [60, 12], [45, 12], [43, 13], [39, 20], [33.5, 28.5], [32.5, 31.6], [25, 34], [12, 37], [0, 37], [-6, 36], [-10, 40], [-6, 48], [2, 51.5], [4, 52.2]] },
  { id: "gulf-asia", name: "Gulf oil to East Asia by the Strait of Hormuz", seconds: 150, pts: [[50, 28], [56.3, 26.5], [60, 23], [70, 12], [80, 5], [95, 6], [104.5, 1.5], [110, 10], [120, 22], [130, 30], [139, 34.5]] },
  { id: "atlantic", name: "North Atlantic", seconds: 120, pts: [[-74, 40.3], [-60, 43], [-40, 48], [-20, 50], [-6, 49], [2, 51.5]] },
  { id: "cape", name: "South America to Asia by the Cape of Good Hope", seconds: 230, pts: [[-46, -24.5], [-20, -30], [10, -36], [20, -37], [40, -30], [60, -15], [80, -2], [98, 5], [104.5, 1.5]] },
  { id: "panama", name: "Atlantic to Pacific by the Panama Canal", seconds: 110, pts: [[-74, 40.3], [-75, 30], [-76.5, 20], [-79.6, 9.6], [-79.8, 7], [-82, 0], [-78, -12]] },
];

/** Long-haul air corridors between big hubs. */
const AIR: { id: string; a: LngLat; b: LngLat; seconds: number }[] = [
  { id: "lhr-jfk", a: [-0.5, 51.5], b: [-73.8, 40.6], seconds: 46 },
  { id: "dxb-lhr", a: [55.4, 25.3], b: [-0.5, 51.5], seconds: 42 },
  { id: "sin-syd", a: [104, 1.4], b: [151.2, -33.9], seconds: 44 },
  { id: "gru-lis", a: [-46.5, -23.4], b: [-9.1, 38.8], seconds: 52 },
  { id: "jnb-dxb", a: [28.2, -26.1], b: [55.4, 25.3], seconds: 48 },
  { id: "hnd-sin", a: [139.8, 35.5], b: [104, 1.4], seconds: 40 },
  { id: "del-dxb", a: [77.1, 28.6], b: [55.4, 25.3], seconds: 30 },
];

function MapLifeInner({ projection, k }: { projection: GeoProjection; k: number }) {
  const lanes = useMemo(
    () =>
      SEA_LANES.map((l) => {
        const pts = l.pts.map((p) => projection(p)).filter((p): p is [number, number] => !!p);
        return { ...l, d: pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") };
      }),
    [projection],
  );
  const air = useMemo(
    () =>
      AIR.flatMap((r) => {
        const a = projection(r.a);
        const b = projection(r.b);
        if (!a || !b) return [];
        const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
        // lift the middle of the line so it reads as a flight path, not a border
        const cx = (a[0] + b[0]) / 2;
        const cy = (a[1] + b[1]) / 2 - dist * 0.18;
        return [{ ...r, d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}` }];
      }),
    [projection],
  );
  const r = 2.1 / Math.sqrt(k);
  return (
    <g pointerEvents="none" aria-hidden data-testid="map-life">
      {lanes.map((l) => (
        <g key={l.id}>
          <path id={`lane-${l.id}`} d={l.d} fill="none" stroke="#cfeaff" strokeOpacity={0.13} strokeWidth={1} strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
          {[0, 0.5].map((off) => (
            <circle key={off} r={r} fill="#f4fbff" fillOpacity={0.75}>
              <animateMotion dur={`${l.seconds}s`} begin={`-${Math.round(l.seconds * off)}s`} repeatCount="indefinite">
                <mpath href={`#lane-${l.id}`} />
              </animateMotion>
            </circle>
          ))}
        </g>
      ))}
      {air.map((a) => (
        <g key={a.id}>
          <path id={`air-${a.id}`} d={a.d} fill="none" stroke="#ffffff" strokeOpacity={0.07} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
          <circle r={r * 0.7} fill="#ffe9a8" fillOpacity={0.8}>
            <animateMotion dur={`${a.seconds}s`} begin={`-${Math.round(a.seconds * 0.3)}s`} repeatCount="indefinite">
              <mpath href={`#air-${a.id}`} />
            </animateMotion>
          </circle>
        </g>
      ))}
    </g>
  );
}

export const MapLife = memo(MapLifeInner);
