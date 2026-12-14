"use client";
import { localNow, streakView } from "@/lib/game/engine";
import { useGame } from "../game/GameProvider";
import { NavIcon } from "../ui/icons";

/** The streak in the top bar: lit once something was learned today, grey until then. */
export function StreakPill() {
  const { player, openMission } = useGame();
  const v = streakView(player, localNow());
  const days = `${v.count} ${v.count === 1 ? "day" : "days"}`;
  const state = v.doneToday ? `Streak: ${days}. Extended today.` : v.lapsed ? "Your streak ended. Finish a lesson to start a new one." : v.count > 0 ? `Streak: ${days}. Finish a lesson today to keep it.` : "Finish a lesson to start a streak.";
  return (
    <button className="hud-pill transition hover:brightness-110" onClick={() => openMission(true)} aria-label={`${state} Open today's mission`} title={`${state} Best: ${v.best}. Streak shields: ${v.shields}.`}>
      <span className={v.doneToday ? "text-[#ff8a3d]" : "text-white/40"}>
        <NavIcon.flame size={18} />
      </span>
      <span className={`font-display font-semibold ${v.doneToday ? "" : "text-white/70"}`}>{v.count}</span>
      {!v.doneToday && v.count > 0 && <span className="h-2 w-2 rounded-full bg-[#ffb020]" aria-hidden />}
    </button>
  );
}
