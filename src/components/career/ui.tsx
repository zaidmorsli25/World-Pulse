"use client";
import { motion } from "framer-motion";
import { DESKS_BY_ID, masteryOf, TIER_STYLE, type DeskId } from "@/lib/game/desks";

/** Desk emblem art: original line icons, one per desk. */
export function DeskGlyph({ desk, size = 28, color = "currentColor" }: { desk: string; size?: number; color?: string }) {
  const p = { width: size, height: size, viewBox: "0 0 32 32", fill: "none", stroke: color, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (desk) {
    case "security":
      return (
        <svg {...p}>
          <path d="M16 3l10 4v8c0 7-4.5 11.5-10 14-5.5-2.5-10-7-10-14V7z" />
          <path d="M11 16l4 4 7-8" />
        </svg>
      );
    case "diplomacy":
      return (
        <svg {...p}>
          <path d="M8 22c-3-3-4-8-1-12M24 22c3-3 4-8 1-12" />
          <path d="M6 13c2 0 3-1 3-3M5 18c2 0 3.5-1 4-3M26 13c-2 0-3-1-3-3M27 18c-2 0-3.5-1-4-3" />
          <circle cx="16" cy="15" r="5" />
          <path d="M11 15h10M16 10c-2 3-2 7 0 10M16 10c2 3 2 7 0 10" />
          <path d="M12 26h8" />
        </svg>
      );
    case "economy":
      return (
        <svg {...p}>
          <path d="M4 27h24" />
          <rect x="6" y="17" width="4" height="10" rx="1" />
          <rect x="14" y="12" width="4" height="15" rx="1" />
          <rect x="22" y="7" width="4" height="20" rx="1" />
          <path d="M5 12l7-5 5 3 9-6" />
        </svg>
      );
    case "energy":
      return (
        <svg {...p}>
          <path d="M16 3c5 7 8 11 8 16a8 8 0 01-16 0c0-5 3-9 8-16z" />
          <path d="M16 15c2 3 3 4.5 3 6a3 3 0 01-6 0c0-1.5 1-3 3-6z" />
        </svg>
      );
    case "tech":
      return (
        <svg {...p}>
          <rect x="9" y="9" width="14" height="14" rx="2" />
          <rect x="13" y="13" width="6" height="6" rx="1" />
          <path d="M13 4v5M19 4v5M13 23v5M19 23v5M4 13h5M4 19h5M23 13h5M23 19h5" />
        </svg>
      );
    case "power":
      return (
        <svg {...p}>
          <path d="M6 14h20v13H6z" />
          <path d="M11 14V8l5-3 5 3v6" />
          <path d="M13 19h6" />
          <path d="M16 5V2" />
        </svg>
      );
    case "humanitarian":
      return (
        <svg {...p}>
          <path d="M16 27s-11-6.5-11-14a6 6 0 0111-3.3A6 6 0 0127 13c0 7.5-11 14-11 14z" />
          <path d="M16 12v8M12 16h8" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <circle cx="16" cy="16" r="12" />
          <path d="M20.5 11.5l-3 6-6 3 3-6z" />
          <path d="M16 4v2M16 26v2M4 16h2M26 16h2" />
        </svg>
      );
  }
}

/** A mastery medallion: tier-coloured coin with the desk emblem, level and a progress ring. */
export function MasteryMedal({ desk, xp, size = 76, showLevel = true }: { desk: string; xp: number; size?: number; showLevel?: boolean }) {
  const d = DESKS_BY_ID.get(desk as DeskId)!;
  const m = masteryOf(xp);
  const t = TIER_STYLE[m.tier];
  const r = 46;
  const c = 2 * Math.PI * r;
  const id = `mm-${desk}-${size}`;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <defs>
          <radialGradient id={`${id}-g`} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor={t.from} />
            <stop offset="1" stopColor={t.to} />
          </radialGradient>
          <linearGradient id={`${id}-d`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={d.glow} />
            <stop offset="1" stopColor={d.color} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="5" />
        <motion.circle cx="50" cy="50" r={r} fill="none" stroke={`url(#${id}-d)`} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - m.progress) }} transition={{ duration: 1.1, ease: "easeOut" }} transform="rotate(-90 50 50)" />
        <circle cx="50" cy="50" r="37" fill={`url(#${id}-g)`} />
        <circle cx="50" cy="50" r="37" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="1" strokeDasharray="2 3" />
        <ellipse cx="42" cy="32" rx="18" ry="8" fill="#fff" opacity=".28" />
      </svg>
      <div className="absolute inset-0 grid place-items-center" style={{ color: t.text }}>
        <DeskGlyph desk={desk} size={size * 0.34} />
      </div>
      {showLevel && (
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 font-display text-[11px] font-bold shadow-md ring-1 ring-black/20" style={{ background: d.color, color: "#fff" }}>
          {m.level}
        </span>
      )}
    </div>
  );
}

