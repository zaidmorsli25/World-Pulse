"use client";
// Shared pieces of the focused, full-screen flows (news lessons, today's mission, the daily
// challenge): one shell with a progress bar on top and one action bar at the bottom, so every
// short activity in the game looks and behaves the same way.
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { sound } from "@/lib/client/sound";
import type { Confidence } from "@/lib/types";
import { useFocusTrap, useLayer } from "../ui/Modal";
import { NavIcon } from "../ui/icons";

/** True when the player (or their device) asked for less motion. */
export const reducedMotion = () => typeof document !== "undefined" && (document.documentElement.classList.contains("reduce-motion") || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/**
 * Full-screen shell. `progress` is 0..1; `onClose` asks to leave (progress so far is kept by the
 * server, so leaving never loses answers).
 */
export function FocusShell({
  open,
  label,
  progress,
  onClose,
  right,
  children,
  footer,
  tone = "light",
}: {
  open: boolean;
  label: string;
  progress?: number;
  onClose: () => void;
  right?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const depth = useLayer(open, () => {
    sound.play("close");
    onClose();
  });
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(open, box);
  if (typeof document === "undefined") return null;
  const dark = tone === "dark";
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={box}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          style={{ zIndex: 56 + depth * 2 }}
          className={`fixed inset-0 flex flex-col outline-none ${dark ? "bg-navy-950 text-white" : "bg-parchment-50 text-navy-900"}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2 }}
        >
          <header className="mx-auto flex w-full max-w-3xl shrink-0 items-center gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top),14px)] sm:px-6">
            <button
              onClick={() => {
                sound.play("close");
                onClose();
              }}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${dark ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-navy-700 hover:bg-navy-900/5 hover:text-navy-900"}`}
              aria-label="Close"
            >
              <NavIcon.close size={20} />
            </button>
            {progress !== undefined ? (
              <div className={`h-3.5 flex-1 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-navy-900/10"}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Progress">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-land-400 to-land-500" initial={false} animate={{ width: `${Math.max(4, Math.min(1, progress) * 100)}%` }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
              </div>
            ) : (
              <div className="flex-1" />
            )}
            {right && <div className="shrink-0">{right}</div>}
          </header>
          <div className="scroll-thin flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto w-full max-w-3xl px-4 pb-6 pt-3 sm:px-6 sm:pt-6">{children}</div>
          </div>
          {footer}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export type Verdict = { ok: boolean; title?: string; body?: React.ReactNode } | null;

/**
 * The action bar. Before an answer it holds the primary button; after an answer it turns green
 * or amber and carries the explanation, so feedback always appears in the same place.
 */
export function ActionBar({
  verdict,
  label,
  onAction,
  disabled,
  busy,
  secondary,
  quiet,
}: {
  verdict?: Verdict;
  label: string;
  onAction: () => void;
  disabled?: boolean;
  busy?: boolean;
  secondary?: React.ReactNode;
  /** serious stories: no cheering in the feedback title */
  quiet?: boolean;
}) {
  // Enter moves on, like tapping the button
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || disabled || busy) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.tagName === "BUTTON" || t.tagName === "A")) return;
      e.preventDefault();
      onAction();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onAction, disabled, busy]);
  const tone = !verdict ? "border-parchment-200 bg-parchment-50" : verdict.ok ? "border-land-500/40 bg-[#e6f4df]" : "border-[#f0c987] bg-[#fff4e2]";
  return (
    <footer className={`shrink-0 border-t-2 transition-colors ${tone}`}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-3.5 sm:flex-row sm:items-center sm:px-6">
        <div className="min-w-0 flex-1" role="status" aria-live="polite">
          {verdict ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <p className={`flex items-center gap-2 font-display text-lg font-bold ${verdict.ok ? "text-[#2f6b23]" : "text-[#8a5200]"}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-white ${verdict.ok ? "bg-land-600" : "bg-[#d98a1c]"}`}>{verdict.ok ? <NavIcon.check size={16} /> : <NavIcon.info size={16} />}</span>
                {verdict.title ?? (verdict.ok ? (quiet ? "Correct" : "Correct!") : "Not quite")}
              </p>
              {verdict.body && <div className="mt-1 text-[15px] leading-relaxed text-navy-800">{verdict.body}</div>}
            </motion.div>
          ) : (
            secondary
          )}
        </div>
        <button className={`btn w-full shrink-0 text-lg sm:w-auto sm:min-w-[9.5rem] ${verdict && !verdict.ok ? "btn-amber" : "btn-green"}`} onClick={onAction} disabled={disabled || busy}>
          {busy ? "…" : label}
        </button>
      </div>
    </footer>
  );
}

type ChoiceState = "idle" | "picked" | "right" | "wrong" | "dim";

/** A large tap target for one answer. `hotkey` is shown as a small badge (and handled by the parent). */
export function ChoiceButton({ children, state = "idle", onClick, disabled, hotkey, className = "" }: { children: React.ReactNode; state?: ChoiceState; onClick: () => void; disabled?: boolean; hotkey?: string; className?: string }) {
  const look =
    state === "right"
      ? "border-land-600 bg-[#e6f4df] text-[#234f1a]"
      : state === "wrong"
        ? "border-[#e5484d] bg-[#fdecec] text-[#8f1f24]"
        : state === "picked"
          ? "border-ocean-500 bg-ocean-400/10 text-navy-900"
          : state === "dim"
            ? "border-parchment-200 bg-white text-navy-900/45"
            : "border-parchment-200 bg-white text-navy-900 hover:border-ocean-400 hover:bg-ocean-400/5";
  return (
    <button onClick={onClick} disabled={disabled} className={`choice flex min-h-[3.25rem] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold leading-snug transition sm:text-base ${look} ${className}`}>
      {hotkey && <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${state === "right" ? "bg-land-600 text-white" : state === "wrong" ? "bg-[#e5484d] text-white" : "bg-navy-900/[0.06] text-navy-700"}`}>{state === "right" ? "✓" : state === "wrong" ? "✕" : hotkey}</span>}
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}

/** Number keys 1..n pick an option while `enabled`. */
export function useChoiceKeys(n: number, enabled: boolean, onPick: (i: number) => void) {
  const ref = useRef(onPick);
  ref.current = onPick;
  useEffect(() => {
    if (!enabled || !n) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT")) return;
      const k = parseInt(e.key, 10);
      if (k >= 1 && k <= n) {
        e.preventDefault();
        ref.current(k - 1);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [n, enabled]);
}

export const CONFIDENCE_LABEL: Record<Confidence, string> = { sure: "I'm certain", think: "I think so", guess: "I'm guessing" };

/** Optional: how sure are you? Used to schedule review and to show the player how well calibrated they are. */
export function ConfidencePicker({ value, onChange, disabled }: { value: Confidence | null; onChange: (c: Confidence) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="How sure are you?">
      <span className="mr-1 text-xs font-semibold text-navy-700/70">How sure are you?</span>
      {(Object.keys(CONFIDENCE_LABEL) as Confidence[]).map((c) => (
        <button
          key={c}
          disabled={disabled}
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${value === c ? "border-navy-800 bg-navy-800 text-white" : "border-navy-900/15 bg-white text-navy-700 hover:border-navy-900/40"} disabled:opacity-60`}
        >
          {CONFIDENCE_LABEL[c]}
        </button>
      ))}
    </div>
  );
}

/** Small uppercase line above a card's title that says what kind of card this is. */
export function Kicker({ icon, children, color = "#1a5c96" }: { icon?: React.ReactNode; children: React.ReactNode; color?: string }) {
  return (
    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em]" style={{ color }}>
      {icon}
      {children}
    </p>
  );
}

/** Card transition used between steps of a flow. */
export function Slide({ id, children }: { id: string | number; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={id} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.18 }}>
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** Reward line: "+60 coins  +45 XP" with the game's icons. */
export function fmtSeconds(sec: number): string {
  if (sec < 50) return "under 1 min";
  return `${Math.max(1, Math.round(sec / 60))} min`;
}
