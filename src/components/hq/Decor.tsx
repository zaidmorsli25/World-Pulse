"use client";
// Detailed HQ furniture and decor, drawn for WorldPulse: a real bookcase, plants, lamps, rugs,
// pets and new collectibles. Everything is plain SVG in the game's flat, softly shaded style.
import type { ShopItem } from "@/lib/game/catalog";

export const shadeHex = (hex: string, amt: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

/** Deterministic pseudo-random numbers so drawings stay the same on every render. */
export function rng(seed: number) {
  let s = ((seed + 1) * 2654435761) % 2147483647 || 1;
  for (let i = 0; i < 3; i++) s = (s * 16807) % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const SPINES = ["#9b2f35", "#2f5d9e", "#2f7a4a", "#c99a2e", "#5a2f7a", "#d9cfb8", "#33465f", "#8a4b2a", "#1f6f6a", "#b5523b"];

export interface ShelfBook {
  color: string;
  title?: string;
  onClick?: () => void;
  badge?: string;
  label?: string;
}

/**
 * A bookcase: crown, side panels, shelves with shadowed backs, and books of different widths and
 * heights (some leaning, some stacked flat), with bookends and the odd ornament.
 */
export function Bookcase({ x, y, w, h, rows, wood, seed = 7, ornaments = true }: { x: number; y: number; w: number; h: number; rows: number; wood: string; seed?: number; ornaments?: boolean }) {
  const r = rng(seed);
  const side = w * 0.055;
  const crown = h * 0.06;
  const base = h * 0.07;
  const inner = w - side * 2;
  const rowH = (h - crown - base) / rows;
  const shelfT = Math.max(2, rowH * 0.07);
  return (
    <g>
      {/* carcass */}
      <rect x={x} y={y + crown * 0.6} width={w} height={h - crown * 0.6} fill={shadeHex(wood, -0.08)} />
      <rect x={x + side} y={y + crown} width={inner} height={h - crown - base} fill={shadeHex(wood, -0.32)} />
      {/* crown moulding */}
      <rect x={x - w * 0.03} y={y} width={w * 1.06} height={crown * 0.7} rx={crown * 0.15} fill={shadeHex(wood, 0.06)} />
      <rect x={x - w * 0.015} y={y + crown * 0.62} width={w * 1.03} height={crown * 0.38} fill={shadeHex(wood, -0.04)} />
      {/* plinth */}
      <rect x={x - w * 0.015} y={y + h - base} width={w * 1.03} height={base} fill={shadeHex(wood, -0.14)} />
      <rect x={x + side} y={y + h - base} width={inner} height={base * 0.25} fill={shadeHex(wood, -0.24)} />
      {Array.from({ length: rows }).map((_, ri) => {
        const top = y + crown + ri * rowH;
        const bottom = top + rowH - shelfT;
        const items: React.ReactNode[] = [];
        let cx = x + side + inner * 0.03;
        const end = x + side + inner * 0.97;
        let k = 0;
        // one row in three gets an ornament, one gets a flat stack
        const ornamentAt = ornaments && ri % 3 === 1 ? 0.55 + r() * 0.2 : -1;
        const stackAt = ri % 3 === 2 ? 0.15 + r() * 0.15 : -1;
        while (cx < end - inner * 0.04) {
          const frac = (cx - (x + side)) / inner;
          if (ornamentAt > 0 && frac > ornamentAt && frac < ornamentAt + 0.05) {
            const ow = inner * 0.16;
            const kind = Math.floor(r() * 3);
            const ox = cx + ow / 2;
            if (kind === 0)
              items.push(
                <g key={`o${k++}`}>
                  <circle cx={ox} cy={bottom - rowH * 0.34} r={rowH * 0.24} fill="#3d8fd1" />
                  <path d={`M${ox - rowH * 0.2} ${bottom - rowH * 0.38}q${rowH * 0.2} -${rowH * 0.08} ${rowH * 0.36} ${rowH * 0.04}`} stroke="#7dba67" strokeWidth={rowH * 0.1} fill="none" />
                  <rect x={ox - rowH * 0.05} y={bottom - rowH * 0.12} width={rowH * 0.1} height={rowH * 0.06} fill="#8a6a3b" />
                  <rect x={ox - rowH * 0.16} y={bottom - rowH * 0.06} width={rowH * 0.32} height={rowH * 0.06} fill="#6b4a2b" />
                </g>,
              );
            else if (kind === 1)
              items.push(
                <g key={`o${k++}`}>
                  <path d={`M${ox - rowH * 0.15} ${bottom}l${rowH * 0.04} -${rowH * 0.22}h${rowH * 0.22}l${rowH * 0.04} ${rowH * 0.22}z`} fill="#c9763a" />
                  {[-0.18, 0, 0.18].map((d, j) => (
                    <ellipse key={j} cx={ox + d * rowH} cy={bottom - rowH * (0.34 + (j === 1 ? 0.12 : 0))} rx={rowH * 0.1} ry={rowH * 0.2} fill={j === 1 ? "#3f9b5a" : "#2f7a4a"} transform={`rotate(${d * 120} ${ox + d * rowH} ${bottom - rowH * 0.3})`} />
                  ))}
                </g>,
              );
            else
              items.push(
                <g key={`o${k++}`}>
                  <path d={`M${ox - rowH * 0.16} ${bottom - rowH * 0.5}h${rowH * 0.32}v${rowH * 0.1}a${rowH * 0.16} ${rowH * 0.16} 0 01-${rowH * 0.32} 0z`} fill="#e0b84a" />
                  <rect x={ox - rowH * 0.03} y={bottom - rowH * 0.26} width={rowH * 0.06} height={rowH * 0.16} fill="#c99a2e" />
                  <rect x={ox - rowH * 0.13} y={bottom - rowH * 0.1} width={rowH * 0.26} height={rowH * 0.1} rx={rowH * 0.02} fill="#6b4a2b" />
                </g>,
              );
            cx += ow;
            continue;
          }
          if (stackAt > 0 && frac > stackAt && frac < stackAt + 0.05) {
            const sw = inner * 0.2;
            const n = 3 + Math.floor(r() * 2);
            let sy = bottom;
            for (let j = 0; j < n; j++) {
              const bh = rowH * (0.08 + r() * 0.04);
              const bw = sw * (0.8 + r() * 0.2);
              const col = SPINES[Math.floor(r() * SPINES.length)];
              items.push(<rect key={`s${k++}`} x={cx + (sw - bw) / 2} y={sy - bh} width={bw} height={bh} rx={bh * 0.15} fill={col} stroke={shadeHex(col, -0.2)} strokeWidth={0.4} />);
              items.push(<rect key={`p${k++}`} x={cx + (sw - bw) / 2 + bw * 0.06} y={sy - bh + bh * 0.2} width={bw * 0.88} height={bh * 0.6} fill="#f1e9d6" opacity={0.85} />);
              sy -= bh;
            }
            cx += sw;
            continue;
          }
          const bw = inner * (0.035 + r() * 0.03);
          const bh = rowH * (0.62 + r() * 0.26);
          const col = SPINES[Math.floor(r() * SPINES.length)];
          const lean = r() < 0.07 && cx + bw * 3 < end;
          const bx = cx;
          const by = bottom - bh;
          const book = (
            <g key={`b${k++}`} transform={lean ? `rotate(14 ${bx} ${bottom})` : undefined}>
              <rect x={bx} y={by} width={bw} height={bh} rx={bw * 0.12} fill={col} />
              <rect x={bx + bw * 0.68} y={by} width={bw * 0.32} height={bh} fill={shadeHex(col, -0.14)} />
              <rect x={bx} y={by + bh * 0.12} width={bw} height={bh * 0.035} fill={shadeHex(col, 0.28)} />
              <rect x={bx} y={by + bh * 0.82} width={bw} height={bh * 0.035} fill={shadeHex(col, 0.28)} />
              {bw > inner * 0.05 && <rect x={bx + bw * 0.22} y={by + bh * 0.32} width={bw * 0.5} height={bh * 0.22} rx={bw * 0.05} fill={shadeHex(col, 0.38)} opacity={0.7} />}
            </g>
          );
          items.push(book);
          cx += lean ? bw * 2.2 : bw + inner * 0.004;
        }
        return (
          <g key={ri}>
            {/* back shadow under the shelf above */}
            <rect x={x + side} y={top} width={inner} height={rowH * 0.12} fill="#000" opacity={0.18} />
            {items}
            {/* shelf board */}
            <rect x={x + side * 0.6} y={bottom} width={inner + side * 0.8} height={shelfT} fill={shadeHex(wood, 0.1)} />
            <rect x={x + side * 0.6} y={bottom + shelfT * 0.7} width={inner + side * 0.8} height={shelfT * 0.3} fill={shadeHex(wood, -0.18)} />
          </g>
        );
      })}
      {/* side panel highlight */}
      <rect x={x} y={y + crown} width={side * 0.4} height={h - crown - base} fill={shadeHex(wood, 0.14)} opacity={0.6} />
      <rect x={x + w - side * 0.4} y={y + crown} width={side * 0.4} height={h - crown - base} fill="#000" opacity={0.12} />
    </g>
  );
}

/** A hardcover trend book seen from the spine, for library shelves. Title runs up the spine. */
export function TrendSpine({ x, y, w, h, color, title, progress, quiz }: { x: number; y: number; w: number; h: number; color: string; title: string; progress: number; quiz?: "ready" | string }) {
  const dark = shadeHex(color, -0.22);
  const t = title.length > 34 ? title.slice(0, 33) + "…" : title;
  const fs = Math.min(w * 0.42, (h * 0.62) / Math.max(8, t.length * 0.56));
  return (
    <g>
      {/* page block peeking out at the top */}
      <rect x={x + w * 0.08} y={y - h * 0.012} width={w * 0.84} height={h * 0.03} fill="#f3ead6" />
      <rect x={x} y={y} width={w} height={h} rx={w * 0.12} fill={color} />
      <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} rx={w * 0.08} fill={dark} opacity={0.55} />
      <rect x={x} y={y} width={w * 0.14} height={h} fill="#fff" opacity={0.18} />
      {/* raised bands and gold rules */}
      {[0.07, 0.15, 0.85, 0.93].map((f) => (
        <rect key={f} x={x} y={y + h * f} width={w} height={h * 0.018} fill="#f2c94c" opacity={0.9} />
      ))}
      <rect x={x + w * 0.16} y={y + h * 0.2} width={w * 0.68} height={h * 0.6} rx={w * 0.06} fill={dark} opacity={0.35} />
      <text transform={`translate(${x + w / 2 + fs * 0.35} ${y + h * 0.5}) rotate(-90)`} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#fff8e1" fontFamily="'Fredoka Variable', system-ui" letterSpacing={0.3}>
        {t}
      </text>
      {/* ribbon bookmark: longer as more pages are read */}
      <path d={`M${x + w * 0.62} ${y + h}v${8 + progress * 26}l-${w * 0.12} -5l-${w * 0.12} 5v-${8 + progress * 26}z`} fill="#e5484d" />
      {quiz && (
        <g>
          <circle cx={x + w / 2} cy={y - 14} r={11} fill={quiz === "ready" ? "#f2b134" : "#3fbf6f"} stroke="#fff" strokeWidth={2} />
          <text x={x + w / 2} y={y - 10} textAnchor="middle" fontSize={quiz === "ready" ? 12 : 9} fontWeight={800} fill={quiz === "ready" ? "#0d1a2e" : "#fff"} fontFamily="system-ui">
            {quiz === "ready" ? "!" : quiz}
          </text>
        </g>
      )}
    </g>
  );
}

/** Extra item drawings (100×100 box). Returns null for arts drawn by ItemArt itself. */
export function DecorArt({ item }: { item: ShopItem }) {
  const c = item.color;
  const a = item.accent ?? "#d4a73a";
  switch (item.art) {
    case "shelf":
    case "shelf-tall": {
      const tall = item.art === "shelf-tall";
      return (
        <g>
          <Bookcase x={tall ? 12 : 16} y={tall ? 4 : 26} w={tall ? 76 : 68} h={tall ? 94 : 72} rows={tall ? 5 : 3} wood={c} seed={c.length * 31 + item.id.length * 7} />
          {item.id === "shelf-ladder" && (
            <g stroke="#c99a2e" strokeWidth="2" strokeLinecap="round">
              <path d="M72 6l12 92M82 6l12 92" />
              {[20, 34, 48, 62, 76, 90].map((yy) => (
                <path key={yy} d={`M${72 + (yy - 6) * 0.13} ${yy}h10`} />
              ))}
            </g>
          )}
        </g>
      );
    }
    // ------------------------------------------------ plants
    case "fern":
      return (
        <g>
          {Array.from({ length: 9 }).map((_, i) => {
            const ang = -80 + i * 20;
            return <path key={i} d="M50 62q-6 -22 0 -46" stroke={i % 2 ? shadeHex(c, -0.1) : c} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="5 2" transform={`rotate(${ang} 50 64)`} />;
          })}
          <path d="M34 62h32l-4 30H38z" fill={a} />
          <rect x="31" y="58" width="38" height="8" rx="3" fill={shadeHex(a, 0.1)} />
        </g>
      );
    case "monstera":
      return (
        <g>
          {[
            [-40, 38],
            [-10, 30],
            [25, 34],
            [55, 42],
            [5, 48],
          ].map(([ang, len], i) => (
            <g key={i} transform={`rotate(${ang} 50 70)`}>
              <path d={`M50 70V${70 - len}`} stroke={shadeHex(c, -0.2)} strokeWidth="2" />
              <path d={`M50 ${70 - len - 16}c14 2 16 18 0 24c-16 -6 -14 -22 0 -24z`} fill={i % 2 ? c : shadeHex(c, 0.08)} />
              <path d={`M50 ${70 - len - 14}v20M44 ${70 - len - 8}l4 3M56 ${70 - len - 8}l-4 3`} stroke={shadeHex(c, -0.25)} strokeWidth="1.4" />
            </g>
          ))}
          <path d="M36 70h28l-3 24H39z" fill={a} />
          <rect x="34" y="67" width="32" height="6" rx="2" fill={shadeHex(a, -0.08)} />
        </g>
      );
    case "bonsai":
      return (
        <g>
          <path d="M48 82c-2-12 4-18 -4-28c-4 -6 2 -10 8 -6c6 4 2 14 8 18" stroke="#6b4a2b" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[
            [36, 46, 14],
            [56, 40, 16],
            [66, 58, 11],
            [44, 34, 10],
          ].map(([cx, cy, r], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.6} fill={i % 2 ? c : shadeHex(c, 0.1)} />
          ))}
          <rect x="26" y="82" width="48" height="10" rx="3" fill={a} />
          <rect x="30" y="92" width="6" height="3" fill={shadeHex(a, -0.2)} />
          <rect x="64" y="92" width="6" height="3" fill={shadeHex(a, -0.2)} />
        </g>
      );
    case "olive":
      return (
        <g>
          <path d="M50 92V40M50 60l-12-12M50 52l12-14" stroke="#7a5a3a" strokeWidth="4" strokeLinecap="round" />
          {Array.from({ length: 22 }).map((_, i) => {
            const ang = (i * 137) % 360;
            const rr = 8 + ((i * 7) % 18);
            const cx = 50 + Math.cos((ang * Math.PI) / 180) * rr;
            const cy = 36 + Math.sin((ang * Math.PI) / 180) * rr * 0.7;
            return <ellipse key={i} cx={cx} cy={cy} rx="5" ry="2" fill={i % 3 ? c : "#a9bf8a"} transform={`rotate(${ang} ${cx} ${cy})`} />;
          })}
          {[
            [42, 30],
            [58, 40],
            [48, 46],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#3b3a5a" />
          ))}
          <path d="M34 80h32l-4 16H38z" fill={a} />
        </g>
      );
    // ------------------------------------------------ lamps
    case "lamp-banker":
      return (
        <g>
          <ellipse cx="50" cy="54" rx="40" ry="14" fill="#fff3c4" opacity=".35" />
          <path d="M22 48q28 -18 56 0z" fill={c} />
          <path d="M22 48h56" stroke={shadeHex(c, -0.2)} strokeWidth="3" />
          <rect x="48" y="48" width="4" height="34" fill={a} />
          <rect x="30" y="82" width="40" height="8" rx="3" fill={a} />
          <path d="M66 54v14" stroke={a} strokeWidth="1.5" />
          <circle cx="66" cy="70" r="2" fill={a} />
        </g>
      );
    case "lamp-arc":
      return (
        <g>
          <path d="M30 96V40q0 -30 40 -26" stroke={c} strokeWidth="4" fill="none" />
          <path d="M58 16a12 10 0 0124 0z" fill={c} />
          <ellipse cx="70" cy="18" rx="10" ry="3" fill={a} />
          <path d="M70 20l-22 70h44z" fill={a} opacity=".18" />
          <ellipse cx="30" cy="96" rx="14" ry="3" fill={shadeHex(c, -0.3)} />
        </g>
      );
    case "lamp-lantern":
      return (
        <g>
          <circle cx="50" cy="52" r="34" fill={a} opacity=".18" />
          <path d="M40 22h20l4 8H36z" fill={c} />
          <rect x="38" y="30" width="24" height="40" rx="4" fill={a} opacity=".9" />
          <path d="M38 30v40M62 30v40M50 30v40M38 50h24" stroke={c} strokeWidth="2.5" />
          <path d="M36 70h28l-4 8H40z" fill={c} />
          <path d="M44 22a6 6 0 0112 0" stroke={c} strokeWidth="2.5" fill="none" />
          <rect x="44" y="78" width="12" height="16" fill={shadeHex(c, -0.3)} />
          <rect x="34" y="92" width="32" height="5" rx="2" fill={shadeHex(c, -0.3)} />
        </g>
      );
    // ------------------------------------------------ rugs (drawn flat; the room lays them on the floor)
    case "rug":
      return (
        <g>
          <rect x="6" y="20" width="88" height="60" rx="6" fill={c} />
          <rect x="12" y="26" width="76" height="48" rx="4" fill="none" stroke={a} strokeWidth="3" />
          <path d="M50 34l14 16-14 16-14-16z" fill={a} />
          <path d="M50 42l7 8-7 8-7-8z" fill={c} />
          {[20, 80].map((x) => (
            <path key={x} d={`M${x} 40l6 10-6 10-6-10z`} fill={shadeHex(a, -0.1)} />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M${10 + i * 7.3} 80v5M${10 + i * 7.3} 15v5`} stroke={a} strokeWidth="1.5" />
          ))}
        </g>
      );
    case "rug-compass":
      return (
        <g>
          <ellipse cx="50" cy="50" rx="44" ry="34" fill={c} />
          <ellipse cx="50" cy="50" rx="38" ry="28" fill="none" stroke={a} strokeWidth="2" />
          <path d="M50 22l5 28-5 28-5-28z" fill={a} />
          <path d="M18 50l32 -5 32 5 -32 5z" fill={shadeHex(a, -0.15)} />
          <text x="50" y="20" textAnchor="middle" fontSize="7" fontWeight="800" fill={a}>
            N
          </text>
        </g>
      );
    case "rug-map":
      return (
        <g>
          <rect x="6" y="20" width="88" height="60" rx="6" fill={c} />
          <path d="M14 36c6-6 14-4 18 2s-2 10-6 14-10 2-12-4zM40 30c8-4 18-2 20 4s-6 8-8 14-6 10-10 6 0-12-2-18zM64 34c8-4 18 0 20 6s-6 6-10 6-12-6-10-12zM74 60c4-2 10 0 10 4s-6 4-10 2z" fill={a} />
          <rect x="6" y="20" width="88" height="60" rx="6" fill="none" stroke="#f3ead6" strokeWidth="3" />
        </g>
      );
    // ------------------------------------------------ pets
    case "cat":
      return (
        <g>
          <ellipse cx="50" cy="92" rx="26" ry="4" fill="#000" opacity=".15" />
          <path d="M70 84c14 0 18-16 10-22" stroke={c} strokeWidth="6" fill="none" strokeLinecap="round" className="wp-tail" />
          <ellipse cx="54" cy="76" rx="22" ry="14" fill={c} />
          <circle cx="34" cy="62" r="14" fill={c} />
          <path d="M23 54l3-14 9 9zM45 54l-3-14-9 9z" fill={c} />
          <path d="M26 50l1-6 4 4zM42 50l-1-6-4 4z" fill={a} />
          <ellipse cx="34" cy="68" rx="7" ry="5" fill={a} />
          <circle cx="29" cy="61" r="1.8" fill="#1d2430" />
          <circle cx="39" cy="61" r="1.8" fill="#1d2430" />
          <path d="M33 66l1 1 1-1" stroke="#1d2430" strokeWidth="1" fill="none" />
          <path d="M40 86v4M48 87v4M62 87v4M70 85v4" stroke={shadeHex(c, -0.15)} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "dog":
      return (
        <g>
          <ellipse cx="50" cy="92" rx="28" ry="4" fill="#000" opacity=".15" />
          <path d="M74 66q12 -10 8 -20" stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" className="wp-tail" />
          <ellipse cx="56" cy="72" rx="22" ry="13" fill={a} />
          <path d="M40 66c6-6 24-8 36 0v8H40z" fill={c} />
          <path d="M40 86V78M50 88V80M64 88V80M72 86V78" stroke={a} strokeWidth="5" strokeLinecap="round" />
          <circle cx="34" cy="54" r="13" fill={c} />
          <ellipse cx="28" cy="60" rx="9" ry="7" fill={a} />
          <path d="M24 44c-6 2-8 14-2 20l4-4zM44 44c6 2 8 14 2 20l-4-4z" fill={shadeHex(c, -0.2)} />
          <circle cx="30" cy="51" r="1.8" fill="#1d2430" />
          <circle cx="38" cy="51" r="1.8" fill="#1d2430" />
          <ellipse cx="24" cy="58" rx="3" ry="2.2" fill="#1d2430" />
        </g>
      );
    case "parrot":
      return (
        <g>
          <path d="M20 88h60" stroke="#6b4a2b" strokeWidth="5" strokeLinecap="round" />
          <path d="M50 60c-4 16 -2 30 6 40l6 -2c-4 -12 -4 -24 -2 -36z" fill="#2f5d9e" />
          <ellipse cx="52" cy="62" rx="14" ry="20" fill={c} />
          <path d="M44 56c-8 6-8 18 0 24 4-8 4-16 0-24z" fill={shadeHex(c, -0.15)} />
          <circle cx="52" cy="40" r="12" fill={a} />
          <circle cx="55" cy="38" r="2.5" fill="#fff" />
          <circle cx="55.5" cy="38" r="1.3" fill="#1d2430" />
          <path d="M62 40c6 0 8 6 4 10-2-4-4-6-6-6z" fill="#f2b134" />
          <path d="M46 86l-2 4M56 86l2 4" stroke="#b07a3a" strokeWidth="2.5" />
        </g>
      );
    case "owl":
      return (
        <g>
          <path d="M20 90h60" stroke="#6b4a2b" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="50" cy="62" rx="20" ry="26" fill={c} />
          <ellipse cx="50" cy="70" rx="13" ry="16" fill={shadeHex(c, 0.25)} />
          {[64, 72, 80].map((y) => (
            <path key={y} d={`M42 ${y}q4 3 8 0q4 3 8 0`} stroke={shadeHex(c, -0.1)} strokeWidth="1.4" fill="none" />
          ))}
          <path d="M32 40l6 8M68 40l-6 8" stroke={c} strokeWidth="6" strokeLinecap="round" />
          <circle cx="42" cy="50" r="8" fill="#fff" />
          <circle cx="58" cy="50" r="8" fill="#fff" />
          <circle cx="42" cy="50" r="5" fill={a} />
          <circle cx="58" cy="50" r="5" fill={a} />
          <circle cx="42" cy="50" r="2.5" fill="#1d2430" className="wp-blink" />
          <circle cx="58" cy="50" r="2.5" fill="#1d2430" className="wp-blink" />
          <path d="M47 58l3 5 3-5z" fill="#f2b134" />
        </g>
      );
    // ------------------------------------------------ new collectibles
    case "dove":
      return (
        <g>
          <path d="M26 60c10-2 20 -14 36 -12c10 2 14 10 12 16c-10 6 -30 8 -48 -4z" fill={c} stroke="#c9ccd1" />
          <path d="M44 52c-4-14 6-26 20-28c-2 10-6 20-16 28z" fill={shadeHex(c, -0.06)} stroke="#c9ccd1" />
          <circle cx="68" cy="52" r="1.6" fill="#1d2430" />
          <path d="M74 54l8 2-8 2" fill="#f2b134" />
          <path d="M80 56q8 4 6 12" stroke={a} strokeWidth="1.8" fill="none" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={82 + i * 1.5} cy={60 + i * 3} rx="3" ry="1.4" fill={a} />
          ))}
          <Plinth />
        </g>
      );
    case "gavel":
      return (
        <g>
          <rect x="22" y="76" width="56" height="8" rx="3" fill={shadeHex(c, -0.15)} />
          <rect x="34" y="70" width="32" height="7" rx="2" fill={c} />
          <g transform="rotate(-30 50 46)">
            <rect x="30" y="36" width="34" height="16" rx="4" fill={c} />
            <rect x="34" y="36" width="4" height="16" fill={a} />
            <rect x="56" y="36" width="4" height="16" fill={a} />
            <rect x="45" y="52" width="5" height="30" rx="2" fill={shadeHex(c, 0.1)} />
          </g>
        </g>
      );
    case "hourglass":
      return (
        <g>
          <rect x="30" y="18" width="40" height="7" rx="2" fill="#6b4a2b" />
          <rect x="30" y="80" width="40" height="7" rx="2" fill="#6b4a2b" />
          <path d="M36 25h28c0 14-12 18-12 27s12 13 12 28H36c0-15 12-19 12-28s-12-13-12-27z" fill="#e8f1f7" opacity=".75" stroke={c} strokeWidth="1.5" />
          <path d="M40 30h20c-2 8-8 12-10 16c-2-4-8-8-10-16z" fill={a} />
          <path d="M38 80c2-8 8-12 12-12s10 4 12 12z" fill={a} />
          <path d="M50 50v18" stroke={a} strokeWidth="1.5" />
          <path d="M32 25v55M68 25v55" stroke="#6b4a2b" strokeWidth="3" />
        </g>
      );
  }
  return null;
}

function Plinth() {
  return (
    <g>
      <rect x="30" y="74" width="40" height="8" rx="2" fill="#6b4a2b" />
      <rect x="24" y="82" width="52" height="8" rx="3" fill="#4d331d" />
    </g>
  );
}

/** Extra window views for new office styles. */
export function DecorView({ art }: { art: string }) {
  switch (art) {
    case "desert":
      return (
        <g>
          <rect width="100" height="100" fill="#f6c58a" />
          <rect width="100" height="55" fill="#7fb6e8" />
          <circle cx="76" cy="22" r="8" fill="#fff4c2" />
          <path d="M0 62c18-10 30-8 46 0s34 6 54-4v42H0z" fill="#d9874a" />
          <path d="M0 76c22-8 40-4 58 2s30 2 42-2v24H0z" fill="#c06b37" />
          <path d="M22 60v-12M18 52h8" stroke="#3f7334" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "rainforest":
      return (
        <g>
          <rect width="100" height="100" fill="#cfe8d0" />
          {Array.from({ length: 9 }).map((_, i) => (
            <ellipse key={i} cx={(i * 13) % 100} cy={20 + (i % 3) * 14} rx="18" ry="12" fill={["#2f7a4a", "#3f9b5a", "#26603b"][i % 3]} />
          ))}
          <rect y="70" width="100" height="30" fill="#3f6b3a" />
          <path d="M60 70V40M66 70V44" stroke="#6b4a2b" strokeWidth="3" />
          <path d="M0 84c20-4 40 2 60-2s30 0 40 0" stroke="#7fc7d9" strokeWidth="4" fill="none" />
        </g>
      );
  }
  return null;
}
