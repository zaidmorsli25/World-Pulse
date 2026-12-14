// Client-side API. The normal build talks to the Next.js API routes; the standalone demo build
// swaps in an in-browser backend (same game engine, progress saved in this browser only).
import type { PublicTrend } from "@/lib/trends";
import type { CareerAction } from "@/lib/game/careerActions";
import type { PublicCourse } from "@/lib/learn/types";
import type { AvatarConfig, GameEvents, NewsEvent, PlayerState, PublicQuiz } from "@/lib/types";

export interface Me {
  user: { username: string; email: string; createdAt: string };
  player: PlayerState;
  events: GameEvents;
  backend: "local" | "supabase" | "browser";
}
export interface NewsPayload {
  mode: "live" | "demo";
  updatedAt: string | null;
  events: NewsEvent[];
  /** U.S. Focus stories, shown only on the U.S. map (missing in demo builds) */
  usEvents?: NewsEvent[];
  /** Coins a perfect first attempt pays, per event id (computed server-side from the quiz). */
  maxCoins?: Record<string, number>;
  /** Per event id: questions in its quiz and the coins a Quick or Standard lesson can pay. */
  depths?: Record<string, { n: number; quick: number; standard: number }>;
  /** approved trends linking several stories (demo trends in demo mode) */
  trends?: PublicTrend[];
}
export interface PlayerUpdate {
  player: PlayerState;
  events: GameEvents;
}
export interface AnswerPayload {
  correct: boolean;
  answerIndex: number;
  explanation: string;
  context?: string;
  locked: boolean;
}
export interface CompletePayload extends PlayerUpdate {
  correct: number;
  total: number;
  perfect: boolean;
  firstCompletion: boolean;
  coins: number;
  xp: number;
  results: { correct: boolean; answerIndex: number }[];
}
export interface LedgerRow {
  id: string;
  kind: string;
  coins: number;
  xp: number;
  note: string;
  at: string;
}

export interface Backend {
  kind: "server" | "browser";
  me(): Promise<Me | null>;
  news(): Promise<NewsPayload>;
  /** stories that left the map in the last 30 days (read-only) */
  archive(): Promise<{ days: number; events: NewsEvent[] }>;
  signup(email: string, username: string, password: string): Promise<{ needsConfirmation: boolean }>;
  login(identifier: string, password: string): Promise<void>;
  logout(): Promise<void>;
  forgot(email: string): Promise<{ message: string; devLink?: string }>;
  reset(p: { token?: string; accessToken?: string }, password: string): Promise<void>;
  /** Log in with the token from the confirmation email link. */
  confirmEmail(accessToken: string): Promise<void>;
  /** Has the account this browser just created confirmed its email yet? Logs in when it has. */
  pendingSignup(): Promise<"none" | "waiting" | "confirmed">;
  startQuiz(quizId: string): Promise<{ quiz: PublicQuiz; resumed: (number | null)[] | null; player: PlayerState; replay: boolean }>;
  answer(quizId: string, index: number, choice: number): Promise<AnswerPayload>;
  completeQuiz(quizId: string): Promise<CompletePayload>;
  buy(itemId: string): Promise<PlayerUpdate>;
  equip(slot: string, itemId: string | null): Promise<PlayerUpdate>;
  explore(countryId: string): Promise<PlayerUpdate>;
  viewFigure(figureId: string): Promise<PlayerUpdate>;
  claimMission(missionId: string): Promise<PlayerUpdate>;
  updateAvatar(avatar: AvatarConfig): Promise<PlayerUpdate>;
  ledger(): Promise<LedgerRow[]>;
  followTrend(trendId: string, follow: boolean): Promise<PlayerUpdate>;
  trendQuiz(trendId: string, answers: Record<string, string>): Promise<TrendQuizPayload>;
  predict(trendId: string, predictionId: string, choice: number): Promise<PlayerUpdate>;
  claimPrediction(trendId: string, predictionId: string): Promise<PlayerUpdate>;
  /** Academy courses (lesson text and questions, no answer keys) */
  academy(): Promise<{ courses: PublicCourse[] }>;
  /** every analyst-career action: lessons, exercises, field reports, intel cards, drills, chests */
  career(a: CareerAction): Promise<CareerPayload>;
  /** friends, duels and private groups (online only) */
  social(a: SocialAction): Promise<CareerPayload>;
  /** everything the game stores about the player, as one object to download */
  exportData(): Promise<Record<string, unknown>>;
  /** permanently deletes the account; the password confirms it */
  deleteAccount(password: string): Promise<void>;
}

