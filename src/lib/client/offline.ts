/**
 * Offline play. When the server can't be reached, the game keeps working from what this device
 * saved last time it was online: the briefings, the player's profile and the current quizzes
 * (with answer keys, from /api/offline/pack). Quizzes are played with the same game engine the
 * server uses, and each finished quiz is queued. When the connection comes back, the queue is
 * replayed through the normal quiz routes, so the server grades it and pays the real rewards.
 */
import { answerQuestion, bankQuiz, completeQuiz, isReplay, lessonQuestions, localNow, startQuiz } from "@/lib/game/engine";
import { buildExercises } from "@/lib/learn/newsLesson";
import type { LessonDepth, PlayerState, Quiz } from "@/lib/types";
import { ApiError, type Backend, type Me, type NewsPayload } from "./backend";

const K = { me: "wp-off-me", news: "wp-off-news", pack: "wp-off-pack", queue: "wp-off-queue", academy: "wp-off-academy" };
const SW_CACHE = "wp-offline-v1";

interface QueuedQuiz {
  quizId: string;
  /** whose quiz it is: another account on this device must not get it (missing in older queues) */
  user?: string;
  /** -1 or null marks a question not answered yet (a lesson banked in part) */
  answers: (number | null)[];
  at: string;
  /** set for a news lesson banked offline (Quick or Standard) instead of a whole quiz */
  bank?: { depth: LessonDepth; practice: string[] };
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: offline mode just has less to work with */
  }
}

const isNetwork = (e: unknown) => e instanceof ApiError && e.code === "network";
const offlineError = () => new ApiError("You're offline. This will work again once you're back online.", 0, "network");

function packQuiz(quizId: string): Quiz | null {
  return read<{ quizzes: Quiz[] }>(K.pack)?.quizzes.find((q) => q.id === quizId) ?? null;
}
function cachedPlayer(): PlayerState {
  const me = read<Me>(K.me);
  if (!me) throw offlineError();
  return me.player;
}
function savePlayer(player: PlayerState) {
  const me = read<Me>(K.me);
  if (me) write(K.me, { ...me, player });
}

export function pendingOfflineQuizzes(): number {
  return read<QueuedQuiz[]>(K.queue)?.length ?? 0;
}

async function refreshPack() {
  try {
    const res = await fetch("/api/offline/pack", { credentials: "same-origin" });
    if (res.ok) write(K.pack, await res.json());
  } catch {
    /* try again next time */
  }
}

/**
 * Whether a finished quiz that failed to send should stay queued. Lost connections, a signed-out
 * session, "too many requests" and server trouble all pass, so the quiz waits for the next try
 * (server trouble for up to 30 days). Any other answer, such as a retired quiz, is final.
 */
export function keepQueued(status: number, at: string, now = Date.now()): boolean {
  if (status === 0 || status === 401 || status === 429) return true;
  return status >= 500 && now - Date.parse(at) < 30 * 86400000;
}

let syncing = false;
/** Replays quizzes this account finished offline. Returns how many were sent. */
export async function syncOffline(http: Backend): Promise<number> {
  if (syncing) return 0;
  syncing = true;
  let sent = 0;
  try {
    if (!pendingOfflineQuizzes()) return 0;
    const me = await http.me().catch(() => null);
    if (!me) return 0; // signed out or no server: keep everything for later
    const mine = (read<QueuedQuiz[]>(K.queue) ?? []).filter((q) => !q.user || q.user === me.player.userId);
    for (const item of mine) {
      try {
        await http.startQuiz(item.quizId);
        for (let i = 0; i < item.answers.length; i++) {
          const a = item.answers[i];
          if (a !== null && a >= 0) await http.answer(item.quizId, i, a);
        }
        if (item.bank) await http.career({ action: "news_bank", quizId: item.quizId, depth: item.bank.depth, practice: item.bank.practice });
        else await http.completeQuiz(item.quizId);
        sent++;
      } catch (e) {
        const status = e instanceof ApiError ? e.status : 500;
        if (keepQueued(status, item.at)) {
          if (status >= 500) continue; // perhaps only this quiz fails: still try the others
          break;
        }
      }
      write(K.queue, (read<QueuedQuiz[]>(K.queue) ?? []).filter((q) => !(q.quizId === item.quizId && q.at === item.at)));
    }
  } finally {
    syncing = false;
  }
  return sent;
}

