"use client";
// The weekly report: the first time a player opens the game in a new week, a short look back at
// the week that just ended (shown once, and only if they did something that week).
import { useEffect, useState } from "react";
import { careerOf, weekKey } from "@/lib/game/career";
import { GameClock, localNow } from "@/lib/game/engine";
import { WeekReport } from "../sections/Profile";
import { GuideSays } from "../ui/Guide";
import { Modal } from "../ui/Modal";
import { useGame } from "./GameProvider";

const key = (userId: string) => `worldpulse-weekreport-${userId}`;

export function WeeklyReport() {
  const g = useGame();
  const { player } = g;
  const [week, setWeek] = useState<string | null>(null);

  useEffect(() => {
    try {
      const now = localNow();
      const last = weekKey(new GameClock(now.getTime() - 7 * 86400000, now.offsetMin));
      const c = careerOf(player);
      if (!c.prefs?.onboarded || localStorage.getItem(key(player.userId)) === last) return;
      if ((c.weeks?.[last]?.xp ?? 0) > 0) setWeek(last);
      else localStorage.setItem(key(player.userId), last);
    } catch {
      /* storage unavailable: skip */
    }
    // decided once per sign-in
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.userId]);

  if (!week) return null;
  const w = careerOf(player).weeks?.[week];
  const close = (then?: () => void) => {
    try {
      localStorage.setItem(key(player.userId), week);
    } catch {
      /* ignore */
    }
    setWeek(null);
    then?.();
  };
  const days = w?.days.length ?? 0;
  const line = days >= 6 ? "A near-perfect week. That kind of habit is how expertise is built." : days >= 3 ? `You showed up on ${days} days. One more day this week would beat it.` : "A light week. A 3-minute mission is enough to get going again.";
  return (
    <Modal open onClose={() => close()} label="Your weekly report">
      <div className="p-6 text-navy-900 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ocean-600">Weekly report</p>
        <h2 className="mt-1 font-display text-3xl font-bold">Your last week</h2>
        <div className="mt-3">
          <GuideSays mood={days >= 3 ? "cheer" : "happy"} size={76}>
            {line}
          </GuideSays>
        </div>
        <div className="mt-4">
          <WeekReport offset={-1} />
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button className="btn btn-ghost ring-1 ring-navy-900/10" onClick={() => close(() => g.go("play"))}>
            See the league
          </button>
          <button className="btn btn-primary" onClick={() => close(() => g.openMission(true))}>
            Start this week
          </button>
        </div>
      </div>
    </Modal>
  );
}