export type SocialAction =
  | { action: "overview" }
  | { action: "friend_add"; name: string }
  | { action: "friend_remove"; name: string }
  | { action: "duel_create"; name: string; topic: string }
  | { action: "duel_open"; id: string }
  | { action: "duel_answer"; id: string; index: number; choice: number }
  | { action: "group_create"; name: string }
  | { action: "group_join"; code: string }
  | { action: "group_leave"; code: string }
  | { action: "group_view"; code: string };

export interface CareerPayload extends PlayerUpdate {
  data: Record<string, unknown>;
}

export interface TrendQuizPayload extends PlayerUpdate {
  correct: number;
  total: number;
  coins: number;
  xp: number;
  results: { id: string; correct: boolean; answer: string; explanation: string }[];
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "x-wp-tz": String(-new Date().getTimezoneOffset()), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection.", 0, "network");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status, data.code ?? "error");
  return data as T;
}

export const httpBackend: Backend = {
  kind: "server",
  async me() {
    try {
      return await call<Me>("/api/me");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return null;
      throw e;
    }
  },
  news: () => call("/api/news"),
  archive: () => call("/api/news/archive"),
  signup: (email, username, password) => call("/api/auth/signup", { email, username, password }),
  login: async (identifier, password) => {
    await call("/api/auth/login", { identifier, password });
  },
  logout: async () => {
    await call("/api/auth/logout", {});
  },
  forgot: (email) => call("/api/auth/forgot", { email }),
  reset: async (p, password) => {
    await call("/api/auth/reset", { ...p, password });
  },
  confirmEmail: async (accessToken) => {
    await call("/api/auth/confirm", { accessToken });
  },
  pendingSignup: async () => (await call<{ status: "none" | "waiting" | "confirmed" }>("/api/auth/pending", {})).status,
  startQuiz: (quizId) => call("/api/quiz/start", { quizId }),
  answer: (quizId, index, choice) => call("/api/quiz/answer", { quizId, index, choice }),
  completeQuiz: (quizId) => call("/api/quiz/complete", { quizId }),
  buy: (itemId) => call("/api/shop/buy", { itemId }),
  equip: (slot, itemId) => call("/api/shop/equip", { slot, itemId }),
  followTrend: (trendId, follow) => call("/api/trends/follow", { trendId, follow }),
  trendQuiz: (trendId, answers) => call("/api/trends/quiz", { trendId, answers }),
  predict: (trendId, predictionId, choice) => call("/api/trends/predict", { trendId, predictionId, choice }),
  claimPrediction: (trendId, predictionId) => call("/api/trends/claim", { trendId, predictionId }),
  explore: (countryId) => call("/api/explore", { countryId }),
  viewFigure: (figureId) => call("/api/figures/view", { figureId }),
  claimMission: (missionId) => call("/api/missions/claim", { missionId }),
  updateAvatar: (avatar) => call("/api/profile/avatar", { avatar }),
  ledger: async () => (await call<{ entries: LedgerRow[] }>("/api/ledger")).entries,
  academy: () => call("/api/academy"),
  career: (a) => call("/api/career", a),
  social: (a) => call("/api/social", a),
  exportData: () => call("/api/account/export"),
  deleteAccount: async (password) => {
    await call("/api/account/delete", { password });
  },
};

let backendPromise: Promise<Backend> | null = null;
export function getBackend(): Promise<Backend> {
  if (!backendPromise) {
    backendPromise =
      process.env.NEXT_PUBLIC_STANDALONE === "1"
        ? import("./browserBackend").then((m) => m.browserBackend)
        : import("./offline").then((m) => {
            m.startOffline(httpBackend);
            return m.withOffline(httpBackend);
          });
  }
  return backendPromise;
}