/** Wraps the server backend so reading and quizzes keep working with no connection. */
export function withOffline(http: Backend): Backend {
  // Quizzes started while offline keep their local state here until they're finished.
  const local = new Map<string, PlayerState>();

  return {
    ...http,
    async me() {
      try {
        const me = await http.me();
        if (me) {
          write(K.me, me);
          void refreshPack();
        }
        return me;
      } catch (e) {
        const cached = isNetwork(e) ? read<Me>(K.me) : null;
        if (cached) return cached;
        throw e;
      }
    },
    async academy() {
      try {
        const a = await http.academy();
        write(K.academy, a);
        return a;
      } catch (e) {
        const cached = isNetwork(e) ? read<Awaited<ReturnType<Backend["academy"]>>>(K.academy) : null;
        if (cached) return cached;
        throw e;
      }
    },
    async news() {
      try {
        const n = await http.news();
        write(K.news, n);
        return n;
      } catch (e) {
        const cached = isNetwork(e) ? read<NewsPayload>(K.news) : null;
        if (cached) return cached;
        throw e;
      }
    },
    async startQuiz(quizId) {
      try {
        const r = await http.startQuiz(quizId);
        local.delete(quizId);
        return r;
      } catch (e) {
        const quiz = isNetwork(e) ? packQuiz(quizId) : null;
        if (!quiz) throw isNetwork(e) ? new ApiError("This quiz wasn't saved for offline play. Open it once while online.", 0, "network") : e;
        const p = local.get(quizId) ?? cachedPlayer();
        const res = startQuiz(p, quiz, localNow());
        local.set(quizId, res.state);
        const pub = {
          id: quiz.id,
          eventId: quiz.eventId,
          questions: quiz.questions.map(({ id, type, prompt, choices, countryIds, figureIds, skill }) => ({ id, type, prompt, choices, countryIds, figureIds, skill: skill ?? "recall" })),
        };
        return { quiz: pub, resumed: res.resumed, player: res.state, replay: isReplay(res.state, quiz.id) };
      }
    },
    async answer(quizId, index, choice) {
      const p = local.get(quizId);
      const quiz = p ? packQuiz(quizId) : null;
      if (!p || !quiz) return http.answer(quizId, index, choice);
      const r = answerQuestion(p, quiz, index, choice, localNow());
      local.set(quizId, r.state);
      return { correct: r.correct, answerIndex: r.answerIndex, explanation: r.explanation, context: r.context, locked: r.locked };
    },
    async completeQuiz(quizId) {
      const p = local.get(quizId);
      const quiz = p ? packQuiz(quizId) : null;
      if (!p || !quiz) return http.completeQuiz(quizId);
      const answers = (p.pendingQuiz?.answers ?? []) as number[];
      const r = completeQuiz(p, quiz, quiz.category, localNow());
      local.delete(quizId);
      savePlayer(r.state);
      write(K.queue, [...(read<QueuedQuiz[]>(K.queue) ?? []), { quizId, user: r.state.userId, answers, at: new Date().toISOString() }]);
      return {
        player: r.state,
        events: r.events,
        correct: r.correct,
        total: r.total,
        perfect: r.perfect,
        firstCompletion: r.firstCompletion,
        coins: r.attempt.coins,
        xp: r.attempt.xp,
        results: r.results,
      };
    },
    async career(a) {
      // a news lesson started offline is banked on this device and replayed to the server later
      const p = a.action === "news_bank" ? local.get(a.quizId) : undefined;
      const quiz = p && a.action === "news_bank" ? packQuiz(a.quizId) : null;
      if (a.action !== "news_bank" || !p || !quiz) return http.career(a);
      const event = read<NewsPayload>(K.news)?.events.find((e) => e.id === quiz.eventId);
      const practice = a.practice ?? [];
      const r = bankQuiz(p, quiz, quiz.category, localNow(), event, {
        need: lessonQuestions(quiz, a.depth),
        depth: a.depth,
        practice: event ? { valid: buildExercises(event).map((x) => x.id), right: practice } : undefined,
      });
      local.delete(a.quizId);
      savePlayer(r.state);
      const answers = r.state.quizRecords[quiz.id]?.answers ?? (p.pendingQuiz?.answers as (number | null)[]) ?? [];
      const queue = (read<QueuedQuiz[]>(K.queue) ?? []).filter((q) => q.quizId !== a.quizId || (q.user && q.user !== r.state.userId));
      write(K.queue, [...queue, { quizId: a.quizId, user: r.state.userId, answers, at: new Date().toISOString(), bank: r.done ? undefined : { depth: a.depth, practice } }]);
      return { player: r.state, events: r.events, data: { correct: r.correct, total: r.total, perfect: r.perfect, firstCompletion: r.firstCompletion, coins: r.attempt.coins, xp: r.attempt.xp, results: r.results, done: r.done, practiceXp: r.practiceXp } };
    },
  };
}

/** Registers the service worker, saves this page's files for offline use, and syncs on reconnect. */
export function startOffline(http: Backend) {
  if (typeof window === "undefined") return;
  const sync = () =>
    syncOffline(http).then((n) => {
      if (n > 0) window.location.reload();
    });
  window.addEventListener("online", () => void sync());
  if (navigator.onLine && pendingOfflineQuizzes() > 0) void sync();
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .register("/sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(async () => {
      if (!navigator.onLine || !("caches" in window)) return;
      // Make sure every file this page loaded is in the offline cache, even ones fetched
      // before the service worker took control.
      const urls = new Set<string>(["/", "/geo/world-50m.json", "/geo/us-states-10m.json", "/favicon.svg"]);
      for (const entry of performance.getEntriesByType("resource")) {
        const u = new URL(entry.name, location.href);
        if (u.origin === location.origin && !u.pathname.startsWith("/api/")) urls.add(u.pathname + u.search);
      }
      document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>("script[src], link[href]").forEach((el) => {
        const u = new URL((el as HTMLScriptElement).src || (el as HTMLLinkElement).href, location.href);
        if (u.origin === location.origin && !u.pathname.startsWith("/api/")) urls.add(u.pathname + u.search);
      });
      const cache = await caches.open(SW_CACHE);
      await Promise.all([...urls].map(async (u) => ((await cache.match(u)) ? null : cache.add(u).catch(() => null))));
    })
    .catch(() => {});
}
