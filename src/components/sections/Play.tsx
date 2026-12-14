"use client";
import { CHAPTERS } from "@/data/story";
import { storyOf } from "@/lib/game/story";
import { DrillsTab } from "../career/Drills";
import { MysteryCard } from "../career/Mystery";
import { DarkSection, GlassCard } from "../career/ui";
import { useGame } from "../game/GameProvider";
import { DailyCard, LeagueCard } from "../play/Daily";
import { SocialCard } from "../play/Social";
import { NavIcon } from "../ui/icons";

function StoryCard() {
  const g = useGame();
  const played = Object.keys(storyOf(g.player).chapters ?? {}).length;
  return (
    <GlassCard className="overflow-hidden p-0" glow="#c08bff">
          <button onClick={() => g.go("story")} className="flex w-full flex-wrap items-center gap-4 p-5 text-left transition hover:bg-white/[0.04]">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#9b6bff] to-[#5a2fc2] text-white shadow-pop">
              <NavIcon.story size={34} />
            </span>
            <span className="min-w-[11rem] flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#dcc2ff]">Story Mode</span>
              <span className="block font-display text-2xl font-bold text-white">The Advisor&apos;s Chair</span>
              <span className="block text-sm text-white/70">
                Advise a government through {CHAPTERS.length} crises and live with the consequences. {played > 0 ? `${played} of ${CHAPTERS.length} played.` : "Start with the first crisis."}
              </span>
            </span>
            <span className="btn btn-primary shrink-0">
              {played > 0 ? "Continue" : "Start"} <NavIcon.arrowRight size={18} />
            </span>
          </button>
        </GlassCard>
  );
}

/** Play: the game modes. Everything here still teaches, but it is the place to come for fun. */
export function PlaySection() {
  const g = useGame();
  return (
    <DarkSection title="Play" subtitle="Quick games and the story campaign. Every round still builds your analyst career.">
      <div className="space-y-5">
        <div className="grid gap-5 xl:grid-cols-2">
          <DailyCard />
          <StoryCard />
        </div>
        <LeagueCard />
        {g.backend.kind === "server" && <SocialCard />}
        <MysteryCard wide />
        <DrillsTab bare />
      </div>
    </DarkSection>
  );
}
