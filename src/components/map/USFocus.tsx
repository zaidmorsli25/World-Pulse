"use client";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { NewsEvent } from "@/lib/types";
import { US_STATE_BY_CODE, US_TOPIC_META, US_TOPICS, type UsTopic } from "@/lib/us";
import { useGame } from "../game/GameProvider";
import { timeAgo } from "../ui/bits";
import { useLayer } from "../ui/Modal";
import { TIER_LABEL } from "./Markers";
import { USMap } from "./USMap";
import { NavIcon } from "../ui/icons";

/** The Capitol: where world stories centred on the U.S. as a whole sit on the U.S. map. */
const CAPITOL = { lat: 38.8899, lng: -77.0091 };
const newest = (e: NewsEvent) => e.sources[0]?.publishedAt ?? e.updatedAt;

/** U.S. stories for the U.S. map: the U.S. desk's own, plus world-map stories centred on the U.S. */
export function usMapEvents(us: NewsEvent[], world: NewsEvent[]): NewsEvent[] {
  const fromWorld = world.filter((e) => e.countries[0] === "USA" && !e.focus).map((e) => ({ ...e, usState: e.usState ?? "DC", place: e.place ?? "Washington, DC", location: CAPITOL }));
  return [...us, ...fromWorld];
}

/** The way into U.S. Focus from the world map. */
export function USFocusButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="pointer-events-auto absolute bottom-[84px] left-2 z-20 flex items-center gap-2 rounded-2xl bg-gradient-to-br from-[#2b4fb3] to-[#1b2f6e] px-3 py-2 text-left text-white shadow-game ring-2 ring-white/70 sm:bottom-auto sm:left-auto sm:right-4 sm:top-[78px]"
      aria-label={`Enter U.S. Focus mode: ${count} U.S. stories`}
    >
      <span className="text-2xl leading-none">🇺🇸</span>
      <span>
        <span className="block font-display text-sm font-bold leading-tight">U.S. Focus</span>
        <span className="block text-[11px] font-semibold text-white/80">{count ? `${count} U.S. ${count === 1 ? "story" : "stories"}` : "Zoom into America"}</span>
      </span>
    </motion.button>
  );
}

