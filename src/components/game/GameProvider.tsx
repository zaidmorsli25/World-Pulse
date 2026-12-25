"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ACHIEVEMENTS_BY_ID } from "@/lib/game/achievements";
import { getBackend, type Backend, type CareerPayload, type Me, type NewsPayload, type PlayerUpdate } from "@/lib/client/backend";
import { CATALOG_BY_ID } from "@/lib/game/catalog";
import type { CareerAction } from "@/lib/game/careerActions";
import type { PublicCourse } from "@/lib/learn/types";
import { useSettings, type Settings } from "@/lib/client/settings";
import { sectionFromHash, type Section } from "@/lib/client/sections";
import { sound } from "@/lib/client/sound";
import type { PublicTrend } from "@/lib/trends";
import type { PublicChallenge } from "@/data/challenges";
import type { GameEvents, LessonDepth, NewsEvent, PlayerState } from "@/lib/types";

export type { Section };
export type AcademyTab = "career" | "courses" | "cards" | "drills" | "reports";

export interface Toast {
  id: number;
  kind: "info" | "error" | "coins" | "achievement";
  title: string;
  body?: string;
  icon?: string;
}

export interface Celebration {
  kind: "level" | "rank";
  title: string;
  body: string;
  /** for a promotion: the new rank's name */
  rank?: string;
}

interface Ctx {
  backend: Backend;
  me: Me;
  player: PlayerState;
  news: NewsPayload | null;
  newsError: string | null;
  settings: Settings;
  setSettings: (p: Partial<Settings>) => void;
  section: Section;
  go: (s: Section) => void;
  openEventId: string | null;
  openEvent: (id: string | null) => void;
  countryId: string | null;
  openCountry: (id: string | null) => void;
  figureId: string | null;
  openFigure: (id: string | null) => void;
  focusCountry: { id: string; nonce: number } | null;
  /** U.S. Focus mode: the map shows only the United States and its U.S. stories */
  usMode: boolean;
  setUsMode: (on: boolean) => void;
  flyToCountry: (id: string) => void;
  apply: (u: PlayerUpdate) => void;
  run: <T extends PlayerUpdate>(p: Promise<T>) => Promise<T | null>;
  toast: (t: Omit<Toast, "id">) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  celebration: Celebration | null;
  clearCelebration: () => void;
  eventsById: Map<string, NewsEvent>;
  /** approved trends players can see */
  trends: PublicTrend[];
  /** the trend picked in the lens (chip row), if any */
  lensTrendId: string | null;
  setLensTrend: (id: string | null) => void;
  /** the trend whose big-picture briefing is open */
  bigPictureId: string | null;
  openBigPicture: (id: string | null) => void;
  /** the trend book open from the HQ library */
  bookId: string | null;
  openBook: (id: string | null) => void;
  logout: () => Promise<void>;
  reloadNews: () => void;
  /** Academy navigation */
  academyTab: AcademyTab;
  openAcademy: (tab: AcademyTab, lessonId?: string | null) => void;
  lessonId: string | null;
  openLesson: (id: string | null) => void;
  /** a Story Mode crisis asked for from elsewhere (a lesson's "apply it" link); the Story page opens it */
  pendingChapter: string | null;
  playChapter: (id: string | null) => void;
  /** Academy courses, loaded on first use */
  courses: PublicCourse[] | null;
  loadCourses: () => void;
  /** the story whose field report form is open */
  reportEventId: string | null;
  openReport: (id: string | null) => void;
  /** runs a career action; applies the player update and reports errors as toasts */
  career: (a: CareerAction) => Promise<CareerPayload | null>;
  /** the card lesson that is open, if any */
  newsLesson: NewsLessonRequest | null;
  startNewsLesson: (eventId: string, depth: LessonDepth, opts?: { onContinue?: () => void; continueLabel?: string }) => void;
  closeNewsLesson: () => void;
  /** today's mission screen */
  missionOpen: boolean;
  openMission: (open: boolean) => void;
  /** text of the analyst challenges in today's mission (answers stay on the server) */
  challenges: PublicChallenge[];
  /** builds today's mission if needed; `minutes` changes the daily commitment */
  refreshMission: (minutes?: number) => Promise<void>;
}

export interface NewsLessonRequest {
  eventId: string;
  depth: LessonDepth;
  onContinue?: () => void;
  continueLabel?: string;
}

const GameCtx = createContext<Ctx | null>(null);
export const useGame = () => {
  const c = useContext(GameCtx);
  if (!c) throw new Error("useGame outside provider");
  return c;
};

