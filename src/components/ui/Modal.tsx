"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createBackClose } from "@/lib/client/backClose";
import { trapTarget } from "@/lib/client/focusTrap";
import { sound } from "@/lib/client/sound";
import { NavIcon } from "./icons";

// Open layers (modals, photo viewers) in the order they opened. Only the top one answers Escape
// and the Back button, so closing a layer over a briefing never closes the briefing (or loses its
// quiz) as well.
let nextLayer = 0;
const layers: { id: number; close: () => void }[] = [];
let backClose: ReturnType<typeof createBackClose> | null = null;

/** Registers an open layer. Returns its stacking depth (0 = first) and whether it is on top. */
export function useLayer(open: boolean, onEscape: () => void) {
  const [depth, setDepth] = useState(0);
  const cb = useRef(onEscape);
  cb.current = onEscape;
  useEffect(() => {
    if (!open) return;
    const id = ++nextLayer;
    layers.push({ id, close: () => cb.current() });
    setDepth(layers.length - 1);
    backClose ??= createBackClose(window, () => layers.length, () => layers[layers.length - 1]?.close());
    backClose.ensureMarker();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || layers[layers.length - 1]?.id !== id) return;
      e.stopPropagation();
      cb.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const i = layers.findIndex((l) => l.id === id);
      if (i >= 0) layers.splice(i, 1);
    };
  }, [open]);
  return depth;
}

const CONTROLS = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const dialogs: React.RefObject<HTMLElement | null>[] = [];

/**
 * For a window that covers the screen: focus moves in when it opens, Tab stays inside, and focus
 * goes back to where it was on close. With several windows open, only the last one opened traps.
 */
export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    dialogs.push(ref);
    const t = setTimeout(() => {
      if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key !== "Tab" || !box || dialogs[dialogs.length - 1] !== ref) return;
      const controls = [...box.querySelectorAll<HTMLElement>(CONTROLS)].filter((el) => el.getClientRects().length > 0);
      const active = document.activeElement as HTMLElement | null;
      const target = trapTarget(controls, active, box.contains(active) && (active !== box || !e.shiftKey), e.shiftKey);
      if (!target && controls.length) return;
      e.preventDefault();
      (target ?? box).focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      const i = dialogs.lastIndexOf(ref);
      if (i >= 0) dialogs.splice(i, 1);
      if (prev?.isConnected) prev.focus({ preventScroll: true });
    };
  }, [open, ref]);
}

/** Accessible modal: focus moves in, Escape closes, focus is restored on close. */
export function Modal({
  open,
  onClose,
  children,
  label,
  wide,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  label: string;
  wide?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const depth = useLayer(open, () => {
    sound.play("close");
    onClose();
  });
  useFocusTrap(open, ref);

  return (
    <AnimatePresence>
      {open && (
        <motion.div style={{ zIndex: 40 + depth * 2 }} className="fixed inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div
            className="absolute inset-0 bg-navy-950/55 backdrop-blur-[2px]"
            onClick={() => {
              sound.play("close");
              onClose();
            }}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className={`panel relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-b-none outline-none sm:rounded-b-3xl ${wide ? "sm:max-w-4xl" : "sm:max-w-xl"} ${className}`}
          >
            <button
              onClick={() => {
                sound.play("close");
                onClose();
              }}
              className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-navy-900/70 text-white transition hover:bg-navy-900"
              aria-label="Close"
            >
              <NavIcon.close size={18} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
