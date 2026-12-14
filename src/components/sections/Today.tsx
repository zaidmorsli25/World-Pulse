"use client";
import { motion } from "framer-motion";
import { careerOf, dueCards, weekKey } from "@/lib/game/career";
import { dayKey, localNow, MAX_SHIELDS, streakView } from "@/lib/game/engine";
import { missionReward } from "@/lib/game/mission";
import { MISSIONS_BY_ID } from "@/lib/game/missions";
import { updatedSinceStudied } from "@/lib/learn/newsLesson";
import type { NewsEvent } from "@/lib/types";
import { useEffect, useState } from "react";
import { DossierCard } from "../career/CareerHub";
import { useGame } from "../game/GameProvider";
import { fmtSeconds } from "../lesson/kit";
import { TIER_LABEL } from "../map/Markers";
import { useMission } from "../mission/MissionRunner";
import { DailyCard } from "../play/Daily";
import { resetTimeLocal, SectionPanel, timeAgo, untilReset } from "../ui/bits";
import { Guide } from "../ui/Guide";
import { CATEGORY_META, CategoryIcon, Coin, NavIcon, XpIcon } from "../ui/icons";

/** Bonus goals keep an emoji in their data (older saves refer to them); the card draws a line icon instead. */
const GOAL_ICON: Record<string, keyof typeof NavIcon> = { "📰": "briefing", "🗞️": "briefing", "🧭": "explore", "🌍": "globe", "🤝": "users", "💯": "star", "📈": "trends", "🧑‍💼": "figures", "✅": "check" };
const goalIcon = (emoji: string) => {
  const Icon = NavIcon[GOAL_ICON[emoji] ?? "target"];
  return <Icon size={22} />;
};

