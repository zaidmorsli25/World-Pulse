"use client";
import { motion } from "framer-motion";
import { useGame } from "../game/GameProvider";
import { fmtSeconds } from "../lesson/kit";
import { untilReset } from "../ui/bits";
import { NavIcon } from "../ui/icons";
import { useMission } from "./MissionRunner";

/** The one obvious thing to do next, on the map: start, continue or review today's mission. */
export function MissionButton() {
  const g = useGame();
  const { mission, left, done, total, allDone, claimed } = useMission();
  if (!mission || g.usMode || g.countryId) return null;
  const label = claimed ? "Mission complete" : allDone ? "Collect your reward" : done > 0 ? "Continue mission" : "Start today's mission";
  const detail = claimed ? `Next mission in ${untilReset()}` : allDone ? "Every step is done" : `${done > 0 ? `${done} of ${total} steps done · ` : ""}${fmtSeconds(left)}${done > 0 ? " left" : ""}`;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[78px] z-10 flex justify-center px-3 sm:bottom-6">
      <motion.button
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={() => g.openMission(true)}
        data-testid="mission-button"
        className={`pointer-events-auto flex max-w-full items-center gap-3 rounded-[1.4rem] py-2.5 pl-3 pr-5 text-left shadow-game ring-2 transition hover:brightness-105 active:translate-y-0.5 ${claimed ? "bg-navy-900/90 text-white ring-white/15 backdrop-blur" : "bg-gradient-to-b from-gold-300 to-gold-500 text-navy-900 ring-white/60"}`}
      >
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${claimed ? "bg-land-500 text-white" : "bg-navy-900 text-gold-300"}`}>{claimed ? <NavIcon.check size={24} /> : <NavIcon.target size={24} />}</span>
        <span className="min-w-0">
          <span className="block truncate font-display text-lg font-bold leading-tight">{label}</span>
          <span className={`block truncate text-xs font-semibold ${claimed ? "text-white/70" : "text-navy-900/75"}`}>{detail}</span>
        </span>
        {!claimed && <NavIcon.arrowRight size={22} />}
      </motion.button>
    </div>
  );
}
