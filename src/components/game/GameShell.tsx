"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { levelFromXp } from "@/lib/game/progression";
import { CATEGORIES, TIERS, type Category, type Tier } from "@/lib/types";
import { BriefingModal } from "../briefing/BriefingModal";
import { FigureModal } from "../figures/FigureModal";
import { CountryPanel } from "../map/CountryPanel";
import { MapToolbar } from "../map/MapToolbar";
import { WorldMap } from "../map/WorldMap";
import { USFocusButton, USFocusView, usMapEvents } from "../map/USFocus";
import { TrendBookModal } from "../trends/TrendBook";
import { BigPictureModal, TrendCard } from "../trends/TrendPanels";
import { AcademySection } from "../career/CareerHub";
import { LessonPlayer as AcademyLessonPlayer } from "../career/Courses";
import { LessonPlayer } from "../lesson/LessonPlayer";
import { MissionButton } from "../mission/MissionButton";
import { MissionRunner } from "../mission/MissionRunner";
import { StreakPill } from "../mission/StreakPill";
import { StorySection } from "../story/StorySection";
import { FieldReportModal } from "../career/Reports";
import { AchievementsSection } from "../sections/Achievements";
import { DailyBriefingSection } from "../sections/DailyBriefing";
import { FiguresSection } from "../sections/Figures";
import { HeadquartersSection } from "../sections/Headquarters";
import { ProfileSection } from "../sections/Profile";
import { ReadingSection } from "../sections/Reading";
import { SettingsSection } from "../sections/Settings";
import { ShopSection } from "../sections/Shop";
import { AvatarFigure } from "../ui/Avatar";
import { CelebrationOverlay, CoinAmount, timeAgo, Toasts, XpAmount, XPBar } from "../ui/bits";
import { NavIcon } from "../ui/icons";
import { useGame, type Section } from "./GameProvider";
import { WelcomeIntro } from "./WelcomeIntro";

export interface Filters {
  categories: Set<Category>;
  tiers: Set<Tier>;
  regions: Set<string>;
  status: "all" | "unread" | "completed";
}

/** `primary` items stay in the phone tab bar; the rest live behind "More". */
const NAV: { id: Section; label: string; icon: keyof typeof NavIcon; primary?: boolean }[] = [
  { id: "map", label: "World Map", icon: "map", primary: true },
  { id: "briefing", label: "Daily Briefing", icon: "briefing", primary: true },
  { id: "story", label: "Story Mode", icon: "story", primary: true },
  { id: "academy", label: "Academy", icon: "academy", primary: true },
  { id: "reading", label: "Reading Room", icon: "reading" },
  { id: "figures", label: "Political Figures", icon: "figures" },
  { id: "hq", label: "Headquarters", icon: "hq", primary: true },
  { id: "shop", label: "Shop", icon: "shop" },
  { id: "achievements", label: "Achievements", icon: "achievements" },
  { id: "profile", label: "Profile", icon: "profile" },
  { id: "settings", label: "Settings", icon: "settings" },
];

