"use client";
import { motion } from "framer-motion";
import type { Ripple, StoryChoice, StoryMeter } from "@/lib/story/types";

/** Crisis meters, with the change from the last decision shown as a chip. */
export function Meters({ meters, values, before }: { meters: StoryMeter[]; values: Record<string, number>; before?: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
      {meters.map((m) => {
        const v = values[m.id] ?? m.start;
        const d = before ? v - (before[m.id] ?? m.start) : 0;
        const good = m.higherIsWorse ? d < 0 : d > 0;
        const level = m.higherIsWorse ? 1 - v / 100 : v / 100;
        const color = level >= 0.6 ? "#4ade80" : level >= 0.4 ? "#f7c552" : "#ff6b6b";
        return (
          <div key={m.id} className="rounded-2xl bg-white/[0.06] p-2.5 ring-1 ring-white/10" title={m.hint}>
            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-white/70">
              <span className="truncate">
                {m.icon} {m.label}
              </span>
              {d !== 0 && (
                <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.4 }} className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${good ? "bg-[#4ade80]/20 text-[#8ff0b0]" : "bg-[#ff6b6b]/20 text-[#ffb0b0]"}`}>
                  {d > 0 ? "▲" : "▼"} {Math.abs(d)}
                </motion.span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: `${before ? (before[m.id] ?? m.start) : v}%` }} animate={{ width: `${Math.max(2, v)}%` }} transition={{ duration: 1, delay: 0.3, ease: "easeOut" }} />
              </div>
              <span className="w-7 text-right font-display text-sm font-bold">{v}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A Democracy-style cause-and-effect web; the nodes the player's path touched glow. */
export function RippleWeb({ ripple, lit }: { ripple: Ripple; lit: string[] }) {
  const VW = 560;
  const VH = 270;
  const pos = new Map(ripple.nodes.map((n) => [n.id, { x: 20 + (n.x / 100) * (VW - 40), y: 18 + (n.y / 100) * (VH - 36) }]));
  const on = new Set(lit);
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full" role="img" aria-label="Cause and effect web">
      <defs>
        <marker id="rw-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="rgba(255,255,255,.45)" />
        </marker>
        <marker id="rw-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#ffd76a" />
        </marker>
      </defs>
      {ripple.edges.map(([a, b], i) => {
        const p = pos.get(a);
        const q = pos.get(b);
        if (!p || !q) return null;
        const hot = on.has(a) && on.has(b);
        // stop the line short of the target box
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const len = Math.hypot(dx, dy) || 1;
        const pad = 40;
        const x2 = q.x - (dx / len) * Math.min(pad, len / 2);
        const y2 = q.y - (dy / len) * Math.min(pad * 0.5, len / 2);
        return (
          <motion.line key={i} x1={p.x} y1={p.y} x2={x2} y2={y2} stroke={hot ? "#ffd76a" : "rgba(255,255,255,.28)"} strokeWidth={hot ? 2.2 : 1.2} markerEnd={`url(#${hot ? "rw-arrow-on" : "rw-arrow"})`} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.1 * i }} />
        );
      })}
      {ripple.nodes.map((n, i) => {
        const p = pos.get(n.id)!;
        const hot = on.has(n.id);
        const w = Math.max(62, n.label.length * 6.1 + 16);
        return (
          <motion.g key={n.id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.06 * i, type: "spring", stiffness: 300, damping: 20 }} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
            {hot && <rect x={p.x - w / 2 - 3} y={p.y - 14} width={w + 6} height={28} rx={14} fill="#ffd76a" opacity={0.25} className="wp-glow" />}
            <rect x={p.x - w / 2} y={p.y - 11} width={w} height={22} rx={11} fill={hot ? "#ffd76a" : "#1b2c47"} stroke={hot ? "#fff3c4" : "rgba(255,255,255,.25)"} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={hot ? "#1a1200" : "#e6edf5"}>
              {n.label}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

/** The Security Council as 15 seats: green yes, red no, grey abstain. */
export function Chamber({ vote }: { vote: NonNullable<StoryChoice["vote"]> }) {
  const seats: ("yes" | "no" | "abstain")[] = [...Array(vote.yes).fill("yes"), ...Array(vote.abstain).fill("abstain"), ...Array(vote.no).fill("no")];
  const color = { yes: "#4ade80", no: "#ff6b6b", abstain: "#9aa8b6" };
  return (
    <div className="rounded-2xl bg-white/[0.05] p-3 ring-1 ring-white/10">
      <svg viewBox="0 0 300 150" className="mx-auto w-full max-w-sm" role="img" aria-label={`${vote.yes} yes, ${vote.no} no, ${vote.abstain} abstentions`}>
        <path d="M30 140 A120 120 0 0 1 270 140" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={34} />
        {seats.map((s, i) => {
          const a = Math.PI - (i / 14) * Math.PI;
          const x = 150 + Math.cos(a) * 120;
          const y = 140 - Math.sin(a) * 120;
          return <motion.circle key={i} cx={x} cy={y} r={10} fill={color[s]} stroke="#0b1424" strokeWidth={2} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.25 + i * 0.07, type: "spring", stiffness: 400, damping: 16 }} />;
        })}
        <text x={150} y={118} textAnchor="middle" fontSize={26} fontWeight={800} fill={vote.adopted ? "#8ff0b0" : "#ffb0b0"}>
          {vote.adopted ? "ADOPTED" : "NOT ADOPTED"}
        </text>
        <text x={150} y={140} textAnchor="middle" fontSize={12} fill="rgba(255,255,255,.75)">
          {vote.yes} yes · {vote.no} no · {vote.abstain} abstain{vote.veto ? " · veto cast" : ""}
        </text>
      </svg>
    </div>
  );
}

/** News ticker that quotes the player's decisions back to them. */
export function Ticker({ lines }: { lines: string[] }) {
  if (!lines.length) return null;
  const items = [...lines, ...lines];
  return (
    <div className="relative flex h-9 items-center overflow-hidden rounded-xl bg-[#e5484d] text-white shadow-lg">
      <span className="z-10 flex h-full shrink-0 items-center bg-[#9e1c22] px-3 font-display text-xs font-bold uppercase tracking-widest">Breaking</span>
      <div className="relative flex-1 overflow-hidden">
        <div className="wp-ticker flex w-max gap-10 whitespace-nowrap pl-4 text-sm font-semibold" style={{ animationDuration: `${Math.max(18, lines.length * 12)}s` }}>
          {items.map((l, i) => (
            <span key={i}>◆ {l}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