export function USFocusView({ events, completed, showUi, onExit }: { events: NewsEvent[]; completed: Set<string>; showUi: boolean; onExit: () => void }) {
  const { openEvent, settings, news } = useGame();
  const [state, setState] = useState<string | null>(null);
  const [topic, setTopic] = useState<UsTopic | "all">("all");
  const [sort, setSort] = useState<"latest" | "top">("latest");
  const [sheetOpen, setSheetOpen] = useState(true);
  useLayer(showUi, onExit);

  const shown = useMemo(() => events.filter((e) => topic === "all" || e.usTopic === topic), [events, topic]);
  const list = useMemo(
    () =>
      shown
        .filter((e) => !state || (e.usState ?? "DC") === state)
        .sort((a, b) => (sort === "top" ? b.importance.score - a.importance.score : Date.parse(newest(b)) - Date.parse(newest(a)))),
    [shown, state, sort],
  );
  const topics = useMemo(() => US_TOPICS.filter((t) => events.some((e) => e.usTopic === t)), [events]);
  const states = new Set(events.map((e) => e.usState ?? "DC")).size;
  const unread = events.filter((e) => !completed.has(e.quizId)).length;
  const st = state ? US_STATE_BY_CODE.get(state) : null;

  return (
    <>
      <USMap events={shown} completed={completed} selectedState={state} onState={setState} onEvent={(id) => openEvent(id)} showLabels={settings.showLabels} />

      {showUi && (
      <>
      {/* title bar with the way out */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="pointer-events-none absolute inset-x-0 top-[4.375rem] z-20 flex justify-center px-2 sm:top-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-navy-900/90 py-1.5 pl-3 pr-1.5 text-white shadow-game ring-1 ring-white/15 backdrop-blur">
          <span className="text-2xl leading-none">🇺🇸</span>
          <span>
            <span className="block font-display text-base font-bold leading-tight tracking-wide">U.S. Focus</span>
            <span className="block text-[11px] font-semibold text-white/70">
              {events.length} {events.length === 1 ? "story" : "stories"} · {states} {states === 1 ? "place" : "places"} · {unread} unread
            </span>
          </span>
          <button onClick={onExit} className="btn btn-gold !rounded-xl !px-3 !py-1.5 text-sm" aria-label="Exit U.S. Focus and return to the world map">
            <NavIcon.globe size={14} className="inline-block align-[-2px]" /> Exit<span className="hidden sm:inline"> to world map</span>
          </button>
        </div>
      </motion.div>

      {/* the U.S. desk: every story, filterable by topic and state */}
      <motion.aside
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        className={`panel pointer-events-auto absolute inset-x-2 bottom-[72px] z-20 flex flex-col overflow-hidden transition-[height] sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-20 sm:h-auto sm:w-[min(26rem,34vw)] ${sheetOpen ? "h-[38dvh]" : "h-[52px]"}`}
        aria-label="U.S. stories"
      >
        <header className="bg-gradient-to-br from-[#2b4fb3] to-[#1b2f6e] px-4 pb-2 pt-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <button className="flex min-w-0 items-center gap-2 text-left sm:pointer-events-none" onClick={() => setSheetOpen((o) => !o)} aria-expanded={sheetOpen}>
              <h2 className="truncate font-display text-lg font-bold">{st ? st.name : "U.S. Desk"}</h2>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">{list.length}</span>
              <span className="text-xs text-white/70 sm:hidden">{sheetOpen ? "▾" : "▴"}</span>
            </button>
            <div className="flex shrink-0 gap-1 rounded-full bg-white/15 p-0.5 text-xs font-semibold">
              {(["latest", "top"] as const).map((s) => (
                <button key={s} onClick={() => setSort(s)} className={`rounded-full px-2.5 py-1 ${sort === s ? "bg-white text-navy-900" : "text-white/85"}`} aria-pressed={sort === s}>
                  {s === "latest" ? "Latest" : "Top"}
                </button>
              ))}
            </div>
          </div>
          {st && (
            <button onClick={() => setState(null)} className="mt-1 text-xs font-semibold text-gold-300 hover:underline">
              ← All states
            </button>
          )}
        </header>
        {topics.length > 1 && (
          <div className="scroll-thin flex shrink-0 gap-1.5 overflow-x-auto border-b border-parchment-200 px-3 py-2">
            <Chip on={topic === "all"} onClick={() => setTopic("all")} label="All" />
            {topics.map((t) => (
              <Chip key={t} on={topic === t} onClick={() => setTopic(topic === t ? "all" : t)} label={`${US_TOPIC_META[t].emoji} ${US_TOPIC_META[t].label}`} color={US_TOPIC_META[t].color} />
            ))}
          </div>
        )}
        <ul className="scroll-thin min-h-0 flex-1 divide-y divide-parchment-200 overflow-y-auto">
          {list.map((e) => {
            const meta = e.usTopic ? US_TOPIC_META[e.usTopic] : null;
            const done = completed.has(e.quizId);
            return (
              <li key={e.id}>
                <button onClick={() => openEvent(e.id)} className="flex w-full gap-3 px-4 py-3 text-left transition hover:bg-parchment-100">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg" style={{ background: `${meta?.color ?? "#3e63dd"}22` }} aria-hidden>
                    {meta?.emoji ?? "🌍"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: meta?.color ?? "#3e63dd" }}>
                      {meta?.label ?? "World story"}
                      <span className="font-semibold normal-case tracking-normal text-navy-700/60">
                        {e.place ?? US_STATE_BY_CODE.get(e.usState ?? "DC")?.name} · {timeAgo(newest(e))}
                      </span>
                    </span>
                    <span className={`mt-0.5 block font-semibold leading-snug ${done ? "text-navy-700/70" : "text-navy-900"}`}>{e.title}</span>
                    <span className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-navy-700/60">
                      {TIER_LABEL[e.importance.tier]} · {e.briefing.readingMinutes} min read
                      {done && <span className="rounded-full bg-land-500 px-1.5 text-white">✓ Done</span>}
                      {!e.focus && <span className="rounded-full bg-navy-900/10 px-1.5 text-navy-700">also on world map</span>}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          {list.length === 0 && (
            <li className="px-5 py-8 text-center text-sm text-navy-700/80">
              {events.length === 0
                ? news?.mode === "demo"
                  ? "U.S. Focus shows live U.S. news. This demo has no U.S. stories."
                  : "No U.S. stories yet. The U.S. desk adds new briefings through the day."
                : st
                  ? `No ${topic === "all" ? "" : US_TOPIC_META[topic].label + " "}stories in ${st.name} right now. Pick another state, or go back to all states.`
                  : "No stories match this filter."}
            </li>
          )}
        </ul>
      </motion.aside>
      </>
      )}
    </>
  );
}

function Chip({ on, onClick, label, color }: { on: boolean; onClick: () => void; label: string; color?: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition ${on ? "text-white ring-transparent" : "bg-white text-navy-800 ring-parchment-300 hover:bg-parchment-100"}`}
      style={on ? { background: color ?? "#1b2f6e" } : undefined}
    >
      {label}
    </button>
  );
}