export function MissionsCard() {
  const { player, backend, run } = useGame();
  return (
    <div className="rounded-3xl bg-gradient-to-br from-navy-800 to-navy-700 p-5 text-white shadow-game">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Bonus goals</h2>
        <span className="text-xs text-white/70">Optional · new set at {resetTimeLocal()}</span>
      </div>
      <ul className="space-y-2.5">
        {player.missions.ids.map((id) => {
          const m = MISSIONS_BY_ID.get(id);
          if (!m) return null;
          const prog = Math.min(m.target, m.progress(player.daily));
          const done = prog >= m.target;
          const claimed = player.missions.claimed.includes(id);
          return (
            <li key={id} className={`flex items-center gap-3 rounded-2xl p-3 ring-1 transition ${done && !claimed ? "bg-gold-400/15 ring-gold-400/60" : "bg-white/5 ring-white/10"}`}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-gold-300">{goalIcon(m.icon)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{m.title}</p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <motion.div className={`h-full rounded-full ${claimed ? "bg-land-500" : "bg-gold-400"}`} initial={false} animate={{ width: `${(prog / m.target) * 100}%` }} />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/75">
                  <span className="tabular-nums">
                    {prog}/{m.target}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Coin size={13} /> {m.coins}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <XpIcon size={13} /> {m.xp} XP
                  </span>
                </div>
              </div>
              {claimed ? (
                <span className="chip shrink-0 bg-land-500 text-white">Claimed</span>
              ) : done ? (
                <button className="btn btn-primary shrink-0 animate-pulse !px-3 !py-1.5 text-sm" onClick={() => run(backend.claimMission(id))}>
                  Claim
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The mission card at the top of Today: the one thing to do next. */
function MissionHero() {
  const g = useGame();
  const { mission, left, done, total, allDone, claimed } = useMission();
  if (!mission) return null;
  const reward = missionReward(mission.minutes);
  const label = claimed ? "See today's summary" : allDone ? "Collect your reward" : done > 0 ? "Continue mission" : "Start today's mission";
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143a66] to-[#0d1a2e] p-5 text-white shadow-game sm:p-6">
      <div className="pointer-events-none absolute -right-6 -top-10 h-44 w-44 rounded-full bg-gold-400/15 blur-2xl" aria-hidden />
      <div className="relative flex items-center gap-4">
        <Guide mood={claimed ? "cheer" : done > 0 ? "happy" : "wave"} size={92} className="hidden shrink-0 min-[400px]:block" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-300">{claimed ? "Done for today" : `Today's mission · ${mission.minutes} min`}</p>
          <h2 className="mt-0.5 font-display text-2xl font-bold leading-tight sm:text-3xl">{claimed ? "Mission complete" : allDone ? "Every step is done" : done > 0 ? `${done} of ${total} steps done` : "Your daily briefing is ready"}</h2>
          <p className="mt-1 text-sm text-white/75">{claimed ? `A new mission is ready in ${untilReset()}.` : allDone ? "Your reward is waiting." : `About ${fmtSeconds(left)} left. Finish it to earn ${reward.coins} coins and ${reward.xp} XP.`}</p>
          <div className="mt-3 flex gap-1.5" aria-hidden>
            {mission.steps.map((s, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${s.done ? "bg-land-400" : "bg-white/15"}`} />
            ))}
            <span className={`h-2 flex-1 rounded-full ${claimed ? "bg-gold-400" : "bg-white/15"}`} />
          </div>
        </div>
      </div>
      <button className={`btn relative mt-4 w-full text-lg sm:w-auto sm:min-w-[15rem] ${claimed ? "btn-ghost" : "btn-primary"}`} data-testid="today-mission" onClick={() => g.openMission(true)}>
        {label}
        {!claimed && <NavIcon.arrowRight size={20} />}
      </button>
    </div>
  );
}

const DOW = ["M", "T", "W", "T", "F", "S", "S"];

function StreakCard() {
  const { player } = useGame();
  const now = localNow();
  const v = streakView(player, now);
  const today = dayKey(now);
  const active = new Set(careerOf(player).weeks?.[weekKey(now)]?.days ?? []);
  // Monday of this week, as a day key
  const t = new Date(Date.parse(today));
  const monday = new Date(t.getTime() - ((t.getUTCDay() + 6) % 7) * 86400000);
  const days = DOW.map((d, i) => ({ d, key: new Date(monday.getTime() + i * 86400000).toISOString().slice(0, 10) }));
  return (
    <div className="rounded-3xl border-2 border-parchment-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${v.doneToday ? "bg-[#fff0df] text-[#e8700f]" : "bg-navy-900/5 text-navy-700/40"}`}>
          <NavIcon.flame size={28} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold leading-tight text-navy-900">
            {v.count}-day streak
          </h2>
          <p className="text-sm text-navy-700">{v.doneToday ? "Extended today. See you tomorrow." : v.count > 0 ? "Finish any lesson today to keep it." : "Finish any lesson to start one."}</p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="This week">
        {days.map(({ d, key }, i) => {
          const on = active.has(key);
          const isToday = key === today;
          return (
            <li key={i} className="text-center">
              <span className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${on ? "bg-[#ff8a3d] text-white" : isToday ? "border-2 border-dashed border-[#ff8a3d] text-[#c85a0c]" : "bg-navy-900/5 text-navy-700/40"}`}>{on ? <NavIcon.check size={16} /> : d}</span>
              <span className="sr-only">{on ? "active" : isToday ? "today, not yet" : key > today ? "upcoming" : "missed"}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-navy-700">
        <NavIcon.shield size={14} />
        {v.shields} of {MAX_SHIELDS} streak shields. A shield covers a missed day, and you earn 1 every 7 days. Best streak: {v.best}.
      </p>
    </div>
  );
}

function ReviewCard() {
  const g = useGame();
  const due = dueCards(g.player).length;
  const deck = Object.keys(careerOf(g.player).cards).length;
  if (!deck) return null;
  return (
    <div className="flex items-center gap-3 rounded-3xl border-2 border-parchment-200 bg-white p-4">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${due ? "bg-[#e3f6f4] text-[#0f8a7c]" : "bg-navy-900/5 text-navy-700/40"}`}>
        <NavIcon.cards size={26} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-lg font-bold leading-tight text-navy-900">{due ? `${due} ${due === 1 ? "card" : "cards"} to review` : "Reviews are up to date"}</h2>
        <p className="text-sm text-navy-700">{due ? "Recall them now, before they fade." : `${deck} cards in your deck. The next ones come due soon.`}</p>
      </div>
      {due > 0 && (
        <button className="btn btn-blue shrink-0 !px-4 !py-2 text-sm" onClick={() => g.openAcademy("cards")}>
          Review
        </button>
      )}
    </div>
  );
}

function StoryRow({ e, i }: { e: NewsEvent; i: number }) {
  const { news, player, openEvent } = useGame();
  const meta = CATEGORY_META[e.category];
  const rec = player.quizRecords[e.quizId];
  const answered = rec?.partial ? (rec.answers ?? []).filter((a) => a !== null).length : 0;
  const total = rec?.partial ? (rec.answers ?? []).length : 0;
  const fresh = Date.now() - Date.parse(e.eventDate) < 18 * 3600_000;
  return (
    <motion.li initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }}>
      <button onClick={() => openEvent(e.id)} className="group flex w-full items-stretch overflow-hidden rounded-2xl border-2 border-parchment-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-ocean-400 hover:shadow-md">
        <span className="grid w-11 shrink-0 place-items-center text-white sm:w-14" style={{ background: `linear-gradient(160deg, ${meta.color}, ${meta.dark})` }}>
          <CategoryIcon category={e.category} size={24} />
        </span>
        <span className="min-w-0 flex-1 p-3">
          <span className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
            <span style={{ color: meta.dark }}>{meta.label}</span>
            <span className="text-navy-700/50">·</span>
            <span className="text-navy-700/80">{TIER_LABEL[e.importance.tier]}</span>
            {fresh && !e.isDemo && <span className="chip bg-[#fff0df] !py-0 text-[#b4530a]">Developing</span>}
            {updatedSinceStudied(e, rec) && <span className="chip bg-ocean-400/15 !py-0 text-ocean-700">Updated since you studied it</span>}
            {e.isDemo && <span className="chip bg-navy-900 !py-0 text-gold-300">Demo</span>}
          </span>
          <span className="mt-0.5 block font-display text-base font-semibold leading-snug text-navy-900 sm:text-lg">{e.title}</span>
          <span className="mt-0.5 block text-xs text-navy-700/70">
            {timeAgo(e.eventDate)} · {e.region} · {e.sources.length} source{e.sources.length === 1 ? "" : "s"}
          </span>
        </span>
        <span className="flex w-[4.75rem] shrink-0 flex-col items-center justify-center gap-1 border-l border-parchment-200 px-1.5 text-center text-xs sm:w-24 sm:px-2">
          {rec && !rec.partial ? (
            <>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-land-500 text-white">
                <NavIcon.check size={18} />
              </span>
              <span className="font-semibold text-land-600">Done</span>
            </>
          ) : rec ? (
            <>
              <span className="font-display text-base font-bold text-ocean-600">
                {answered}/{total}
              </span>
              <span className="font-semibold text-ocean-600">Go deeper</span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1 font-display text-base font-bold text-navy-900">
                <Coin size={14} /> {news?.maxCoins?.[e.id] ?? "?"}
              </span>
              <span className="text-navy-700/70">from 1 min</span>
            </>
          )}
        </span>
      </button>
    </motion.li>
  );
}

const SEEN_KEY = "worldpulse-last-seen-news";

/** "Since you last checked": what changed on the map since this device last showed the Today page. */
function SinceLastVisit({ events }: { events: NewsEvent[] }) {
  const { player, openEvent } = useGame();
  const [since, setSince] = useState<number | null>(null);
  useEffect(() => {
    let last: number | null = null;
    try {
      const raw = Number(localStorage.getItem(SEEN_KEY));
      if (raw > 0) last = raw;
    } catch {
      /* storage unavailable */
    }
    setSince(last);
    // the visit counts once the page has been on screen for a while
    const t = setTimeout(() => {
      try {
        localStorage.setItem(SEEN_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
    }, 15000);
    return () => clearTimeout(t);
  }, []);
  // only worth a card after a real absence
  if (!since || Date.now() - since < 6 * 3600_000) return null;
  const fresh = events.filter((e) => !e.isDemo && Date.parse(e.updatedAt) > since && !player.quizRecords[e.quizId]);
  const changed = events.filter((e) => updatedSinceStudied(e, player.quizRecords[e.quizId]) && Date.parse(e.updatedAt) > since);
  if (!fresh.length && !changed.length) return null;
  const days = Math.max(1, Math.round((Date.now() - since) / 86400000));
  return (
    <div className="rounded-3xl border-2 border-ocean-400/40 bg-ocean-400/10 p-4" data-testid="since-last-visit">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ocean-700">Since you last checked{days >= 2 ? `, ${days} days ago` : ""}</p>
      <p className="mt-1 font-display text-lg font-bold text-navy-900">
        {fresh.length > 0 && `${fresh.length} new ${fresh.length === 1 ? "story" : "stories"}`}
        {fresh.length > 0 && changed.length > 0 && " and "}
        {changed.length > 0 && `${changed.length} update${changed.length === 1 ? "" : "s"} to ${changed.length === 1 ? "a story" : "stories"} you studied`}
      </p>
      <ul className="mt-2 space-y-1">
        {[...changed, ...fresh].slice(0, 4).map((e) => (
          <li key={e.id}>
            <button className="text-left text-sm font-semibold text-ocean-700 underline decoration-dotted underline-offset-4 hover:text-navy-900" onClick={() => openEvent(e.id)}>
              {changed.includes(e) ? "Updated: " : ""}
              {e.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TodaySection() {
  const { news, player, reloadNews } = useGame();
  const events = [...(news?.events ?? [])].sort((a, b) => b.importance.score - a.importance.score);
  const open = events.filter((e) => !player.quizRecords[e.quizId] || player.quizRecords[e.quizId].partial);
  const finished = events.filter((e) => player.quizRecords[e.quizId] && !player.quizRecords[e.quizId].partial);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <SectionPanel title="Today" subtitle={`${greet}, ${player.username}. ${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}.`}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-5">
          <MissionHero />
          <SinceLastVisit events={events} />
          <DailyCard tone="light" />
          <div>
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-navy-900">Today&apos;s stories</h2>
                <p className="text-sm text-navy-700">
                  {news?.mode === "live" ? `Updated ${timeAgo(news.updatedAt ?? null)}.` : "Demo scenarios."} Each one can be read in 1, 3 or 6 minutes.
                </p>
              </div>
              <button className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-ocean-600 hover:bg-ocean-400/10" onClick={reloadNews}>
                <NavIcon.refresh size={16} /> Refresh
              </button>
            </div>
            {news?.mode === "demo" && (
              <p className="mb-3 rounded-2xl bg-gold-300/25 px-4 py-3 text-sm text-navy-900">
                Live news is not configured on this server yet, so WorldPulse is showing <b>fictional, illustrative scenarios</b> to demonstrate the game. They are not real news.
              </p>
            )}
            {news?.mode === "live" && events.length === 0 && <p className="rounded-2xl bg-parchment-100 p-4 text-navy-800">No verified briefings are available right now. The next news refresh will add more.</p>}
            <ol className="space-y-2.5">
              {open.map((e, i) => (
                <StoryRow key={e.id} e={e} i={i} />
              ))}
            </ol>
            {finished.length > 0 && (
              <>
                <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-navy-700/70">Completed ({finished.length})</h3>
                <ol className="space-y-2.5 opacity-80">
                  {finished.map((e, i) => (
                    <StoryRow key={e.id} e={e} i={i} />
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <StreakCard />
          <ReviewCard />
          <MissionsCard />
          <div className="rounded-3xl bg-gradient-to-br from-navy-800 to-navy-700 text-white shadow-game">
            <DossierCard compact />
          </div>
        </div>
      </div>
    </SectionPanel>
  );
}