export function GameShell() {
  const g = useGame();
  const { player, news, section, go, settings } = g;
  const [filters, setFilters] = useState<Filters>({ categories: new Set(CATEGORIES), tiers: new Set(TIERS), regions: new Set(), status: "all" });
  const [more, setMore] = useState(false);
  const [regionFocus, setRegionFocus] = useState<{ region: string; nonce: number } | null>(null);
  const info = levelFromXp(player.xp);

  const completed = useMemo(() => new Set(Object.keys(player.quizRecords)), [player.quizRecords]);
  const events = useMemo(
    () =>
      (news?.events ?? []).filter(
        (e) =>
          filters.categories.has(e.category) &&
          filters.tiers.has(e.importance.tier) &&
          (filters.regions.size === 0 || filters.regions.has(e.region)) &&
          (filters.status === "all" || (filters.status === "completed" ? completed.has(e.quizId) : !completed.has(e.quizId))),
      ),
    [news, filters, completed],
  );
  const unread = (news?.events ?? []).filter((e) => !completed.has(e.quizId)).length;
  const usEvents = useMemo(() => usMapEvents(news?.usEvents ?? [], news?.events ?? []), [news]);
  const usMode = g.usMode;

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <AnimatePresence initial={false}>
        {usMode ? (
          <motion.div key="us" className="absolute inset-0" initial={{ opacity: 0, scale: 0.55 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <USFocusView events={usEvents} completed={completed} showUi={section === "map"} onExit={() => g.setUsMode(false)} />
          </motion.div>
        ) : (
          <motion.div key="world" className="absolute inset-0" initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.8 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <WorldMap
              events={events}
              completed={completed}
              selectedCountry={g.countryId}
              onCountry={(id) => g.openCountry(id)}
              onEvent={(id) => g.openEvent(id)}
              focus={g.focusCountry}
              regionFocus={regionFocus}
              showLabels={settings.showLabels}
              showGraticule={settings.showGraticule}
              trends={g.trends}
              lensTrendId={section === "map" ? g.lensTrendId : null}
              trendLinesAlways={settings.trendLinesAlways}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------------- HUD ---------------- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-3">
        <button onClick={() => go("profile")} className="hud-pill pointer-events-auto !gap-3 !py-1.5 !pl-1.5 !pr-4 text-left transition hover:brightness-110" aria-label="Open profile">
          <AvatarFigure avatar={player.avatar} equipped={player.equipped} size={46} />
          <span className="min-w-0">
            <span className="block max-w-[9rem] truncate font-display text-sm font-semibold leading-tight sm:text-base">{player.username}</span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-gold-300 sm:text-xs">
              {info.rank.icon} {info.rank.name} · Lv {info.level}
            </span>
            <span className="mt-1 block">
              <XPBar xp={player.xp} compact />
            </span>
          </span>
        </button>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <span className={`hud-pill hidden !py-1 text-xs font-semibold min-[1720px]:flex ${news?.mode === "demo" ? "!bg-[#5a3d06]/85" : ""}`} title={news?.updatedAt ? `Last news update: ${new Date(news.updatedAt).toLocaleString()}` : undefined}>
            <span className={`h-2 w-2 rounded-full ${news?.mode === "live" ? "bg-land-400" : "bg-gold-400"}`} />
            {news?.mode === "live" ? "Live news" : "Demo scenarios"} · updated {timeAgo(news?.updatedAt ?? null)}
          </span>
          <StreakPill />
          <button className="hud-pill hidden transition hover:brightness-110 sm:flex" onClick={() => go("profile")} aria-label={`${player.xp} XP. Open profile`}>
            <XpAmount value={player.xp} />
          </button>
          <button className="hud-pill transition hover:brightness-110" onClick={() => go("shop")} aria-label={`${player.coins} coins. Open shop`}>
            <CoinAmount value={player.coins} />
          </button>
        </div>
      </div>

      {section === "map" && !usMode && <USFocusButton count={usEvents.length} onClick={() => g.setUsMode(true)} />}
      {section === "map" && !usMode && (
        <MapToolbar
          filters={filters}
          setFilters={setFilters}
          onRegion={(region) => setRegionFocus({ region, nonce: Date.now() })}
          shown={events.length}
          total={news?.events.length ?? 0}
        />
      )}

      {news?.mode === "demo" && section === "map" && !usMode && (
        <div data-testid="demo-caption" className="pointer-events-none absolute bottom-[146px] left-2 z-10 max-w-[calc(100%-80px)] sm:bottom-[92px] sm:left-1/2 sm:max-w-none sm:-translate-x-1/2">
          <div className="rounded-2xl bg-navy-950/80 px-3 py-1.5 text-xs font-semibold text-gold-300 shadow-game sm:rounded-full sm:px-4 sm:text-center">Demo mode: markers show fictional, illustrative scenarios, not real news.</div>
        </div>
      )}
      {g.newsError && (
        <div className="absolute bottom-36 left-1/2 z-20 -translate-x-1/2">
          <button className="hud-pill text-sm" onClick={g.reloadNews}>
            ⚠️ News could not load. Tap to retry.
          </button>
        </div>
      )}

      {/* ---------------- Navigation ---------------- */}
      <nav aria-label="Main" className="absolute bottom-0 left-0 right-0 z-30 flex justify-around gap-1 bg-navy-900/90 px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur sm:bottom-auto sm:left-3 sm:right-auto sm:top-1/2 sm:-translate-y-1/2 sm:flex-col sm:rounded-3xl sm:p-2 sm:shadow-game">
        {NAV.map((n) => {
          const Icon = NavIcon[n.icon];
          const active = section === n.id;
          return (
            <button
              key={n.id}
              onClick={() => {
                setMore(false);
                go(n.id);
              }}
              aria-current={active ? "page" : undefined}
              className={`group relative h-12 w-12 place-items-center rounded-2xl transition ${n.primary ? "grid" : "hidden sm:grid"} ${active ? "bg-gold-400 text-navy-900 shadow-pop" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon size={24} />
              <span className="sr-only">{n.label}</span>
              {n.id === "briefing" && unread > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#e5484d] px-1 text-[10px] font-bold text-white">{unread}</span>}
              <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-lg bg-navy-900 px-2 py-1 text-xs font-semibold text-white opacity-0 shadow-game transition group-hover:opacity-100 sm:block">{n.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setMore((m) => !m)}
          aria-expanded={more}
          className={`grid h-12 w-12 place-items-center rounded-2xl transition sm:hidden ${more || NAV.some((n) => !n.primary && n.id === section) ? "bg-white/15 text-white" : "text-white/80"}`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
          <span className="sr-only">More</span>
        </button>
      </nav>

      <AnimatePresence>
        {more && (
          <>
            <motion.div key="more-bg" className="absolute inset-0 z-[31] bg-black/40 sm:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div key="more" className="absolute bottom-[72px] left-2 right-2 z-[32] grid grid-cols-3 gap-2 rounded-3xl bg-navy-900/95 p-3 shadow-game ring-1 ring-white/10 backdrop-blur sm:hidden" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              {NAV.filter((n) => !n.primary).map((n) => {
                const Icon = NavIcon[n.icon];
                return (
                  <button
                    key={n.id}
                    onClick={() => {
                      setMore(false);
                      go(n.id);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-3 text-xs font-semibold ${section === n.id ? "bg-gold-400 text-navy-900" : "bg-white/5 text-white/85"}`}
                  >
                    <Icon size={22} />
                    {n.label}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ---------------- Section overlays ---------------- */}
      <AnimatePresence>
        {section !== "map" && (
          <motion.div key="overlay" className="absolute inset-0 z-20 bg-navy-950/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => go("map")} />
        )}
      </AnimatePresence>
      {section !== "map" && (
        <div className="pointer-events-none absolute inset-0 z-20 px-2 pb-[76px] pt-[78px] sm:pb-4 sm:pl-24 sm:pr-4 sm:pt-[86px]">
          {section === "briefing" && <DailyBriefingSection />}
          {section === "story" && <StorySection />}
          {section === "academy" && <AcademySection />}
          {section === "reading" && <ReadingSection />}
          {section === "figures" && <FiguresSection />}
          {section === "hq" && <HeadquartersSection />}
          {section === "shop" && <ShopSection />}
          {section === "achievements" && <AchievementsSection />}
          {section === "profile" && <ProfileSection />}
          {section === "settings" && <SettingsSection />}
        </div>
      )}

      {section === "map" && !usMode && <CountryPanel />}
      {section === "map" && !usMode && <TrendCard />}
      <BigPictureModal />
      <TrendBookModal />
      {section === "map" && <MissionButton />}
      <BriefingModal />
      <NewsLessonHost />
      <MissionRunner />
      <AcademyLessonPlayer />
      <FigureModal />
      <FieldReportModal />
      <Toasts />
      <CelebrationOverlay />
      <WelcomeIntro />
    </div>
  );
}

/** The card lesson for a news story, opened from the story cover, the Today list or the mission. */
function NewsLessonHost() {
  const g = useGame();
  const req = g.newsLesson;
  const event = req ? g.eventsById.get(req.eventId) : undefined;
  if (!req || !event) return null;
  const nextUnread = (g.news?.events ?? []).filter((e) => e.id !== event.id && !g.player.quizRecords[e.quizId]).sort((a, b) => b.importance.score - a.importance.score)[0];
  return (
    <LessonPlayer
      event={event}
      depth={req.depth}
      open
      onClose={g.closeNewsLesson}
      onContinue={req.onContinue ?? (nextUnread ? () => g.startNewsLesson(nextUnread.id, "quick") : g.closeNewsLesson)}
      continueLabel={req.continueLabel ?? (nextUnread ? "Next story" : "Done")}
      onDeeper={(d) => g.startNewsLesson(event.id, d, { onContinue: req.onContinue, continueLabel: req.continueLabel })}
      onFullBriefing={() => {
        g.closeNewsLesson();
        g.openEvent(event.id);
      }}
    />
  );
}
