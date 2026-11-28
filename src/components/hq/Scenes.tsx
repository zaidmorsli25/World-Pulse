"use client";
// Illustrated, explorable scenes for every HQ floor. Each is drawn in a 1600×1000 box and is
// mostly live: the library shelf holds your real trend books, the situation room's screens show
// the stories on the map right now, and the rooftop sky follows your local time of day.
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { useEffect, useMemo, useState } from "react";
import { CATALOG_BY_ID, type ShopItem } from "@/lib/game/catalog";
import { levelFromXp } from "@/lib/game/progression";
import { useWorld } from "@/lib/client/world";
import { connectQuizOpen, trendPages } from "@/lib/game/engine";
import type { PublicTrend } from "@/lib/trends";
import type { NewsEvent, PlayerState } from "@/lib/types";
import { REGIONS } from "@/lib/types";
import { CLAIM_KIND } from "../briefing/BriefingModal";
import { CATEGORY_META } from "../ui/icons";
import { Bookcase, rng, shadeHex, TrendSpine } from "./Decor";
import { ItemArt, RoomView } from "./ItemArt";
import { Hotspot, SH, SW } from "./Stage";

const get = (id: string | undefined): ShopItem | undefined => (id ? CATALOG_BY_ID.get(id) : undefined);

/** Places a 100×100 ItemArt drawing into the scene at (x, y) with size (w, h). */
export function Place({ item, x, y, w, h, stretch }: { item?: ShopItem; x: number; y: number; w: number; h: number; stretch?: boolean }) {
  if (!item) return null;
  return (
    <svg x={x} y={y} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio={stretch ? "none" : "xMidYMax meet"} overflow="visible">
      <title>{item.name}</title>
      <ItemArt item={item} />
    </svg>
  );
}

/** Re-renders once a minute (wall clocks, the rooftop sky). */
function useMinute() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function Clock({ x, y, r, face = "#f7f3ea", rim = "#6b4a2b" }: { x: number; y: number; r: number; face?: string; rim?: string }) {
  const now = useMinute();
  const m = now.getMinutes();
  const h = (now.getHours() % 12) + m / 60;
  const hand = (deg: number, len: number, w: number) => <line x1={x} y1={y} x2={x + Math.sin((deg * Math.PI) / 180) * len} y2={y - Math.cos((deg * Math.PI) / 180) * len} stroke="#1d2430" strokeWidth={w} strokeLinecap="round" />;
  return (
    <g>
      <title>{now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</title>
      <circle cx={x} cy={y + 4} r={r + 4} fill="#000" opacity=".15" />
      <circle cx={x} cy={y} r={r + 4} fill={rim} />
      <circle cx={x} cy={y} r={r} fill={face} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={x + Math.sin((i * Math.PI) / 6) * r * 0.82} y1={y - Math.cos((i * Math.PI) / 6) * r * 0.82} x2={x + Math.sin((i * Math.PI) / 6) * r * 0.94} y2={y - Math.cos((i * Math.PI) / 6) * r * 0.94} stroke="#1d2430" strokeWidth={i % 3 ? 1.5 : 3} />
      ))}
      {hand(h * 30, r * 0.5, 5)}
      {hand(m * 6, r * 0.75, 3)}
      <circle cx={x} cy={y} r={4} fill="#c94c4c" />
    </g>
  );
}

function Curtain({ x, y, w, h, color, flip }: { x: number; y: number; w: number; h: number; color: string; flip?: boolean }) {
  const folds = 4;
  return (
    <g transform={flip ? `translate(${x * 2 + w} 0) scale(-1 1)` : undefined}>
      <path d={`M${x} ${y}h${w}c-${w * 0.2} ${h * 0.4} -${w * 0.1} ${h * 0.7} ${w * 0.35} ${h}H${x}z`} fill={color} />
      {Array.from({ length: folds }).map((_, i) => (
        <path key={i} d={`M${x + (i + 1) * (w / (folds + 1))} ${y + 4}q${-w * 0.05} ${h * 0.5} ${w * 0.08 + i * 4} ${h - 8}`} stroke={shadeHex(color, -0.15)} strokeWidth="5" fill="none" opacity=".7" />
      ))}
      <rect x={x - 6} y={y - 10} width={w + 12} height={14} rx={7} fill="#8a6a3b" />
    </g>
  );
}

// ================================================================================== OFFICE

const WALL: Record<string, [string, string]> = {
  basement: ["#d7cfbd", "#bdb39d"],
  city: ["#dfe7ef", "#c7d3df"],
  harbor: ["#e3efe9", "#cbded5"],
  alpine: ["#efe5d6", "#dccdb5"],
  situation: ["#26303d", "#1b232d"],
  embassy: ["#e9dccb", "#d6c3aa"],
  orbital: ["#1c2340", "#141a31"],
  desert: ["#f2e2cc", "#e2cbab"],
  rainforest: ["#e1ecdc", "#c8dbc0"],
};
const FLOOR: Record<string, string> = { basement: "#8b7a63", city: "#8a6a4a", harbor: "#7d5f45", alpine: "#9b7650", situation: "#2a2f37", embassy: "#5c3523", orbital: "#2c3350", desert: "#9a6a44", rainforest: "#6b5236" };

