"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { levelFromXp } from "@/lib/game/progression";
import { CATEGORIES, TIERS, type Category, type Tier } from "@/lib/types";
import type { NewsEvent } from "@/lib/types";
import { BriefingModal } from "../briefing/BriefingModal";
import { ArchiveCard, TimeSlider, useArchive, type Era } from "../map/TimeSlider";
import { FigureModal } from "../figures/FigureModal";
import { CountryPanel } from "../map/CountryPanel";
import { MapToolbar } from "../map/MapToolbar";
import { WorldMap } from "../map/WorldMap";
import { USFocusView, usMapEvents } from "../map/USFocus";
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
import { PlaySection } from "../sections/Play";
import { TodaySection } from "../sections/Today";
import { FiguresSection } from "../sections/Figures";
import { HeadquartersSection } from "../sections/Headquarters";
import { ProfileSection } from "../sections/Profile";
import { ReadingSection } from "../sections/Reading";
import { SettingsSection } from "../sections/Settings";
import { ShopSection } from "../sections/Shop";
import { AvatarFigure } from "../ui/Avatar";
import { CelebrationOverlay, CoinAmount, timeAgo, Toasts, XpAmount, XPBar } from "../ui/bits";
import { NavIcon } from "../ui/icons";
import { RankBadge } from "../ui/RankBadge";
import { useGame, type Section } from "./GameProvider";
import { WeeklyReport } from "./WeeklyReport";
import { WelcomeIntro } from "./WelcomeIntro";

export interface Filters {
  categories: Set<Category>;
  tiers: Set<Tier>;
  regions: Set<string>;
  status: "all" | "unread" | "completed";
}

type GroupId = "explore" | "today" | "learn" | "play" | "hq";
interface Group {
  id: GroupId;
  label: string;
  /** label on the phone tab bar, when the full one does not fit */
  short?: string;
  icon: keyof typeof NavIcon;
  /** where the group's button goes */
  home: Section;
  sections: Section[];
}
/** The 5 places in the game. Every older screen lives inside one of them (deep links still work). */
export const GROUPS: Group[] = [
  { id: "explore", label: "Explore", icon: "explore", home: "map", sections: ["map", "figures"] },
  { id: "today", label: "Today", icon: "today", home: "briefing", sections: ["briefing"] },
  { id: "learn", label: "Learn", icon: "academy", home: "academy", sections: ["academy", "reading"] },
  { id: "play", label: "Play", icon: "play", home: "play", sections: ["play", "story"] },
  { id: "hq", label: "Headquarters", short: "HQ", icon: "hq", home: "hq", sections: ["hq", "shop", "achievements", "profile", "settings"] },
];
const groupOf = (s: Section) => GROUPS.find((g) => g.sections.includes(s)) ?? GROUPS[0];

interface Tab {
  key: string;
  label: string;
  active: boolean;
  go: () => void;
}

/** The pages inside the current place, shown as a row of tabs. */
function useTabs(): Tab[] {
  const g = useGame();
  const { section, go, usMode } = g;
  const t = (key: Section, label: string): Tab => ({ key, label, active: section === key, go: () => go(key) });
  switch (groupOf(section).id) {
    case "explore":
      return [
        {
          key: "world",
          label: "World map",
          active: section === "map" && !usMode,
          go: () => {
            if (usMode) g.setUsMode(false);
            if (section !== "map") go("map");
          },
        },
        { key: "us", label: "U.S. Focus", active: section === "map" && usMode, go: () => g.setUsMode(true) },
        t("figures", "Figures"),
      ];
    case "learn":
      return [t("academy", "Academy"), t("reading", "Reading Room")];
    case "play":
      return [t("play", "Games"), t("story", "Story Mode")];
    case "hq":
      return [t("hq", "Base"), t("shop", "Shop"), t("achievements", "Awards"), t("profile", "Profile")];
    default:
      return [];
  }
}