function readHash(): Section {
  return typeof window === "undefined" ? "map" : sectionFromHash(window.location.hash);
}

export function GameProvider({ backend, initial, onLogout, children }: { backend: Backend; initial: Me; onLogout: () => void; children: React.ReactNode }) {
  const [me, setMe] = useState(initial);
  const [news, setNews] = useState<NewsPayload | null>(null);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [settings, setSettings] = useSettings();
  const [section, setSection] = useState<Section>("map");
  const [openEventId, setOpenEventId] = useState<string | null>(null);
  const [pendingChapter, setPendingChapter] = useState<string | null>(null);
  const [countryId, setCountryId] = useState<string | null>(null);
  const [figureId, setFigureId] = useState<string | null>(null);
  const [focusCountry, setFocusCountry] = useState<{ id: string; nonce: number } | null>(null);
  const [usMode, setUsModeState] = useState(false);
  const [lensTrendId, setLensTrendId] = useState<string | null>(null);
  const [bigPictureId, setBigPictureId] = useState<string | null>(null);
  const [bookId, setBookId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [academyTab, setAcademyTab] = useState<AcademyTab>("career");
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [courses, setCourses] = useState<PublicCourse[] | null>(null);
  const [reportEventId, setReportEventId] = useState<string | null>(null);
  const coursesLoading = useRef(false);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [newsLesson, setNewsLesson] = useState<NewsLessonRequest | null>(null);
  const [missionOpen, setMissionOpen] = useState(false);
  const [challenges, setChallenges] = useState<PublicChallenge[]>([]);
  const toastId = useRef(0);

  const shown = useRef<Section>("map");
  useEffect(() => {
    const first = readHash();
    shown.current = first;
    setSection(first);
    const onHash = () => {
      const next = readHash();
      if (next === shown.current) return; // go() already showed it, and may have opened a window there
      // The address changed some other way (typed, a link, Back or Forward). Close what was open,
      // or it would keep covering the section the player just went to.
      shown.current = next;
      setSection(next);
      setLessonId(null);
      setReportEventId(null);
      setNewsLesson(null);
      setMissionOpen(false);
      setOpenEventId(null);
      setPendingChapter(null);
      setCountryId(null);
      setFigureId(null);
      setBigPictureId(null);
      setBookId(null);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const reloadNews = useCallback(() => {
    setNewsError(null);
    getBackend()
      .then((b) => b.news())
      .then(setNews)
      .catch((e) => setNewsError(e.message ?? "Could not load news."));
  }, []);
  useEffect(() => {
    reloadNews();
    const t = setInterval(reloadNews, 10 * 60_000);
    return () => clearInterval(t);
  }, [reloadNews]);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++toastId.current;
    setToasts((ts) => [...ts.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), t.kind === "error" ? 6000 : 4200);
  }, []);

  const celebrate = useCallback(
    (ev: GameEvents) => {
      for (const id of ev.achievements) {
        const a = ACHIEVEMENTS_BY_ID.get(id);
        if (a) {
          toast({ kind: "achievement", title: `Achievement unlocked: ${a.name}`, body: `+${a.coins} coins · +${a.xp} XP`, icon: a.icon });
          sound.play("achievement");
        }
      }
      for (const id of ev.items ?? []) {
        const it = CATALOG_BY_ID.get(id);
        if (it) {
          toast({ kind: "achievement", title: `Desk reward unlocked: ${it.name}`, body: "Mastery pays. Find it in your HQ.", icon: "🏅" });
          sound.play("achievement");
        }
      }
      if (ev.rankUp) {
        setCelebration({ kind: "rank", title: `Promoted to ${ev.rankUp.to}`, body: "Your work has been noticed.", rank: ev.rankUp.to });
        sound.play("levelup");
      } else if (ev.levelUp) {
        setCelebration({ kind: "level", title: `Level ${ev.levelUp.to}!`, body: "Your expertise in world affairs is growing." });
        sound.play("levelup");
      }
    },
    [toast],
  );

  useEffect(() => {
    if (initial.events.coins > 0) toast({ kind: "coins", title: `Daily streak bonus`, body: `+${initial.events.coins} coins. Welcome back!`, icon: "🔥" });
    celebrate(initial.events);
  }, [initial, celebrate, toast]);

  const apply = useCallback(
    (u: PlayerUpdate) => {
      setMe((m) => ({ ...m, player: u.player }));
      celebrate(u.events);
    },
    [celebrate],
  );

  const run = useCallback(
    async <T extends PlayerUpdate>(p: Promise<T>): Promise<T | null> => {
      try {
        const r = await p;
        apply(r);
        return r;
      } catch (e) {
        const err = e as { message?: string; status?: number };
        if (err.status === 401) onLogout();
        toast({ kind: "error", title: err.message ?? "Something went wrong." });
        return null;
      }
    },
    [apply, toast, onLogout],
  );

  const refreshMission = useCallback(
    async (minutes?: number) => {
      try {
        const r = await backend.career({ action: "mission", ...(minutes ? { minutes } : {}) });
        setMe((m) => ({ ...m, player: r.player }));
        setChallenges((r.data.challenges as PublicChallenge[] | undefined) ?? []);
      } catch (e) {
        // offline or a hiccup: the rest of the game still works, and the next load tries again
        if (minutes) toast({ kind: "error", title: (e as Error).message ?? "Could not update your daily goal." });
      }
    },
    [backend, toast],
  );
  useEffect(() => {
    void refreshMission();
    // a tab left open overnight picks up the new day's mission
    const t = setInterval(() => void refreshMission(), 30 * 60_000);
    return () => clearInterval(t);
  }, [refreshMission]);

  const go = useCallback((s: Section) => {
    sound.play("click");
    window.location.hash = s === "map" ? "/map" : `/${s}`;
    shown.current = s;
    setSection(s);
  }, []);

  const eventsById = useMemo(() => new Map([...(news?.events ?? []), ...(news?.usEvents ?? [])].map((e) => [e.id, e])), [news]);
  const trends = useMemo(() => news?.trends ?? [], [news]);

  const value: Ctx = {
    backend,
    me,
    player: me.player,
    news,
    newsError,
    settings,
    setSettings,
    section,
    go,
    openEventId,
    openEvent: (id) => {
      if (id) sound.play("open");
      setOpenEventId(id);
    },
    countryId,
    openCountry: (id) => {
      setCountryId(id);
      if (id) {
        setFigureId(null);
        void run(backend.explore(id));
      }
    },
    figureId,
    openFigure: (id) => {
      setFigureId(id);
      if (id) {
        sound.play("open");
        void run(backend.viewFigure(id));
      }
    },
    focusCountry,
    usMode,
    setUsMode: (on) => {
      sound.play(on ? "open" : "click");
      setUsModeState(on);
      if (on) {
        setCountryId(null);
        setLensTrendId(null);
        if (section !== "map") go("map");
      }
    },
    flyToCountry: (id) => {
      setUsModeState(false);
      setFocusCountry({ id, nonce: Date.now() });
      if (section !== "map") go("map");
    },
    apply,
    run,
    toast,
    toasts,
    dismissToast: (id) => setToasts((ts) => ts.filter((t) => t.id !== id)),
    celebration,
    clearCelebration: () => setCelebration(null),
    eventsById,
    trends,
    lensTrendId,
    setLensTrend: (id) => {
      sound.play("click");
      setLensTrendId(id);
    },
    bigPictureId,
    openBigPicture: (id) => {
      if (id) sound.play("open");
      setBigPictureId(id);
    },
    bookId,
    openBook: (id) => {
      if (id) sound.play("page");
      setBookId(id);
    },
    logout: async () => {
      await backend.logout().catch(() => {});
      onLogout();
    },
    reloadNews,
    academyTab,
    openAcademy: (tab, lid) => {
      setAcademyTab(tab);
      if (lid !== undefined) setLessonId(lid);
      if (section !== "academy") go("academy");
    },
    lessonId,
    openLesson: (id) => {
      if (id) sound.play("open");
      setLessonId(id);
    },
    pendingChapter,
    playChapter: (id) => {
      setPendingChapter(id);
      if (id && section !== "story") go("story");
    },
    courses,
    loadCourses: () => {
      if (courses || coursesLoading.current) return;
      coursesLoading.current = true;
      backend
        .academy()
        .then((r) => setCourses(r.courses))
        .catch((e) => toast({ kind: "error", title: (e as Error).message ?? "Could not load the Academy." }))
        .finally(() => {
          coursesLoading.current = false;
        });
    },
    reportEventId,
    openReport: (id) => {
      if (id) sound.play("open");
      setReportEventId(id);
    },
    career: (a) => run(backend.career(a)),
    newsLesson,
    startNewsLesson: (eventId, depth, opts) => {
      sound.play("open");
      setNewsLesson({ eventId, depth, ...opts });
    },
    closeNewsLesson: () => setNewsLesson(null),
    missionOpen,
    openMission: (open) => {
      sound.play(open ? "open" : "close");
      setMissionOpen(open);
    },
    challenges,
    refreshMission,
  };
  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}
