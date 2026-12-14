"use client";
// The stage every HQ room is shown on: a 1600×1000 illustrated scene with clickable hotspots,
// your avatar (and pet) in the room, floor-to-floor travel, and a full-screen mode where the
// room's activity slides in as a side panel.
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CATALOG_BY_ID } from "@/lib/game/catalog";
import { sound } from "@/lib/client/sound";
import type { PlayerState } from "@/lib/types";
import { AvatarStanding } from "../ui/Avatar";
import { NavIcon } from "../ui/icons";
import { ItemArt } from "./ItemArt";

export const SW = 1600;
export const SH = 1000;

interface Tip {
  label: string;
  hint?: string;
  x: number;
  y: number;
}
const TipCtx = createContext<{ setTip: (t: Tip | null) => void; hints: boolean }>({ setTip: () => {}, hints: false });

/**
 * A clickable part of the scene. Hovering glows and shows a label; (x, y) is where the label and
 * the "something to do here" pulse sit, in scene coordinates.
 */
export function Hotspot({ label, hint, x, y, onClick, children }: { label: string; hint?: string; x: number; y: number; onClick: () => void; children: React.ReactNode }) {
  const { setTip, hints } = useContext(TipCtx);
  return (
    <g
      className="hq-hot"
      role="button"
      tabIndex={0}
      aria-label={hint ? `${label}: ${hint}` : label}
      onClick={() => {
        setTip(null);
        onClick();
      }}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
      onPointerEnter={() => setTip({ label, hint, x, y })}
      onPointerLeave={() => setTip(null)}
      onFocus={() => setTip({ label, hint, x, y })}
      onBlur={() => setTip(null)}
    >
      {children}
      {hints && (
        <g pointerEvents="none">
          <circle cx={x} cy={y} r="14" fill="#ffd76a" opacity=".9" />
          <circle cx={x} cy={y} r="14" fill="none" stroke="#ffd76a" strokeWidth="4">
            <animate attributeName="r" values="14;34" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <text x={x} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="900" fill="#0d1a2e" fontFamily="system-ui">
            +
          </text>
        </g>
      )}
    </g>
  );
}

function TipBubble({ tip }: { tip: Tip }) {
  const w = Math.max(tip.label.length * 15, (tip.hint?.length ?? 0) * 10.5) + 44;
  const h = tip.hint ? 78 : 50;
  const x = Math.min(SW - w - 10, Math.max(10, tip.x - w / 2));
  const y = Math.max(10, tip.y - h - 26);
  return (
    <g pointerEvents="none">
      <rect x={x} y={y} width={w} height={h} rx="18" fill="#0d1a2e" opacity=".92" />
      <path d={`M${tip.x - 12} ${y + h}l12 14 12-14z`} fill="#0d1a2e" opacity=".92" />
      <text x={x + w / 2} y={y + 33} textAnchor="middle" fontSize="25" fontWeight="800" fill="#ffe3a3" fontFamily="'Fredoka Variable', system-ui">
        {tip.label}
      </text>
      {tip.hint && (
        <text x={x + w / 2} y={y + 62} textAnchor="middle" fontSize="18" fill="#fff" opacity=".85" fontFamily="'Nunito Variable', system-ui">
          {tip.hint}
        </text>
      )}
    </g>
  );
}

