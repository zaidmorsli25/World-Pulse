// Map look: natural "atlas" land colours by climate, plus the day/night terminator.
import { geoCircle } from "d3-geo";

const ARID = new Set("EGY LBY DZA TUN MAR ESH MRT MLI NER TCD SDN SAU YEM OMN ARE QAT KWT BHR IRQ JOR ISR PSE SYR IRN AFG PAK TKM UZB KAZ MNG AUS NAM BWA DJI SOM ERI".split(" "));
const STEPPE = new Set("TUR ESP MEX ARG KGZ TJK AZE ARM GEO LBN CYP GRC ZAF LSO ZWE ETH KEN SSD BFA SEN GMB CPV TZA AGO".split(" "));
const ICE = new Set(["ATA", "GRL"]);

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex: string, amt: number) {
  const [r, g, b] = hexToRgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v + amt * 255))));
  return `rgb(${r},${g},${b})`;
}

/** A climate-flavoured land colour with a small per-country variation, so borders read without heavy lines. */
export function landTone(id: string, lat: number): string {
  let base: string;
  if (ICE.has(id)) base = "#e9f1f4";
  else if (ARID.has(id)) base = "#d8bf8a";
  else if (STEPPE.has(id)) base = "#b9b97c";
  else if (Math.abs(lat) > 62) base = "#a3b796";
  else if (Math.abs(lat) > 48) base = "#7fa86c";
  else if (Math.abs(lat) < 16) base = "#5f9f5c";
  else base = "#8db574";
  const v = ((hash(id) % 9) - 4) * 0.012;
  return shade(base, v);
}

/** The point on Earth where the sun is directly overhead right now. */
export function subsolarPoint(d = new Date()): [number, number] {
  const day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60;
  const lng = (12 - hours) * 15;
  return [((lng + 540) % 360) - 180, decl];
}

/** Night-side circles, stacked so the terminator fades softly through twilight as GeoJSON polygons. */
export function nightCircles(d = new Date()) {
  const [lng, lat] = subsolarPoint(d);
  const anti: [number, number] = [lng + 180 > 180 ? lng - 180 : lng + 180, -lat];
  return [90, 88, 86, 84, 82, 80].map((r) => geoCircle().center(anti).radius(r)());
}

export const OCEAN_LABELS: { name: string; at: [number, number]; size: number }[] = [
  { name: "PACIFIC OCEAN", at: [-140, 8], size: 1 },
  { name: "PACIFIC OCEAN", at: [165, 12], size: 0.8 },
  { name: "ATLANTIC OCEAN", at: [-38, 22], size: 1 },
  { name: "INDIAN OCEAN", at: [78, -22], size: 1 },
  { name: "SOUTHERN OCEAN", at: [20, -58], size: 0.8 },
  { name: "ARCTIC OCEAN", at: [30, 80], size: 0.75 },
];