export function OfficeScene({ player, onDesk, onMap, onShelf, onDecorate, onProfile }: { player: PlayerState; onDesk: () => void; onMap: () => void; onShelf: () => void; onDecorate: () => void; onProfile: () => void }) {
  const e = player.equipped;
  const bg = get(e.background) ?? CATALOG_BY_ID.get("bg-basement")!;
  const [wall, wallDark] = WALL[bg.art] ?? WALL.basement;
  const dark = bg.art === "situation" || bg.art === "orbital";
  const info = levelFromXp(player.xp);
  const display = (e.display ?? []).map(get).filter(Boolean) as ShopItem[];
  const lamp = get(e.lamp);
  const [spin, setSpin] = useState(false);
  const trim = dark ? "#121a24" : shadeHex(wallDark, -0.18);

  return (
    <g>
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b4f8f" />
          <stop offset=".6" stopColor="#c86f7a" />
          <stop offset="1" stopColor="#f2b56b" />
        </linearGradient>
        <linearGradient id="of-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wall} />
          <stop offset="1" stopColor={wallDark} />
        </linearGradient>
        <radialGradient id="of-light" cx=".5" cy=".15" r=".75">
          <stop offset="0" stopColor="#fff6d8" stopOpacity={dark ? 0.18 : 0.45} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="of-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff7d6" stopOpacity=".38" />
          <stop offset="1" stopColor="#fff7d6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="of-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shadeHex(FLOOR[bg.art] ?? FLOOR.basement, -0.08)} />
          <stop offset="1" stopColor={shadeHex(FLOOR[bg.art] ?? FLOOR.basement, 0.06)} />
        </linearGradient>
        <clipPath id="of-window">
          <rect x="90" y="120" width="360" height="290" rx="14" />
        </clipPath>
      </defs>

      {/* walls, wainscoting, crown */}
      <rect width={SW} height={SH} fill="url(#of-wall)" />
      {bg.art === "basement" && Array.from({ length: 9 }).map((_, r) => <path key={r} d={`M0 ${70 + r * 70}h1600`} stroke="#000" strokeOpacity=".05" strokeWidth="3" />)}
      <rect y="0" width={SW} height="26" fill={trim} opacity=".55" />
      <rect y="560" width={SW} height="200" fill={shadeHex(wallDark, -0.06)} />
      <rect y="556" width={SW} height="10" fill={trim} opacity=".6" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={24 + i * 200} y="590" width="170" height="140" rx="6" fill="none" stroke={trim} strokeOpacity=".35" strokeWidth="4" />
      ))}

      {/* floor: planks */}
      <rect y="760" width={SW} height="240" fill="url(#of-floor)" />
      <rect y="752" width={SW} height="14" fill="#000" opacity=".2" />
      {Array.from({ length: 5 }).map((_, i) => (
        <path key={`h${i}`} d={`M0 ${790 + i * 48}h1600`} stroke="#000" strokeOpacity=".08" strokeWidth="3" />
      ))}
      {Array.from({ length: 22 }).map((_, i) => (
        <path key={`v${i}`} d={`M${(i * 173) % 1600} ${766 + (i % 5) * 48}v48`} stroke="#000" strokeOpacity=".08" strokeWidth="3" />
      ))}

      {/* ceiling pendant */}
      <path d="M800 0v70" stroke="#3b3f48" strokeWidth="4" />
      <path d="M740 110q60 -60 120 0z" fill={dark ? "#3a4452" : "#2f5d4a"} />
      <ellipse cx="800" cy="110" rx="60" ry="8" fill="#fff3c4" />
      <rect width={SW} height={SH} fill="url(#of-light)" pointerEvents="none" />

      {/* window, curtains, light beam on the floor */}
      <Hotspot label="Window" hint="Change your office style" x={270} y={140} onClick={onDecorate}>
        <rect x="78" y="108" width="384" height="314" rx="20" fill={dark ? "#0d1219" : "#f7f3ea"} />
        <g clipPath="url(#of-window)">
          <svg x="90" y="120" width="360" height="290" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            <RoomView art={bg.art} />
          </svg>
        </g>
        <path d="M270 120v290M90 265h360" stroke={dark ? "#0d1219" : "#f7f3ea"} strokeWidth="10" />
        <rect x="64" y="418" width="412" height="18" rx="6" fill={dark ? "#0d1219" : "#e9e1cf"} />
      </Hotspot>
      <Curtain x={40} y={96} w={90} h={360} color={dark ? "#2b3a55" : "#b5462f"} />
      <Curtain x={410} y={96} w={90} h={360} color={dark ? "#2b3a55" : "#b5462f"} flip />
      {!dark && <path d="M90 430L470 430L760 1000L180 1000z" fill="url(#of-beam)" pointerEvents="none" />}

      {/* rank plaque */}
      <Hotspot label={info.rank.name} hint="Your rank. Open your profile" x={265} y={470} onClick={onProfile}>
        <g transform="translate(140 450)">
          <rect width="250" height="96" rx="14" fill={dark ? "#121a24" : "#2b3a55"} stroke="#e0b84a" strokeWidth="5" />
          <text x="125" y="40" textAnchor="middle" fontSize="34">
            {info.rank.icon}
          </text>
          <text x="125" y="78" textAnchor="middle" fontSize="22" fontWeight="700" fill="#ffe3a3" fontFamily="Fredoka, sans-serif">
            {info.rank.name}
          </text>
        </g>
      </Hotspot>

      {/* wall map */}
      <Hotspot label="Wall map" hint="Back to the world map" x={800} y={90} onClick={onMap}>
        <Place item={get(e.wallmap)} x={560} y={-40} w={480} h={480} />
      </Hotspot>

      {/* clock */}
      <Clock x={1070} y={110} r={42} />

      {/* rug (laid flat in perspective) */}
      <Place item={get(e.rug)} x={360} y={800} w={900} h={230} stretch />

      {/* bookshelf */}
      <Hotspot label="Bookshelf" hint="Go to the Library floor" x={1340} y={170} onClick={onShelf}>
        <Place item={get(e.bookshelf)} x={1120} y={150} w={440} h={640} stretch />
      </Hotspot>

      {/* display shelf */}
      <Hotspot label="Display shelf" hint="Arrange your collectibles" x={800} y={420} onClick={onDecorate}>
        <rect x="490" y="440" width="620" height="20" rx="6" fill="#6b4a2b" />
        <rect x="490" y="440" width="620" height="6" rx="3" fill="#8a6a3b" />
        <path d="M530 460l20 30M1070 460l-20 30" stroke="#5a3d22" strokeWidth="10" strokeLinecap="round" />
        {display.length === 0 && (
          <text x="800" y="425" textAnchor="middle" fontSize="22" fill={dark ? "#9aa7b8" : "#7a6f5c"} fontStyle="italic">
            Collectibles you display appear here
          </text>
        )}
        {display.map((it, i) => (
          <Place key={it.id} item={it} x={490 + i * 124} y={300} w={128} h={145} />
        ))}
      </Hotspot>

      {/* flag, standing lamp, plant */}
      <Place item={get(e.flag)} x={360} y={420} w={340} h={340} />
      {lamp && lamp.art !== "lamp-banker" && <Place item={lamp} x={1000} y={430} w={240} h={360} />}
      <Place item={get(e.plant)} x={1440} y={600} w={170} h={230} />

      {/* desk with monitor, lamp and globe */}
      <Hotspot label="Your desk" hint="Open today's briefings" x={800} y={620} onClick={onDesk}>
        <Place item={get(e.desk)} x={470} y={384} w={660} h={660} />
        <Place item={get(e.monitor)} x={660} y={420} w={280} h={280} />
        {lamp?.art === "lamp-banker" && <Place item={lamp} x={520} y={560} w={130} h={140} />}
        {/* coffee mug with steam */}
        <g>
          <rect x="890" y="676" width="34" height="38" rx="6" fill="#f7f3ea" stroke="#c9c2b2" strokeWidth="2" />
          <path d="M924 684q14 2 0 22" stroke="#c9c2b2" strokeWidth="5" fill="none" />
          {[0, 1].map((i) => (
            <path key={i} d={`M${900 + i * 12} 668q-8 -12 0 -24q8 -12 0 -24`} stroke="#fff" strokeWidth="4" fill="none" opacity=".6" className="wp-steam" style={{ animationDelay: `${i * 1.4}s` }} />
          ))}
        </g>
      </Hotspot>
      <Hotspot label="Globe" hint={spin ? "Click to stop it" : "Give it a spin"} x={1025} y={480} onClick={() => setSpin((s) => !s)}>
        <g className={spin ? "wp-spin" : ""} style={spin ? { animationDuration: "2.5s" } : undefined}>
          <Place item={get(e.globe)} x={930} y={470} w={190} h={190} />
        </g>
      </Hotspot>
    </g>
  );
}

