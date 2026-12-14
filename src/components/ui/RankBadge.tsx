import { RANKS } from "@/lib/config";

const TIER = [
  { a: "#c9d3df", b: "#8a97a8", ink: "#27364a" }, // steel
  { a: "#e9b38a", b: "#b5713d", ink: "#43240f" }, // bronze
  { a: "#f3f6fa", b: "#aab6c4", ink: "#27364a" }, // silver
  { a: "#ffe08a", b: "#e0a520", ink: "#4a3300" }, // gold
];

/** A rank insignia: the shield's metal rises every 3 ranks and the chevrons count up inside it. */
export function RankBadge({ index, size = 28, className = "" }: { index: number; size?: number; className?: string }) {
  const i = Math.max(0, Math.min(RANKS.length - 1, index));
  const top = i === RANKS.length - 1;
  const t = TIER[top ? 3 : Math.min(3, Math.floor(i / 3))];
  const chevrons = top ? 0 : (i % 3) + 1;
  const id = `rk${i}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} role="img" aria-label={`${RANKS[i].name} insignia`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.a} />
          <stop offset="1" stopColor={t.b} />
        </linearGradient>
      </defs>
      <path d="M16 2 L28 6 V15 C28 22.5 22.8 27.6 16 30 C9.2 27.6 4 22.5 4 15 V6 Z" fill={`url(#${id})`} stroke={t.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 4.6 L25.6 7.8 V15 C25.6 21 21.6 25.2 16 27.4" fill="#fff" opacity="0.22" />
      {top ? (
        <path d="M16 8.5 l2.3 4.8 5.2 0.7 -3.8 3.6 0.9 5.2 -4.6 -2.5 -4.6 2.5 0.9 -5.2 -3.8 -3.6 5.2 -0.7z" fill={t.ink} />
      ) : (
        Array.from({ length: chevrons }, (_, k) => {
          const y = 20.5 - k * 4.6 + (chevrons - 1) * 1.2;
          return <path key={k} d={`M10 ${y} L16 ${y - 4.2} L22 ${y}`} fill="none" stroke={t.ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />;
        })
      )}
    </svg>
  );
}
