import { geoArea, geoContains, type GeoPath, type GeoProjection } from "d3-geo";
import type { Feature, Geometry } from "geojson";

// Where to put a country's name (or a badge) on a projected map.
//
// path.centroid() averages a country's whole MultiPolygon, so countries with far-away territory get
// labels in the wrong place: France's centroid is pulled into Spain by French Guiana, the USA's by
// Alaska and Hawaii, Norway's by Svalbard. Instead we use the middle of the country's largest piece,
// and if that middle falls outside the shape (Chile, Vietnam, Croatia), the point inside it that is
// furthest from any edge.

type Ring = [number, number][];

/** A country's largest piece on its own (mainland France without French Guiana, the USA without Alaska). */
export function mainPart<P>(f: Feature<Geometry, P>): Feature<Geometry, P> {
  const g = f.geometry;
  if (g?.type !== "MultiPolygon" || g.coordinates.length < 2) return f;
  let best = g.coordinates[0];
  let bestArea = -1;
  for (const coords of g.coordinates) {
    const a = geoArea({ type: "Polygon", coordinates: coords });
    if (a > bestArea) {
      best = coords;
      bestArea = a;
    }
  }
  return { ...f, geometry: { type: "Polygon", coordinates: best } };
}

/**
 * The box to zoom to when flying to a country: its largest piece plus sizeable pieces close to it
 * (both halves of Malaysia, New Zealand's 2 islands). Far-away territory is left out, because a box
 * around the Netherlands and its Caribbean islands is centred on the Atlantic Ocean.
 */
export function focusBounds(f: Feature<Geometry>, path: GeoPath): [[number, number], [number, number]] {
  const g = f.geometry;
  const main = path.bounds(mainPart(f));
  if (g?.type !== "MultiPolygon") return main;
  const mainArea = path.area(mainPart(f));
  const [[left], [right]] = path.bounds({ type: "Sphere" });
  const near = (right - left) * 0.07; // about 25 degrees of longitude
  // Russia crosses the 180° line, so its box runs along both edges of the map: centre on its middle instead.
  if (main[1][0] - main[0][0] > (right - left) / 2) {
    const [cx, cy] = path.centroid(mainPart(f));
    const half = (right - left) * 0.12;
    return [[cx - half, cy - half / 2], [cx + half, cy + half / 2]];
  }
  const mid = (b: [[number, number], [number, number]]) => [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2];
  const [mx, my] = mid(main);
  const box: [[number, number], [number, number]] = [[...main[0]], [...main[1]]];
  for (const coordinates of g.coordinates) {
    const part = { type: "Polygon" as const, coordinates };
    if (path.area(part) < mainArea * 0.02) continue;
    const b = path.bounds(part);
    const [x, y] = mid(b);
    if (Math.hypot(x - mx, y - my) > near) continue;
    box[0] = [Math.min(box[0][0], b[0][0]), Math.min(box[0][1], b[0][1])];
    box[1] = [Math.max(box[1][0], b[1][0]), Math.max(box[1][1], b[1][1])];
  }
  return box;
}

export function labelPoint(f: Feature<Geometry>, path: GeoPath, projection: GeoProjection): [number, number] {
  const main = mainPart(f);
  // Usually the middle of the main piece reads best, and it is what people expect.
  const c = path.centroid(main);
  if (Number.isFinite(c[0]) && Number.isFinite(c[1])) {
    const ll = projection.invert?.(c);
    if (ll && geoContains(main, ll)) return c;
  }
  // Curved shapes (Chile, Vietnam, Norway, Croatia) have their middle outside the country, so use
  // the point inside the main piece that is furthest from any edge.
  const g = main.geometry;
  if (g?.type !== "Polygon") return c;
  const rings: Ring[] = [];
  for (const ring of g.coordinates) {
    const pts: Ring = [];
    for (const p of ring) {
      const xy = projection(p as [number, number]);
      if (xy && Number.isFinite(xy[0]) && Number.isFinite(xy[1])) pts.push([xy[0], xy[1]]);
    }
    if (pts.length >= 3) rings.push(pts);
  }
  return rings.length ? polylabel(rings) : c;
}

// Pole of inaccessibility (Mapbox's polylabel algorithm, condensed): a grid of cells refined
// best-first until no cell can beat the current best by more than `precision` pixels.
export function polylabel(rings: Ring[], precision = 0.5): [number, number] {
  const outer = rings[0];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of outer) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  const w = maxX - minX;
  const h = maxY - minY;
  const size = Math.min(w, h);
  if (size === 0) return [minX, minY];

  type Cell = { x: number; y: number; h: number; d: number; max: number };
  const cell = (x: number, y: number, half: number): Cell => {
    const d = signedDist(x, y, rings);
    return { x, y, h: half, d, max: d + half * Math.SQRT2 };
  };

  const queue: Cell[] = [];
  let half = size / 2;
  for (let x = minX; x < maxX; x += size) for (let y = minY; y < maxY; y += size) queue.push(cell(x + half, y + half, half));

  let best = areaCentroidCell(outer, cell);
  const box = cell(minX + w / 2, minY + h / 2, 0);
  if (box.d > best.d) best = box;

  while (queue.length) {
    // pop the cell with the highest potential
    let bi = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].max > queue[bi].max) bi = i;
    const c = queue[bi];
    queue[bi] = queue[queue.length - 1];
    queue.pop();
    if (c.d > best.d) best = c;
    if (c.max - best.d <= precision) continue;
    half = c.h / 2;
    queue.push(cell(c.x - half, c.y - half, half), cell(c.x + half, c.y - half, half), cell(c.x - half, c.y + half, half), cell(c.x + half, c.y + half, half));
  }
  return [best.x, best.y];
}

function areaCentroidCell<T>(ring: Ring, cell: (x: number, y: number, h: number) => T): T {
  let area = 0, x = 0, y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    const f = ax * by - bx * ay;
    x += (ax + bx) * f;
    y += (ay + by) * f;
    area += f * 3;
  }
  return area === 0 ? cell(ring[0][0], ring[0][1], 0) : cell(x / area, y / area, 0);
}

// Distance from a point to the polygon outline: positive inside, negative outside.
function signedDist(x: number, y: number, rings: Ring[]): number {
  let inside = false;
  let minSq = Infinity;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i];
      const b = ring[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
      minSq = Math.min(minSq, segDistSq(x, y, a, b));
    }
  }
  return (inside ? 1 : -1) * Math.sqrt(minSq);
}

function segDistSq(px: number, py: number, a: [number, number], b: [number, number]): number {
  let x = a[0], y = a[1];
  let dx = b[0] - x, dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = px - x;
  dy = py - y;
  return dx * dx + dy * dy;
}