export function GlassCard({ children, className = "", glow }: { children: React.ReactNode; className?: string; glow?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-b from-white/[0.08] to-white/[0.03] ring-1 ring-white/10 backdrop-blur-sm ${className}`}
      style={glow ? { boxShadow: `0 0 0 1px ${glow}22, 0 18px 50px -20px ${glow}88` } : undefined}
    >
      {children}
    </div>
  );
}

export function DarkTabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; badge?: number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="scroll-thin -mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`relative shrink-0 rounded-2xl px-4 py-2 font-display text-sm font-semibold transition ${value === t.id ? "bg-gold-400 text-navy-900 shadow-pop" : "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"}`}
        >
          {t.label}
          {!!t.badge && <span className="ml-1.5 rounded-full bg-[#e5484d] px-1.5 py-0.5 text-[10px] font-bold text-white">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export function Bar({ value, color = "#f7c552", className = "" }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-white/10 ${className}`}>
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={false} animate={{ width: `${Math.max(2, Math.min(100, value * 100))}%` }} transition={{ type: "spring", stiffness: 90, damping: 18 }} />
    </div>
  );
}

export const GRADE_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  S: { bg: "linear-gradient(135deg,#ffe08a,#f2b134 50%,#ff8a3d)", text: "#3b1d00", label: "Outstanding" },
  A: { bg: "linear-gradient(135deg,#8cf0b0,#12a594)", text: "#03271f", label: "Excellent" },
  B: { bg: "linear-gradient(135deg,#86c3ff,#3e8ed0)", text: "#06213a", label: "Solid" },
  C: { bg: "linear-gradient(135deg,#d7c7ff,#7c5cd6)", text: "#1b0f3d", label: "Developing" },
  D: { bg: "linear-gradient(135deg,#ffb4b4,#e5484d)", text: "#3d0606", label: "Needs work" },
};

export function GradeSeal({ letter, score, size = 92 }: { letter: string; score: number; size?: number }) {
  const g = GRADE_STYLE[letter] ?? GRADE_STYLE.D;
  return (
    <motion.div initial={{ scale: 0.3, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="relative grid shrink-0 place-items-center rounded-full shadow-[0_10px_30px_-8px_rgba(0,0,0,.6)] ring-4 ring-white/30" style={{ width: size, height: size, background: g.bg, color: g.text }}>
      <span className="font-display font-bold leading-none" style={{ fontSize: size * 0.48 }}>
        {letter}
      </span>
      <span className="absolute bottom-[14%] font-display text-[11px] font-bold opacity-80">{score}/100</span>
    </motion.div>
  );
}

/** Dark immersive section frame used by the Academy. */
export function DarkSection({ children, title, subtitle, actions }: { children: React.ReactNode; title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="pointer-events-auto relative mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-3xl text-white shadow-game ring-1 ring-white/10"
      style={{ background: "radial-gradient(1200px 500px at 10% -10%, #24406f 0%, transparent 60%), radial-gradient(900px 500px at 110% 10%, #3b1f5c55 0%, transparent 60%), linear-gradient(180deg,#0e1b31,#08111f)" }}
      aria-label={title}
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
      <header className="relative flex flex-wrap items-end justify-between gap-3 px-4 pb-3 pt-5 sm:px-7">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-white/70">{subtitle}</p>}
        </div>
        {actions}
      </header>
      <div className="scroll-thin relative flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 sm:px-7" style={{ scrollbarColor: "rgba(255,255,255,.2) transparent" }}>
        {children}
      </div>
    </motion.section>
  );
}