/** Your avatar standing in the room, with your pet (if you have one) beside you. */
export function Actor({ player, left, bottom, width, flip }: { player: PlayerState; left: number; bottom: number; width: number; flip?: boolean }) {
  const pet = player.equipped.pet ? CATALOG_BY_ID.get(player.equipped.pet) : undefined;
  return (
    <>
      <motion.div className="pointer-events-none absolute" style={{ left: `${left}%`, bottom: `${bottom}%`, width: `${width}%` }} animate={{ y: [0, -4, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
        <AvatarStanding avatar={player.avatar} equipped={player.equipped} className="h-auto w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-900/85 px-3 py-0.5 text-[clamp(9px,1vw,12px)] font-semibold text-white">{player.username}</span>
      </motion.div>
      {pet && (
        <div className="pointer-events-none absolute" style={{ left: `${flip ? left - width * 0.42 : left + width * 0.86}%`, bottom: `${bottom - 1}%`, width: `${width * 0.5}%`, transform: flip ? "scaleX(-1)" : undefined }} title={pet.name}>
          <svg viewBox="0 0 100 100" className="h-auto w-full">
            <ItemArt item={pet} />
          </svg>
        </div>
      )}
    </>
  );
}

export interface Floor {
  id: string;
  name: string;
  locked: boolean;
}

/**
 * The room stage. `scene` is the SVG content (drawn in a 1600×1000 box), `overlay` holds HTML
 * placed over it (the avatar), and `panel` is the room's activity shown below, or in a side
 * drawer in full-screen mode.
 */
export function RoomStage({
  room,
  name,
  floors,
  onGo,
  scene,
  overlay,
  panel,
  panelLabel,
  sky,
  openPanel,
  stage3d,
}: {
  room: string;
  name: string;
  floors: Floor[];
  onGo: (id: string) => void;
  scene: React.ReactNode;
  overlay?: React.ReactNode;
  panel: React.ReactNode;
  panelLabel: string;
  /** background behind the scene when the screen is wider than 16:10 */
  sky?: string;
  /** a scene hotspot asked for the activity panel (e.g. clicking the telescope) */
  openPanel?: number;
  /** a real-time 3D version of the room; replaces `scene` and `overlay` when given */
  stage3d?: (hints: boolean) => React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const [hints, setHints] = useState(false);

  // pulse the hotspots for a few seconds the first time each room is opened on this device
  useEffect(() => {
    let seen = true;
    try {
      seen = !!localStorage.getItem(`wp-hq-seen-${room}`);
      localStorage.setItem(`wp-hq-seen-${room}`, "1");
    } catch {
      /* storage unavailable */
    }
    if (seen) return;
    setHints(true);
    const t = setTimeout(() => setHints(false), 6000);
    return () => clearTimeout(t);
  }, [room]);

  useEffect(() => {
    sound.setRoom(room);
    return () => sound.setRoom(null);
  }, [room]);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) setFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  useEffect(() => {
    if (!openPanel) return;
    if (full) setDrawer(true);
    else panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openPanel, full]);

  const toggleFull = useCallback(async () => {
    sound.play("whoosh");
    if (!full) {
      setFull(true);
      setDrawer(false);
      try {
        // the whole page goes full screen (not just the stage) so briefings and books can open on top
        await document.documentElement.requestFullscreen?.();
      } catch {
        /* the CSS full-window fallback is already showing */
      }
    } else {
      setFull(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    }
  }, [full]);

  const idx = floors.findIndex((f) => f.id === room);
  const step = (d: number) => {
    for (let i = idx + d; i >= 0 && i < floors.length; i += d)
      if (!floors[i].locked) {
        sound.play("whoosh");
        onGo(floors[i].id);
        return;
      }
  };
  const up = floors.slice(idx + 1).some((f) => !f.locked);
  const down = floors.slice(0, idx).some((f) => !f.locked);

  // Full screen renders into <body>, clear of the section panel (whose animation transform would
  // otherwise trap a fixed element), under the modals so briefings and books open on top.
  const stage = (
      <div ref={box} className={full ? "fixed inset-0 z-[35] flex items-center justify-center bg-navy-950" : "relative"} style={full ? { background: sky ?? "#0b1526" } : undefined}>
        <div className={`relative w-full overflow-hidden ${full ? "max-h-full" : "rounded-3xl shadow-game ring-4 ring-white/70"}`} style={full ? { aspectRatio: "16 / 10", maxWidth: "calc(100dvh * 1.6)" } : { aspectRatio: "16 / 10" }}>
          {stage3d ? (
            <div className="absolute inset-0" role="group" aria-label={`${name}: click the glowing things to interact, drag to look around`}>
              {stage3d(hints)}
            </div>
          ) : (
            <>
              <TipCtx.Provider value={{ setTip, hints }}>
                <svg viewBox={`0 0 ${SW} ${SH}`} className="absolute inset-0 h-full w-full select-none" role="group" aria-label={`${name}: click the highlighted things to interact`}>
                  {scene}
                  {tip && <TipBubble tip={tip} />}
                </svg>
              </TipCtx.Provider>
              {overlay}
            </>
          )}

          {/* controls */}
          <div className="absolute left-2 top-2 flex items-center gap-1.5 sm:left-3 sm:top-3">
            <span className="rounded-full bg-navy-900/80 px-3 py-1 font-display text-xs font-bold text-white backdrop-blur sm:text-sm">
              Floor {idx + 1} · {name}
            </span>
            <button className="grid h-8 w-8 place-items-center rounded-full bg-navy-900/80 text-white backdrop-blur transition enabled:hover:bg-navy-800 disabled:opacity-40" onClick={() => step(-1)} disabled={!down} aria-label="Go down a floor" title="Down a floor">
              ▼
            </button>
            <button className="grid h-8 w-8 place-items-center rounded-full bg-navy-900/80 text-white backdrop-blur transition enabled:hover:bg-navy-800 disabled:opacity-40" onClick={() => step(1)} disabled={!up} aria-label="Go up a floor" title="Up a floor">
              ▲
            </button>
          </div>
          <div className="absolute right-2 top-2 flex items-center gap-1.5 sm:right-3 sm:top-3">
            <button className={`rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur transition sm:text-sm ${hints ? "bg-gold-400 text-navy-900" : "bg-navy-900/80 text-white hover:bg-navy-800"}`} onClick={() => setHints((h) => !h)} aria-pressed={hints} title="Show what you can click">
              <NavIcon.star size={14} className="inline-block align-[-2px]" /> <span className="hidden sm:inline">Explore</span>
            </button>
            {full && (
              <button className="rounded-full bg-gold-400 px-3 py-1.5 text-xs font-bold text-navy-900 shadow sm:text-sm" onClick={() => setDrawer((d) => !d)} aria-expanded={drawer}>
                {drawer ? "Hide" : panelLabel}
              </button>
            )}
            <button className="grid h-8 w-8 place-items-center rounded-full bg-navy-900/80 text-white backdrop-blur transition hover:bg-navy-800 sm:h-9 sm:w-9" onClick={toggleFull} aria-label={full ? "Exit full screen" : "Full screen"} title={full ? "Exit full screen" : "Full screen"}>
              {full ? <NavIcon.close size={16} /> : <FullIcon />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {full && drawer && (
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="scroll-thin absolute inset-y-0 right-0 z-10 w-full overflow-y-auto bg-parchment-50 p-4 shadow-2xl sm:w-[min(36rem,90vw)] sm:p-5" aria-label={panelLabel}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-navy-900">{panelLabel}</h3>
                <button className="btn btn-ghost !px-3 !py-1.5 text-sm" onClick={() => setDrawer(false)}>
                  Back to the room
                </button>
              </div>
              {panel}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
  );
  return (
    <div className="grid gap-5">
      {full && typeof document !== "undefined" ? createPortal(stage, document.body) : stage}
      {!full && <div ref={panelRef}>{panel}</div>}
    </div>
  );
}

function FullIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" />
    </svg>
  );
}