// ================================================================================= LIBRARY

export function LibraryScene({ player, trends, onBook, onFollow, onMap }: { player: PlayerState; trends: PublicTrend[]; onBook: (id: string) => void; onFollow: () => void; onMap: () => void }) {
  const books = trends.filter((t) => player.trendBooks?.[t.id]?.following);
  const slots = 10;
  const shown = books.slice(0, slots);
  return (
    <g>
      <defs>
        <pattern id="lib-paper" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#2f4f45" />
          <path d="M40 10c8 10 8 20 0 30c-8-10-8-20 0-30zM0 50c8 10 8 20 0 30M80 50c-8 10-8 20 0 30" fill="#36594e" />
        </pattern>
        <linearGradient id="lib-fire" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffdd55" />
          <stop offset=".5" stopColor="#ff9a2e" />
          <stop offset="1" stopColor="#e5484d" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id="lib-glow" cx=".5" cy=".8" r=".6">
          <stop offset="0" stopColor="#ffb347" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lib-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".1" />
        </linearGradient>
        <clipPath id="lib-win">
          <path d="M690 420V200a110 110 0 01220 0v220z" />
        </clipPath>
      </defs>
      <rect width={SW} height={SH} fill="url(#lib-paper)" />
      <rect y="0" width={SW} height="30" fill="#3b2616" />
      <rect y="620" width={SW} height="140" fill="#5a3a22" />
      <rect y="614" width={SW} height="10" fill="#7a5232" />
      {/* herringbone floor */}
      <rect y="760" width={SW} height="240" fill="#7a4f2c" />
      {Array.from({ length: 34 }).map((_, i) =>
        [0, 1, 2, 3].map((r) => <path key={`${i}-${r}`} d={`M${i * 50 - 20 + (r % 2) * 25} ${770 + r * 58}l25 29l25 -29`} stroke="#5f3b1f" strokeWidth="3" fill="none" opacity=".6" />),
      )}
      <rect y="752" width={SW} height="12" fill="#000" opacity=".25" />

      {/* arched window with rain */}
      <path d="M676 430V200a124 124 0 01248 0v230z" fill="#3b2616" />
      <g clipPath="url(#lib-win)">
        <rect x="690" y="80" width="220" height="340" fill="#30415e" />
        <path d="M690 360c40-30 80-20 110 -8s70 10 110 -20v88H690z" fill="#22304a" />
        <g className="wp-rain" opacity=".55">
          {Array.from({ length: 40 }).map((_, i) => {
            const rr = rng(i + 3);
            const x = 690 + rr() * 220;
            const y = 40 + rr() * 380;
            return <path key={i} d={`M${x} ${y}l-6 26`} stroke="#bcd3f0" strokeWidth="2" />;
          })}
        </g>
      </g>
      <path d="M800 80v340M690 300h220" stroke="#3b2616" strokeWidth="8" />
      <Curtain x={630} y={70} w={80} h={380} color="#7a2a3a" />
      <Curtain x={890} y={70} w={80} h={380} color="#7a2a3a" flip />

      {/* generic bookcases left and right, with a rolling ladder */}
      <Bookcase x={20} y={90} w={330} h={680} rows={6} wood="#6b4325" seed={11} />
      <Bookcase x={1250} y={90} w={330} h={680} rows={6} wood="#6b4325" seed={29} />
      <g stroke="#c99a2e" strokeWidth="7" strokeLinecap="round">
        <path d="M250 110l60 650M300 110l60 650" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M${254 + i * 6.9 * 1.0} ${180 + i * 70}h50`} />
        ))}
      </g>

      {/* the trend book cabinet */}
      <g>
        <rect x="380" y="130" width="250" height="620" rx="10" fill="#4a2c17" />
        <rect x="372" y="118" width="266" height="26" rx="8" fill="#5f3a1e" />
        <rect x="396" y="170" width="218" height="560" fill="#2a180c" />
        <rect x="430" y="146" width="150" height="20" rx="4" fill="#c99a2e" />
        <text x="505" y="161" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b2616" fontFamily="'Fredoka Variable', system-ui" letterSpacing="2">
          TREND BOOKS
        </text>
        {[0, 1].map((row) => {
          const top = 180 + row * 280;
          const base = top + 260;
          return (
            <g key={row}>
              <rect x="396" y={base} width="218" height="14" fill="#6b4325" />
              {Array.from({ length: 5 }).map((_, k) => {
                const i = row * 5 + k;
                const t = shown[i];
                const bx = 404 + k * 42;
                const bh = 200 + ((i * 37) % 40);
                if (!t)
                  return (
                    <Hotspot key={i} label="Empty space" hint="Follow a trend to fill it" x={bx + 17} y={base - 120} onClick={onFollow}>
                      <rect x={bx} y={base - bh} width={34} height={bh} rx="4" fill="none" stroke="#c99a2e" strokeOpacity=".35" strokeWidth="2" strokeDasharray="6 6" />
                    </Hotspot>
                  );
                const pages = trendPages(player, t).length;
                const total = Math.max(1, new Set(t.links.map((l) => l.eventId)).size);
                const quiz = player.trendBooks?.[t.id]?.quiz;
                const ready = connectQuizOpen(player, t) && !quiz;
                return (
                  <Hotspot key={i} label={t.name} hint={`${pages} of ${total} pages · open the book`} x={bx + 17} y={base - bh - 10} onClick={() => onBook(t.id)}>
                    <TrendSpine x={bx} y={base - bh} w={34} h={bh} color={t.color} title={t.name} progress={pages / total} quiz={ready ? "ready" : quiz ? `${quiz.correct}/${quiz.total}` : undefined} />
                  </Hotspot>
                );
              })}
            </g>
          );
        })}
        <rect x="396" y="170" width="218" height="560" fill="url(#lib-glass)" pointerEvents="none" />
        <path d="M505 170v560" stroke="#c99a2e" strokeWidth="3" opacity=".5" pointerEvents="none" />
        <circle cx="497" cy="450" r="4" fill="#e0b84a" />
        <circle cx="513" cy="450" r="4" fill="#e0b84a" />
      </g>

      {/* framed antique map over the fireplace */}
      <Hotspot label="Antique map" hint="Open the world map" x={1085} y={150} onClick={onMap}>
        <rect x="960" y="140" width="250" height="180" rx="6" fill="#c99a2e" />
        <rect x="972" y="152" width="226" height="156" fill="#e9dcb5" />
        <path d="M990 200c18-12 34-8 40 4s-6 22-18 26-22 -4-22-30zM1050 186c22-8 44-2 48 10s-14 16-18 30-12 18-22 12 2-30-8-52zM1120 196c20-8 48 2 50 14s-18 10-26 12-28-10-24-26zM1150 262c10-4 24 2 22 10s-16 6-24 2z" fill="#b98f5a" />
        <circle cx="1170" cy="290" r="10" fill="none" stroke="#8a6a3b" strokeWidth="2" />
      </Hotspot>

      {/* fireplace */}
      <g>
        <rect x="940" y="400" width="290" height="360" fill="#8f8a80" />
        <rect x="920" y="388" width="330" height="26" rx="5" fill="#5f3a1e" />
        <rect x="990" y="490" width="190" height="270" rx="90" ry="90" fill="#1d1410" />
        <rect x="990" y="590" width="190" height="170" fill="#1d1410" />
        <ellipse cx="1085" cy="720" rx="150" ry="80" fill="url(#lib-glow)" />
        <path d="M1020 740h130" stroke="#5a3a22" strokeWidth="14" strokeLinecap="round" />
        <path d="M1030 728l110 -14" stroke="#6b4325" strokeWidth="12" strokeLinecap="round" />
        {[
          [1050, 0.95, 0],
          [1085, 1.25, 0.2],
          [1120, 1, 0.45],
        ].map(([x, s, d], i) => (
          <g key={i} className="wp-flame" style={{ animationDelay: `${d}s` }}>
            <path d={`M${x} 726c-${22 * s} -20 -${16 * s} -${60 * s} 0 -${100 * s}c${16 * s} ${40 * s} ${22 * s} ${80 * s} 0 ${100 * s}z`} fill="url(#lib-fire)" />
            <path d={`M${x} 726c-${10 * s} -12 -${8 * s} -${30 * s} 0 -${50 * s}c${8 * s} ${20 * s} ${10 * s} ${38 * s} 0 ${50 * s}z`} fill="#fff3b0" />
          </g>
        ))}
        {/* mantel candles and clock */}
        {[960, 1210].map((x) => (
          <g key={x}>
            <rect x={x - 6} y="350" width="12" height="38" fill="#f4ecd8" />
            <path d={`M${x} 336c-6 6-4 12 0 14c4-2 6-8 0-14z`} fill="#ffcf5a" className="wp-flame" />
          </g>
        ))}
        <Clock x={1085} y={362} r={22} face="#f4ecd8" rim="#c99a2e" />
      </g>

      {/* rug, armchair, reading table */}
      <ellipse cx="820" cy="880" rx="420" ry="90" fill="#7a2a3a" />
      <ellipse cx="820" cy="880" rx="380" ry="74" fill="none" stroke="#e0b84a" strokeWidth="5" strokeDasharray="14 10" />
      <g>
        <rect x="1250" y="700" width="200" height="150" rx="40" fill="#8b2e2e" />
        <rect x="1235" y="760" width="60" height="120" rx="26" fill="#a33a3a" />
        <rect x="1405" y="760" width="60" height="120" rx="26" fill="#a33a3a" />
        <rect x="1280" y="790" width="140" height="70" rx="16" fill="#b04646" />
        <path d="M1260 880v30M1440 880v30" stroke="#3b2616" strokeWidth="10" strokeLinecap="round" />
      </g>
      <Hotspot label="Reading table" hint={books.length ? "Open your first trend book" : "Find a trend to follow"} x={650} y={740} onClick={() => (books[0] ? onBook(books[0].id) : onFollow())}>
        <ellipse cx="650" cy="800" rx="120" ry="26" fill="#5f3a1e" />
        <rect x="642" y="800" width="16" height="110" fill="#4a2c17" />
        <ellipse cx="650" cy="912" rx="60" ry="12" fill="#3b2616" />
        <path d="M590 786q30 -16 60 0q30 -16 60 0v-14q-30 -14 -60 0q-30 -14 -60 0z" fill="#f4ecd8" stroke="#c9b48a" strokeWidth="2" />
        <path d="M650 772v14" stroke="#c9b48a" strokeWidth="2" />
        <path d="M720 790v-80M700 712h40l-6 -30h-28z" stroke="#c99a2e" strokeWidth="5" fill="#2f7a4a" />
        <ellipse cx="720" cy="740" rx="70" ry="40" fill="#fff3c4" opacity=".18" />
      </Hotspot>
    </g>
  );
}

// =========================================================================== SITUATION ROOM

export function SituationScene({ events, player, onEvent, onMap, onPanel }: { events: NewsEvent[]; player: PlayerState; onEvent: (id: string) => void; onMap: () => void; onPanel: () => void }) {
  const { world } = useWorld();
  const read = new Set(player.briefingsRead);
  const map = useMemo(() => {
    if (!world) return null;
    const proj = geoNaturalEarth1().fitExtent(
      [
        [400, 150],
        [1200, 500],
      ],
      { type: "Sphere" },
    );
    const path = geoPath(proj);
    return { land: path(world.land) ?? "", proj };
  }, [world]);
  const top = [...events].sort((a, b) => b.importance.score - a.importance.score);
  const lead = top[0];
  const rows = REGIONS.map((r) => ({ r, total: events.filter((e) => e.region === r).length, read: events.filter((e) => e.region === r && read.has(e.id)).length })).filter((x) => x.total);
  const max = Math.max(1, ...rows.map((x) => x.total));
  const ticker = top.slice(0, 8).map((e) => e.title.toUpperCase()).join("   ◆   ");
  const wrap = (s: string, n: number) => {
    const words = s.split(" ");
    const lines: string[] = [""];
    for (const w of words) {
      if ((lines[lines.length - 1] + " " + w).trim().length > n) lines.push(w);
      else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim();
    }
    return lines.slice(0, 4);
  };

  return (
    <g>
      <defs>
        <linearGradient id="sit-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101a28" />
          <stop offset="1" stopColor="#1a2738" />
        </linearGradient>
        <radialGradient id="sit-holo" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#57d3ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#57d3ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sit-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#57d3ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#57d3ff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="sit-ticker">
          <rect x="60" y="548" width="1480" height="44" />
        </clipPath>
      </defs>
      <rect width={SW} height={SH} fill="url(#sit-wall)" />
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M${i * 100} 0v640`} stroke="#22344b" strokeWidth="2" />
      ))}
      {[30, 34].map((y) => (
        <rect key={y} x="0" y={y} width={SW} height="4" fill="#57d3ff" opacity=".35" className="wp-glow" />
      ))}

      {/* main screen: live stories on a world map */}
      <Hotspot label="Global watch" hint="Open the full world map" x={800} y={120} onClick={onMap}>
        <rect x="370" y="90" width="860" height="440" rx="16" fill="#0a121c" stroke="#2b4561" strokeWidth="8" />
        <rect x="384" y="104" width="832" height="412" rx="8" fill="#0d2236" />
      </Hotspot>
      {map && <path d={map.land} fill="#16405e" stroke="#2c6d93" strokeWidth="1" pointerEvents="none" />}
      <text x="400" y="134" fontSize="20" fontWeight="800" fill="#7fe0ff" fontFamily="'Fredoka Variable', system-ui" letterSpacing="3" pointerEvents="none">
        GLOBAL WATCH · {events.length} STORIES LIVE
      </text>
      <circle cx="1196" cy="128" r="7" fill="#ff5a5a" className="wp-glow" />
      {map &&
        events.map((e, i) => {
          const p = map.proj([e.location.lng, e.location.lat]);
          if (!p) return null;
          const color = CATEGORY_META[e.category].color;
          const r = 5 + (e.importance.score / 100) * 7;
          return (
            <g key={e.id} className="cursor-pointer" onClick={() => onEvent(e.id)}>
              <title>{e.title}</title>
              <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth="2">
                <animate attributeName="r" values={`${r};${r * 2.6}`} dur="2.4s" begin={`${(i % 6) * 0.4}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="2.4s" begin={`${(i % 6) * 0.4}s`} repeatCount="indefinite" />
              </circle>
              <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={read.has(e.id) ? "#3fbf6f" : "#fff"} strokeWidth="2" />
            </g>
          );
        })}

      {/* left screen: regions */}
      <Hotspot label="Regions" hint="See where you have blind spots" x={190} y={130} onClick={onPanel}>
        <rect x="40" y="110" width="300" height="360" rx="12" fill="#0a121c" stroke="#2b4561" strokeWidth="6" />
        <text x="62" y="148" fontSize="17" fontWeight="800" fill="#7fe0ff" letterSpacing="2" fontFamily="'Fredoka Variable', system-ui">
          READ BY REGION
        </text>
        {rows.map((x, i) => (
          <g key={x.r}>
            <text x="62" y={186 + i * 48} fontSize="15" fill="#cfe8ff" fontFamily="'Nunito Variable', system-ui">
              {x.r} · {x.read}/{x.total}
            </text>
            <rect x="62" y={194 + i * 48} width={(256 * x.total) / max} height="12" rx="6" fill="#1d3550" />
            <rect x="62" y={194 + i * 48} width={(256 * x.read) / max} height="12" rx="6" fill="#5eead4" />
          </g>
        ))}
      </Hotspot>

      {/* right screen: the lead story */}
      {lead && (
        <Hotspot label="Top story" hint="Open the briefing" x={1410} y={130} onClick={() => onEvent(lead.id)}>
          <rect x="1260" y="110" width="300" height="360" rx="12" fill="#0a121c" stroke="#2b4561" strokeWidth="6" />
          <rect x="1272" y="122" width="276" height="40" rx="6" fill={CATEGORY_META[lead.category].color} />
          <text x="1410" y="149" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" letterSpacing="2" fontFamily="'Fredoka Variable', system-ui">
            TOP STORY · {lead.importance.score}
          </text>
          {wrap(lead.title, 24).map((l, i) => (
            <text key={i} x="1284" y={200 + i * 30} fontSize="21" fontWeight="700" fill="#fff" fontFamily="'Nunito Variable', system-ui">
              {l}
            </text>
          ))}
          <text x="1284" y="440" fontSize="15" fill="#7fe0ff" fontFamily="'Nunito Variable', system-ui">
            {read.has(lead.id) ? "✓ You have read this" : "▶ Click to read"}
          </text>
        </Hotspot>
      )}

      {/* ticker */}
      <rect x="40" y="540" width="1520" height="60" rx="10" fill="#0a121c" stroke="#2b4561" strokeWidth="4" />
      <rect x="40" y="540" width="140" height="60" rx="10" fill="#e5484d" />
      <text x="110" y="578" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily="'Fredoka Variable', system-ui">
        LIVE
      </text>
      <g clipPath="url(#sit-ticker)">
        <g className="wp-ticker">
          {[0, 1].map((k) => (
            <text key={k} x={200 + k * Math.max(1500, ticker.length * 11.5)} y="578" fontSize="20" fontWeight="700" fill="#ffe3a3" fontFamily="'Nunito Variable', system-ui">
              {ticker || "NO STORIES LOADED YET"}
            </text>
          ))}
        </g>
      </g>

      {/* floor and holo table */}
      <rect y="640" width={SW} height="360" fill="#141c26" />
      <path d="M0 640h1600" stroke="#57d3ff" strokeOpacity=".3" strokeWidth="3" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${800 + (i - 4) * 120} 640L${800 + (i - 4) * 420} 1000`} stroke="#22344b" strokeWidth="2" />
      ))}
      <Hotspot label="Holo-globe" hint="Spin up the world map" x={800} y={640} onClick={onMap}>
        <path d="M640 840L700 700h200l60 140z" fill="url(#sit-beam)" />
        <circle cx="800" cy="700" r="90" fill="url(#sit-holo)" />
        <g className="wp-spin" style={{ animationDuration: "20s" }}>
          <circle cx="800" cy="700" r="70" fill="none" stroke="#7fe0ff" strokeWidth="2" opacity=".8" />
          {[20, 45, 70].map((rx) => (
            <ellipse key={rx} cx="800" cy="700" rx={rx} ry="70" fill="none" stroke="#7fe0ff" strokeWidth="1.5" opacity=".6" />
          ))}
          {[-35, 0, 35].map((dy) => (
            <ellipse key={dy} cx="800" cy={700 + dy} rx={Math.sqrt(70 * 70 - dy * dy)} ry="10" fill="none" stroke="#7fe0ff" strokeWidth="1.2" opacity=".5" />
          ))}
        </g>
        <ellipse cx="800" cy="860" rx="300" ry="60" fill="#2a3a4e" />
        <ellipse cx="800" cy="850" rx="300" ry="60" fill="#33475f" />
        <ellipse cx="800" cy="850" rx="240" ry="42" fill="#0d5e78" opacity=".8" />
        <ellipse cx="800" cy="850" rx="120" ry="20" fill="#57d3ff" opacity=".35" className="wp-glow" />
      </Hotspot>
      {[
        [470, 900],
        [1130, 900],
        [620, 960],
        [980, 960],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 40} y={y - 70} width="80" height="70" rx="16" fill="#3a4a5e" />
          <rect x={x - 46} y={y - 10} width="92" height="22" rx="8" fill="#4b5d74" />
        </g>
      ))}
    </g>
  );
}