function TabStrip({ tabs, label, className = "" }: { tabs: Tab[]; label: string; className?: string }) {
  if (tabs.length < 2) return null;
  return (
    <div role="tablist" aria-label={label} className={`pointer-events-auto scroll-thin flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-navy-900/85 p-1 shadow-game backdrop-blur ${className}`}>
      {tabs.map((t) => (
        <button key={t.key} role="tab" aria-selected={t.active} onClick={t.go} className={`shrink-0 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition ${t.active ? "bg-white text-navy-900 shadow" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

function ProfileMenu({ onClose }: { onClose: () => void }) {
  const g = useGame();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("mousedown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);
  const item = (icon: keyof typeof NavIcon, label: string, act: () => void) => {
    const Icon = NavIcon[icon];
    return (
      <button
        role="menuitem"
        onClick={() => {
          onClose();
          act();
        }}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy-900 hover:bg-parchment-100"
      >
        <span className="text-navy-700">
          <Icon size={18} />
        </span>
        {label}
      </button>
    );
  };
  return (
    <motion.div ref={ref} role="menu" aria-label="Account" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="pointer-events-auto absolute left-2 top-[70px] z-40 w-60 rounded-2xl bg-white p-1.5 shadow-game ring-1 ring-navy-900/10 sm:left-3 sm:top-[78px]">
      {item("profile", "Profile and stats", () => g.go("profile"))}
      {item("target", "Daily goal", () => g.openMission(true))}
      {item("achievements", "Awards", () => g.go("achievements"))}
      {item("settings", "Settings", () => g.go("settings"))}
      <div className="my-1 h-px bg-parchment-200" />
      {item("logout", "Log out", () => void g.logout())}
    </motion.div>
  );
}

export function GameShell() {
  const g = useGame();
  const { player, news, section, go, settings } = g;
  const [filters, setFilters] = useState<Filters>({ categories: new Set(CATEGORIES), tiers: new Set(TIERS), regions: new Set(), status: "all" });
  const [menu, setMenu] = useState(false);
  const tabs = useTabs();
  const group = groupOf(section);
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
  const [era, setEra] = useState<Era>("today");
  const past = useArchive(g.backend, era);
  const [archived, setArchived] = useState<NewsEvent | null>(null);
  const mapEvents = useMemo(() => (past.archived.length ? [...events, ...past.archived.filter((e) => filters.categories.has(e.category) && (filters.regions.size === 0 || filters.regions.has(e.region)))] : events), [events, past.archived, filters]);
  const unread = (news?.events ?? []).filter((e) => !completed.has(e.quizId)).length;
  const usEvents = useMemo(() => usMapEvents(news?.usEvents ?? [], news?.events ?? []), [news]);
  const usMode = g.usMode;

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      {/* Behind another section the map is only a backdrop: keep the Tab key and screen readers out of it. */}
      <div inert={section !== "map"}>
      <AnimatePresence initial={false}>
        {usMode ? (
          <motion.div key="us" className="absolute inset-0" initial={{ opacity: 0, scale: 0.55 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <USFocusView events={usEvents} completed={completed} showUi={section === "map"} onExit={() => g.setUsMode(false)} />
          </motion.div>
        ) : (
          <motion.div key="world" className="absolute inset-0" initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.8 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <WorldMap
              events={mapEvents}
              completed={completed}
              selectedCountry={g.countryId}
              onCountry={(id) => g.openCountry(id)}
              onEvent={(id) => {
                const old = past.archived.find((e) => e.id === id);
                if (old) setArchived(old);
                else g.openEvent(id);
              }}
              focus={g.focusCountry}
              regionFocus={regionFocus}
              showLabels={settings.showLabels}
              showGraticule={settings.showGraticule}
              trends={g.trends}
              lensTrendId={section === "map" ? g.lensTrendId : null}
              trendLinesAlways={settings.trendLinesAlways}
              mapLife={settings.mapLife}
            />
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      {/* ---------------- HUD ---------------- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-3">
        <button onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} className="hud-pill pointer-events-auto min-w-0 !gap-2 !py-1.5 !pl-1.5 !pr-3 sm:!gap-3 sm:!pr-4 text-left transition hover:brightness-110" aria-label={`${player.username}, ${info.rank.name}, level ${info.level}. Open account menu`}>
          <AvatarFigure avatar={player.avatar} equipped={player.equipped} size={46} />
          <span className="min-w-0">
            <span className="block max-w-[9rem] truncate font-display text-sm font-semibold leading-tight sm:text-base">{player.username}</span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-gold-300 sm:text-xs">
              <RankBadge index={info.rankIndex} size={15} className="shrink-0" /> <span className="truncate">{info.rank.name}</span> <span className="shrink-0">· Lv {info.level}</span>
            </span>
            <span className="mt-1 block">
              <XPBar xp={player.xp} compact />
            </span>
          </span>
        </button>

        <div className="pointer-events-auto flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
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

      <AnimatePresence>{menu && <ProfileMenu onClose={() => setMenu(false)} />}</AnimatePresence>
      {section === "map" && <TabStrip tabs={tabs} label="Explore" className={`absolute z-20 ${usMode ? "left-1/2 top-[122px] -translate-x-1/2 sm:left-3 sm:top-[88px] sm:translate-x-0" : "hidden sm:left-3 sm:top-[88px] sm:flex"}`} />}
      {section === "map" && !usMode && (
        <MapToolbar
          filters={filters}
          setFilters={setFilters}
          onRegion={(region) => setRegionFocus({ region, nonce: Date.now() })}
          shown={events.length}
          total={news?.events.length ?? 0}
          tabs={<TabStrip tabs={tabs} label="Explore" className="sm:hidden" />}
        />
      )}

      {section === "map" && !usMode && news?.mode === "live" && (
        <div className="pointer-events-none absolute bottom-[146px] left-1/2 z-10 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 sm:bottom-[92px]">
          <TimeSlider era={era} setEra={setEra} count={past.archived.length} loading={past.loading} failed={past.failed} />
        </div>
      )}
      <ArchiveCard event={archived} onClose={() => setArchived(null)} />

      {news?.mode === "demo" && section === "map" && !usMode && (
        <div data-testid="demo-caption" className="pointer-events-none absolute bottom-[146px] left-2 z-10 max-w-[calc(100%-80px)] sm:bottom-[92px] sm:left-1/2 sm:max-w-none sm:-translate-x-1/2">
          <div className="rounded-2xl bg-navy-950/80 px-3 py-1.5 text-xs font-semibold text-gold-300 shadow-game sm:rounded-full sm:px-4 sm:text-center">Demo mode: markers show fictional, illustrative scenarios, not real news.</div>
        </div>
      )}
      {g.newsError && (
        <div className="absolute bottom-36 left-1/2 z-20 -translate-x-1/2">
          <button className="hud-pill text-sm" onClick={g.reloadNews}>
            <NavIcon.info size={14} className="inline-block align-[-2px]" /> News could not load. Tap to retry.
          </button>
        </div>
      )}

      {/* ---------------- Navigation ---------------- */}
      <nav aria-label="Main" className="absolute bottom-0 left-0 right-0 z-30 flex justify-around gap-0.5 bg-navy-900/95 px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur sm:bottom-auto sm:left-3 sm:right-auto sm:top-1/2 sm:-translate-y-1/2 sm:flex-col sm:gap-1.5 sm:rounded-3xl sm:p-2 sm:shadow-game">
        {GROUPS.map((n) => {
          const Icon = NavIcon[n.icon];
          const active = group.id === n.id;
          return (
            <button
              key={n.id}
              onClick={() => {
                if (n.id === "explore" && usMode && section === "map") return;
                go(n.home);
              }}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition sm:w-[96px] sm:flex-none sm:py-2.5 ${active ? "bg-gold-400 text-navy-900 shadow-pop" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon size={24} />
              <span className="max-w-full truncate text-[11px] font-bold leading-tight sm:hidden">{n.short ?? n.label}</span>
              <span className="hidden text-[11.5px] font-bold leading-tight sm:block">{n.label}</span>
              {n.id === "today" && unread > 0 && (
                <span className="absolute right-[18%] top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#e5484d] px-1 text-[10px] font-bold text-white sm:right-3 sm:top-1" aria-label={`${unread} unread stories`}>
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ---------------- Section overlays ---------------- */}
      <AnimatePresence>
        {section !== "map" && (
          <motion.div key="overlay" className="absolute inset-0 z-20 bg-navy-950/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => go("map")} />
        )}
      </AnimatePresence>
      {section !== "map" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col gap-2 px-2 pb-[74px] pt-[70px] sm:pb-4 sm:pl-[128px] sm:pr-4 sm:pt-[78px]">
          <div className="mx-auto flex w-full max-w-6xl justify-center sm:justify-start">
            <TabStrip tabs={tabs} label={group.label} />
          </div>
          <div className="min-h-0 flex-1">
            {section === "briefing" && <TodaySection />}
            {section === "play" && <PlaySection />}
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
      <WeeklyReport />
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
      // not in the middle of today's mission, which has its own next step
      onApply={
        req.onContinue
          ? undefined
          : (id) => {
              g.closeNewsLesson();
              g.openEvent(null);
              g.playChapter(id);
            }
      }
    />
  );
}