// ============================================================================ BRIEFING ROOM

export function BriefingScene({ events, onEvent, onPanel }: { events: NewsEvent[]; onEvent: (id: string) => void; onPanel: () => void }) {
  const lead = [...events].sort((a, b) => b.importance.score - a.importance.score)[0];
  const wrap = (s: string, n: number) => {
    const words = s.split(" ");
    const lines: string[] = [""];
    for (const w of words) {
      if ((lines[lines.length - 1] + " " + w).trim().length > n) lines.push(w);
      else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim();
    }
    return lines.slice(0, 3);
  };
  const kinds = ["fact", "allegation", "disputed", "opinion", "prediction"] as const;
  const kindColor: Record<(typeof kinds)[number], string> = { fact: "#3fbf6f", allegation: "#f97316", disputed: "#e5484d", opinion: "#8e4ec6", prediction: "#2d86cc" };
  return (
    <g>
      <defs>
        <linearGradient id="br-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3550" />
          <stop offset="1" stopColor="#3a4a6e" />
        </linearGradient>
        <linearGradient id="br-spot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6d8" stopOpacity=".38" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="br-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f9fc" />
          <stop offset="1" stopColor="#e3e9f2" />
        </linearGradient>
      </defs>
      <rect width={SW} height={SH} fill="url(#br-wall)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={i * 140 - 20} y="0" width="120" height="560" fill="#33405f" opacity=".5" />
      ))}
      {/* projector screen */}
      <Hotspot label="Projector screen" hint={lead ? "Open today's top story" : "No story yet"} x={800} y={70} onClick={() => lead && onEvent(lead.id)}>
        <rect x="380" y="50" width="840" height="20" rx="10" fill="#1d2430" />
        <rect x="400" y="70" width="800" height="400" fill="url(#br-screen)" />
        <rect x="400" y="70" width="800" height="400" fill="none" stroke="#1d2430" strokeWidth="4" />
        <text x="440" y="122" fontSize="22" fontWeight="800" fill="#2d86cc" letterSpacing="3" fontFamily="'Fredoka Variable', system-ui">
          TODAY&apos;S BRIEFING
        </text>
        {lead ? (
          <>
            {wrap(lead.title, 40).map((l, i) => (
              <text key={i} x="440" y={180 + i * 46} fontSize="38" fontWeight="800" fill="#0d1a2e" fontFamily="'Fredoka Variable', system-ui">
                {l}
              </text>
            ))}
            <text x="440" y="340" fontSize="20" fill="#3d4f66" fontFamily="'Nunito Variable', system-ui">
              {CATEGORY_META[lead.category].label} · importance {lead.importance.score}/100 · {lead.briefing.readingMinutes} min read
            </text>
          </>
        ) : (
          <text x="440" y="200" fontSize="34" fill="#3d4f66">
            Waiting for the news…
          </text>
        )}
        {kinds.map((k, i) => (
          <g key={k}>
            <rect x={440 + i * 150} y="384" width="136" height="40" rx="20" fill={kindColor[k]} opacity=".18" />
            <text x={508 + i * 150} y="410" textAnchor="middle" fontSize="18" fontWeight="800" fill={kindColor[k]} fontFamily="'Nunito Variable', system-ui">
              {CLAIM_KIND[k].label}
            </text>
          </g>
        ))}
      </Hotspot>

      {/* stage and flags */}
      <rect y="520" width={SW} height="90" fill="#5b3a26" />
      <rect y="520" width={SW} height="12" fill="#7a5232" />
      {[300, 1300].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 150v380`} stroke="#c99a2e" strokeWidth="6" />
          <circle cx={x} cy="146" r="9" fill="#e0b84a" />
          <path d={`M${x} 160h${i ? -110 : 110}v150q${i ? 30 : -30} -20 ${i ? 0 : 0} -10z`} fill={i ? "#2d86cc" : "#e5484d"} className="wp-sway" />
          <circle cx={x + (i ? -55 : 55)} cy="230" r="26" fill="#fff" opacity=".85" />
        </g>
      ))}

      {/* spotlights */}
      <path d="M760 0L620 620h360z" fill="url(#br-spot)" pointerEvents="none" />
      <path d="M200 0L120 620h260z" fill="url(#br-spot)" opacity=".5" pointerEvents="none" />
      <path d="M1400 0L1220 620h260z" fill="url(#br-spot)" opacity=".5" pointerEvents="none" />

      {/* label board on an easel */}
      <Hotspot label="The 5 labels" hint="Practise sorting real statements" x={1420} y={330} onClick={onPanel}>
        <path d="M1340 760l60 -440M1500 760l-60 -440M1420 330v430" stroke="#6b4325" strokeWidth="8" />
        <rect x="1300" y="300" width="240" height="220" rx="8" fill="#f7f3ea" stroke="#6b4325" strokeWidth="6" />
        {kinds.map((k, i) => (
          <g key={k}>
            <circle cx="1328" cy={334 + i * 38} r="10" fill={kindColor[k]} />
            <text x="1348" y={340 + i * 38} fontSize="19" fontWeight="800" fill="#0d1a2e" fontFamily="'Nunito Variable', system-ui">
              {CLAIM_KIND[k].label}
            </text>
          </g>
        ))}
      </Hotspot>

      {/* podium */}
      <Hotspot label="Podium" hint="Take the stage: fact or opinion?" x={800} y={470} onClick={onPanel}>
        <path d="M710 500h180l-20 240H730z" fill="#6b4325" />
        <rect x="696" y="486" width="208" height="26" rx="6" fill="#7a5232" />
        <circle cx="800" cy="590" r="44" fill="#2b3a55" stroke="#e0b84a" strokeWidth="5" />
        <circle cx="800" cy="590" r="24" fill="none" stroke="#7fe0ff" strokeWidth="3" />
        <path d="M776 590h48M800 566c-10 14-10 34 0 48M800 566c10 14 10 34 0 48" stroke="#7fe0ff" strokeWidth="2" fill="none" />
        <path d="M790 486l-14 -40M810 486l14 -40" stroke="#1d2430" strokeWidth="3" />
        <circle cx="774" cy="442" r="6" fill="#1d2430" />
        <circle cx="826" cy="442" r="6" fill="#1d2430" />
      </Hotspot>

      {/* audience seats */}
      <rect y="610" width={SW} height="390" fill="#2b2230" />
      {[0, 1, 2].map((row) => {
        const y = 690 + row * 100;
        const s = 1 + row * 0.18;
        const n = 9 - row;
        return Array.from({ length: n }).map((_, i) => {
          const x = 800 + (i - (n - 1) / 2) * 170 * s;
          return (
            <g key={`${row}-${i}`}>
              <rect x={x - 60 * s} y={y - 40 * s} width={120 * s} height={70 * s} rx={22 * s} fill="#a33a3a" />
              <rect x={x - 66 * s} y={y + 16 * s} width={132 * s} height={30 * s} rx={12 * s} fill="#8b2e2e" />
            </g>
          );
        });
      })}
    </g>
  );
}

// ================================================================================== ROOFTOP

export function skyFor(hour: number) {
  if (hour >= 7 && hour < 17) return { phase: "day" as const, top: "#5fa8e8", bottom: "#cfe9ff", city: "#7d93ad", stars: 0 };
  if (hour >= 17 && hour < 20) return { phase: "dusk" as const, top: "#3b4f8f", bottom: "#f2a96b", city: "#3a3f63", stars: 0.4 };
  if (hour >= 5 && hour < 7) return { phase: "dawn" as const, top: "#6a7fc0", bottom: "#ffcf9a", city: "#4a4f72", stars: 0.2 };
  return { phase: "night" as const, top: "#0b1430", bottom: "#253a6b", city: "#141c33", stars: 1 };
}

export function RooftopScene({ onTelescope, onMap }: { onTelescope: () => void; onMap: () => void }) {
  const now = useMinute();
  const sky = skyFor(now.getHours());
  const night = sky.phase === "night" || sky.phase === "dusk";
  const r = rng(5);
  const buildings = Array.from({ length: 26 }).map((_, i) => ({ x: i * 64 - 10 + r() * 20, w: 50 + r() * 40, h: 140 + r() * 260, top: Math.floor(r() * 5) }));
  return (
    <g>
      <defs>
        <linearGradient id="roof-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
        <radialGradient id="roof-moon" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fffbe6" stopOpacity=".9" />
          <stop offset="1" stopColor="#fffbe6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="roof-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a95a3" />
          <stop offset="1" stopColor="#a9b4bf" />
        </linearGradient>
      </defs>
      <rect width={SW} height={SH} fill="url(#roof-sky)" />
      {sky.stars > 0 &&
        Array.from({ length: 70 }).map((_, i) => {
          const rr = rng(i + 40);
          return <circle key={i} cx={rr() * SW} cy={rr() * 420} r={rr() < 0.15 ? 2.6 : 1.4} fill="#fff" opacity={sky.stars} className={i % 3 ? "" : "wp-twinkle"} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />;
        })}
      {night ? (
        <g>
          <circle cx="1300" cy="150" r="110" fill="url(#roof-moon)" />
          <circle cx="1300" cy="150" r="46" fill="#fff8df" />
          <circle cx="1285" cy="140" r="8" fill="#ece3c0" />
          <circle cx="1314" cy="166" r="6" fill="#ece3c0" />
        </g>
      ) : (
        <g>
          <circle cx="1250" cy="170" r="120" fill="#fff6c9" opacity=".35" />
          <circle cx="1250" cy="170" r="58" fill="#fff3b0" />
        </g>
      )}
      {/* clouds */}
      {[0, 1, 2].map((i) => (
        <g key={i} className="wp-drift" style={{ animationDuration: `${80 + i * 35}s`, animationDelay: `${-i * 30}s` }}>
          <g transform={`translate(0 ${90 + i * 90})`} opacity={night ? 0.25 : 0.85}>
            <ellipse cx="120" cy="40" rx="90" ry="26" fill="#fff" />
            <ellipse cx="190" cy="30" rx="70" ry="30" fill="#fff" />
            <ellipse cx="60" cy="34" rx="50" ry="20" fill="#fff" />
          </g>
        </g>
      ))}
      {/* a plane crossing, lights blinking */}
      <g>
        <g>
          <animateMotion dur="38s" repeatCount="indefinite" path="M-100 260 L1700 140" />
          <path d="M0 0l40 -4l8 -10h6l-4 12l18 -2l6 -8h5l-3 10l-4 4l-40 4z" fill={night ? "#1d2430" : "#f2f4f7"} />
          <circle cx="2" cy="0" r="3" fill="#ff5a5a">
            <animate attributeName="opacity" values="1;0;1" dur="1.2s" repeatCount="indefinite" />
          </circle>
        </g>
      </g>
      {/* skyline */}
      {buildings.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={700 - b.h} width={b.w} height={b.h} fill={shadeHex(sky.city, (i % 3) * 0.03)} />
          {b.top === 0 && <path d={`M${b.x + b.w / 2} ${700 - b.h - 60}v60`} stroke={sky.city} strokeWidth="4" />}
          {b.top === 0 && night && (
            <circle cx={b.x + b.w / 2} cy={700 - b.h - 60} r="4" fill="#ff5a5a">
              <animate attributeName="opacity" values="1;0.2;1" dur="2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            </circle>
          )}
          {b.top === 1 && <path d={`M${b.x} ${700 - b.h}q${b.w / 2} -${b.w * 0.7} ${b.w} 0z`} fill={sky.city} />}
          {Array.from({ length: Math.floor(b.h / 34) }).map((_, k) =>
            [0, 1, 2].map((c) => {
              const lit = night ? (i * 7 + k * 3 + c) % 5 > 1 : false;
              return <rect key={`${k}-${c}`} x={b.x + 8 + c * ((b.w - 20) / 3)} y={700 - b.h + 14 + k * 34} width={(b.w - 30) / 3} height="14" fill={lit ? "#ffd76a" : shadeHex(sky.city, 0.08)} opacity={lit ? 0.85 : 0.5} />;
            }),
          )}
        </g>
      ))}

      {/* roof deck */}
      <rect y="700" width={SW} height="300" fill="url(#roof-floor)" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M0 ${720 + i * 42}h1600`} stroke="#7d8894" strokeWidth="2" opacity=".5" />
      ))}
      {/* railing */}
      <path d="M0 640h1600" stroke="#e9eef2" strokeWidth="8" />
      {Array.from({ length: 33 }).map((_, i) => (
        <path key={i} d={`M${i * 50} 640v62`} stroke="#e9eef2" strokeWidth="5" />
      ))}
      {/* string lights */}
      <path d="M0 470q400 90 800 0t800 0" stroke="#3b3f48" strokeWidth="3" fill="none" />
      {Array.from({ length: 24 }).map((_, i) => {
        const t = i / 23;
        const x = t * 1600;
        const y = 470 + Math.sin(t * Math.PI * 2) * -38 + 40 * Math.abs(Math.sin(t * Math.PI * 2));
        return <circle key={i} cx={x} cy={y + 12} r="8" fill={["#ffd76a", "#ff9a8a", "#9ad7ff", "#b7f0a6"][i % 4]} opacity={night ? 1 : 0.55} className={night ? "wp-glow" : ""} style={{ animationDelay: `${(i % 5) * 0.3}s` }} />;
      })}

      {/* helipad */}
      <ellipse cx="800" cy="880" rx="260" ry="80" fill="#5b6b7d" />
      <ellipse cx="800" cy="880" rx="226" ry="66" fill="none" stroke="#f2b134" strokeWidth="8" />
      <text x="800" y="910" textAnchor="middle" fontSize="90" fontWeight="900" fill="#e9eef2" fontFamily="system-ui" transform="translate(0 -280) scale(1 1.3)" opacity=".9">
        H
      </text>

      {/* flag pole with a waving flag */}
      <path d="M1460 300v420" stroke="#5b6b7d" strokeWidth="8" />
      <circle cx="1460" cy="296" r="8" fill="#e0b84a" />
      <path d="M1464 310q40 -14 80 0t80 0v80q-40 -14 -80 0t-80 0z" fill="#2d86cc" className="wp-sway" />
      <circle cx="1540" cy="350" r="20" fill="none" stroke="#fff" strokeWidth="5" className="wp-sway" />

      {/* satellite dish */}
      <Hotspot label="Satellite dish" hint="Tune in to the world map" x={240} y={520} onClick={onMap}>
        <path d="M240 700v-120" stroke="#7d8894" strokeWidth="10" />
        <rect x="200" y="690" width="80" height="20" rx="6" fill="#5b6b7d" />
        <ellipse cx="240" cy="560" rx="80" ry="50" fill="#f2f4f7" stroke="#7d8894" strokeWidth="4" transform="rotate(-25 240 560)" />
        <path d="M240 560l50 -40" stroke="#7d8894" strokeWidth="4" />
        <circle cx="292" cy="518" r="8" fill="#e5484d" className="wp-glow" />
      </Hotspot>

      {/* telescope */}
      <Hotspot label="Telescope" hint="Play capital spotter" x={1110} y={470} onClick={onTelescope}>
        <path d="M1110 610l-50 120M1110 610l50 120M1110 610v120" stroke="#3b3f48" strokeWidth="8" strokeLinecap="round" />
        <g transform="rotate(-28 1110 600)">
          <rect x="1030" y="580" width="200" height="44" rx="20" fill="#2d86cc" />
          <rect x="1210" y="574" width="40" height="56" rx="10" fill="#1c3f6e" />
          <rect x="1010" y="588" width="30" height="28" rx="8" fill="#1c3f6e" />
          <rect x="1100" y="580" width="16" height="44" fill="#e0b84a" />
        </g>
      </Hotspot>

      {/* bench and planters */}
      <rect x="380" y="760" width="200" height="18" rx="6" fill="#8a5a33" />
      <rect x="380" y="732" width="200" height="18" rx="6" fill="#8a5a33" />
      <path d="M396 778v40M564 778v40" stroke="#3b3f48" strokeWidth="8" />
      {[640, 1300].map((x) => (
        <g key={x}>
          <rect x={x} y="700" width="90" height="70" rx="8" fill="#6b4325" />
          <ellipse cx={x + 45} cy="690" rx="56" ry="38" fill="#3f9b5a" />
          <ellipse cx={x + 30} cy="676" rx="30" ry="22" fill="#4fb06a" />
        </g>
      ))}
    </g>
  );
}

export { SH, SW };
