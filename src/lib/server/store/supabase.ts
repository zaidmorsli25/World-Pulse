/**
 * Supabase (PostgreSQL) store. Used when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.
 * Runs only on the server with the service-role key; the key is never sent to the browser.
 * Player state is loaded and saved through the wp_load_player / wp_save_player SQL functions
 * (see supabase/migrations/0001_worldpulse.sql) so each save is a single transaction.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { LedgerEntry, NewsEvent, PlayerState, Quiz, QuizAttempt } from "@/lib/types";
import { makeRetryingFetch } from "./retryFetch";
import { ConflictError, type LiveNews, type Store, type StoredArticle, type UserRecord } from "./types";

export class SupabaseStore implements Store {
  kind = "supabase" as const;
  readonly db: SupabaseClient;

  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: makeRetryingFetch() },
    });
  }

  private async userFromProfile(row: { id: string; username: string; created_at: string } | null): Promise<UserRecord | null> {
    if (!row) return null;
    const { data } = await this.db.auth.admin.getUserById(row.id);
    return { id: row.id, username: row.username, email: data.user?.email ?? "", passwordHash: null, createdAt: row.created_at };
  }

  async findUserByEmail(email: string) {
    // Supabase Auth owns emails; look the user up through the admin API.
    const { data, error } = await this.db.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) throw error;
    const u = data.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
    if (!u) return null;
    const { data: prof } = await this.db.from("profiles").select("id, username, created_at").eq("id", u.id).maybeSingle();
    return prof ? { id: u.id, email: u.email ?? email, username: prof.username, passwordHash: null, createdAt: prof.created_at } : null;
  }
  async findUserByUsername(username: string) {
    const { data, error } = await this.db.from("profiles").select("id, username, created_at").ilike("username", username).maybeSingle();
    if (error) throw error;
    return this.userFromProfile(data);
  }
  async getUser(id: string) {
    const { data } = await this.db.from("profiles").select("id, username, created_at").eq("id", id).maybeSingle();
    return this.userFromProfile(data);
  }
  async createUser() {
    // Users are created by Supabase Auth (see auth.ts); the profile row is created on first save.
  }
  async deleteUser(userId: string) {
    // every player table hangs off profiles, and profiles off auth.users, with "on delete cascade"
    const { error } = await this.db.auth.admin.deleteUser(userId);
    if (error) throw error;
    await this.db.from("profiles").delete().eq("id", userId);
  }
  async setPasswordHash() {
    throw new Error("Passwords are managed by Supabase Auth.");
  }
  async saveResetToken(tokenHash: string, userId: string, expiresAt: string) {
    await this.db.from("password_reset_tokens").upsert({ token_hash: tokenHash, user_id: userId, expires_at: expiresAt });
  }
  async takeResetToken(tokenHash: string) {
    const { data } = await this.db.from("password_reset_tokens").delete().eq("token_hash", tokenHash).select().maybeSingle();
    return data && Date.parse(data.expires_at) > Date.now() ? (data.user_id as string) : null;
  }

  async loadPlayer(userId: string) {
    const { data, error } = await this.db.rpc("wp_load_player", { p_user: userId });
    if (error) throw error;
    const p = (data as PlayerState | null) ?? null;
    // Trend books and the analyst career ride along inside the stats JSON column (no schema change needed).
    if (p?.stats) {
      const { trendBooks, career, ...stats } = p.stats as PlayerState["stats"] & { trendBooks?: PlayerState["trendBooks"]; career?: PlayerState["career"] };
      const out: PlayerState = { ...p, stats };
      if (trendBooks) out.trendBooks = trendBooks;
      if (career) out.career = career;
      return out;
    }
    return p;
  }
  async savePlayer(state: PlayerState, expectedVersion: number, ledger: LedgerEntry[], attempt?: QuizAttempt) {
    const { trendBooks, career, ...rest } = state;
    const row = { ...rest, stats: { ...rest.stats, ...(trendBooks ? { trendBooks } : {}), ...(career ? { career } : {}) } };
    const { data, error } = await this.db.rpc("wp_save_player", { p_state: row, p_expected: expectedVersion, p_ledger: ledger, p_attempt: attempt ?? null });
    if (error) throw error;
    if (data !== true) throw new ConflictError();
  }
  async listLedger(userId: string, limit: number): Promise<LedgerEntry[]> {
    const { data } = await this.db.from("currency_transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(limit);
    return (data ?? []).map((r) => ({ id: r.id, userId, kind: r.kind, coins: r.coins, xp: 0, ref: r.ref, note: r.note, at: r.created_at }));
  }

  async getLiveNews(): Promise<LiveNews | null> {
    const { data: events, error } = await this.db.from("news_events").select("*, event_sources(*)").eq("active", true).eq("is_demo", false).order("importance_score", { ascending: false }).limit(200);
    if (error) throw error;
    if (!events?.length) return null;
    const { data: meta } = await this.db.from("app_meta").select("value").eq("key", "news_updated_at").maybeSingle();
    return this.toNews(events, (meta?.value as string) ?? null);
  }

  async getDroppedNews(sinceIso: string): Promise<LiveNews> {
    const { data: events, error } = await this.db.from("news_events").select("*, event_sources(*)").eq("active", false).eq("is_demo", false).gte("updated_at", sinceIso).order("updated_at", { ascending: false }).limit(200);
    if (error) throw error;
    return this.toNews(events ?? [], null);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async toNews(events: any[], updatedAt: string | null): Promise<LiveNews> {
    const quizIds = events.map((e) => e.quiz_id).filter(Boolean);
    const { data: qs } = quizIds.length ? await this.db.from("quizzes").select("*, quiz_questions(*)").in("id", quizIds) : { data: [] };
    return {
      updatedAt,
      events: events.map(
        (e): NewsEvent => ({
          id: e.id,
          title: e.title,
          category: e.category,
          countries: e.countries,
          figures: e.figures,
          location: { lat: e.lat, lng: e.lng },
          region: e.region,
          eventDate: e.event_date,
          updatedAt: e.updated_at,
          importance: { score: e.importance_score, tier: e.importance_tier, breakdown: e.importance_breakdown },
          isDemo: false,
          briefing: e.briefing,
          sources: (e.event_sources ?? []).map((s: Record<string, string>) => ({ id: baseSourceId(s.id), publication: s.publication, headline: s.headline, url: s.url, publishedAt: s.published_at })),
          quizId: e.quiz_id,
        }),
      ),
      quizzes: (qs ?? []).map(
        (q): Quiz => ({
          id: q.id,
          eventId: q.event_id,
          category: q.category,
          questions: [...(q.quiz_questions ?? [])]
            .sort((a: { position: number }, b: { position: number }) => a.position - b.position)
            .map((x: Record<string, unknown>) => ({
              id: x.id as string,
              type: x.type as Quiz["questions"][number]["type"],
              prompt: x.prompt as string,
              choices: x.choices as string[],
              answerIndex: x.answer_index as number,
              explanation: x.explanation as string,
              context: (x.context as string) ?? undefined,
              countryIds: (x.country_ids as string[]) ?? undefined,
              figureIds: (x.figure_ids as string[]) ?? undefined,
              evidence: x.evidence as string,
            })),
        }),
      ),
    };
  }

  async saveLiveNews(news: LiveNews, articles: StoredArticle[]) {
    const db = this.db;
    // Writes go out in a handful of batched requests rather than several per story: a save used to
    // send ~250 requests over one HTTP/2 session, and Supabase's edge closed it (GOAWAY) partway.
    if (articles.length) {
      const row = (a: StoredArticle) => ({ id: a.id, publication: a.publication, headline: a.headline, url: a.url, feed_summary: a.summary, published_at: a.publishedAt, feed: a.feed, event_id: a.eventId, fetched_at: a.fetchedAt });
      for (const part of chunks(articles, ROW_BATCH)) {
        const { error } = await db.from("news_articles").upsert(part.map(row), { onConflict: "url", ignoreDuplicates: true });
        if (error?.code === "23514") {
          // The database still has the original six-outlet check (migration 0002 not run yet). The
          // article archive is not needed to show the news, so keep the older outlets' rows and go on.
          console.warn("[store] news_articles rejected a newer outlet; run supabase/migrations/0002_more_outlets.sql");
          const legacy = part.filter((a) => LEGACY_OUTLETS.has(a.publication));
          if (!legacy.length) continue;
          const { error: retry } = await db.from("news_articles").upsert(legacy.map(row), { onConflict: "url", ignoreDuplicates: true });
          if (retry) throw retry;
        } else if (error) throw error;
      }
    }
    // Write the new set first and only then take off the stories that left it, so a reader (or an
    // overlapping news run) never sees a half-empty map in between. Sources and quiz questions are
    // upserted by id and stale rows removed afterwards, for the same reason.
    const eventRows = news.events.map((e) => ({
      id: e.id, title: e.title, category: e.category, countries: e.countries, figures: e.figures, lat: e.location.lat, lng: e.location.lng,
      region: e.region, event_date: e.eventDate, updated_at: e.updatedAt, importance_score: e.importance.score, importance_tier: e.importance.tier,
      importance_breakdown: e.importance.breakdown, briefing: e.briefing, is_demo: false, quiz_id: e.quizId, active: true,
    }));
    for (const part of chunks(uniqueById(eventRows), ROW_BATCH)) {
      const { error } = await db.from("news_events").upsert(part);
      if (error) throw error;
    }
    const sourceRows = news.events.flatMap((e) => e.sources.map((s) => ({ id: sourceRowId(e.id, s.id), event_id: e.id, publication: s.publication, headline: s.headline, url: s.url, published_at: s.publishedAt })));
    for (const part of chunks(uniqueById(sourceRows), ROW_BATCH)) {
      const { error } = await db.from("event_sources").upsert(part);
      if (error) throw error;
    }
    await this.deleteStale("event_sources", "event_id", news.events.map((e) => ({ parent: e.id, ids: e.sources.map((s) => sourceRowId(e.id, s.id)) })));

    const now = new Date().toISOString();
    for (const part of chunks(uniqueById(news.quizzes), ROW_BATCH)) {
      const { error } = await db.from("quizzes").upsert(part.map((q) => ({ id: q.id, event_id: q.eventId, category: q.category, validated_at: now })));
      if (error) throw error;
    }
    const questionRows = news.quizzes.flatMap((q) => q.questions.map((x, i) => ({
      id: x.id, quiz_id: q.id, position: i, type: x.type, prompt: x.prompt, choices: x.choices, answer_index: x.answerIndex,
      explanation: x.explanation, context: x.context ?? null, country_ids: x.countryIds ?? null, figure_ids: x.figureIds ?? null, evidence: x.evidence,
    })));
    for (const part of chunks(uniqueById(questionRows), ROW_BATCH)) {
      const { error } = await db.from("quiz_questions").upsert(part);
      if (error) throw error;
    }
    await this.deleteStale("quiz_questions", "quiz_id", news.quizzes.map((q) => ({ parent: q.id, ids: q.questions.map((x) => x.id) })));

    const liveIds = news.events.map((e) => e.id);
    const { error: off } = await db.from("news_events").update({ active: false }).eq("is_demo", false).eq("active", true).not("id", "in", inList(liveIds));
    if (off) throw off;
    const { error: meta } = await db.from("app_meta").upsert({ key: "news_updated_at", value: news.updatedAt, updated_at: new Date().toISOString() });
    if (meta) throw meta;
  }

  /** Removes child rows (sources, questions) of the given parents that are not in their new id lists, a few parents per request. */
  private async deleteStale(table: string, parentCol: string, groups: { parent: string; ids: string[] }[]) {
    for (const part of urlSizedChunks(groups)) {
      const { error } = await this.db.from(table).delete().in(parentCol, part.map((g) => g.parent)).not("id", "in", inList(part.flatMap((g) => g.ids)));
      if (error) throw error;
    }
  }

  async getMeta<T = unknown>(key: string): Promise<T | null> {
    const { data, error } = await this.db.from("app_meta").select("value").eq("key", key).maybeSingle();
    if (error) throw error;
    return (data?.value as T) ?? null;
  }
  async setMeta(key: string, value: unknown) {
    const { error } = value === null
      ? await this.db.from("app_meta").delete().eq("key", key)
      : await this.db.from("app_meta").upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  async deleteMetaOlderThan(prefix: string, beforeIso: string) {
    const { error } = await this.db.from("app_meta").delete().like("key", `${prefix}%`).lt("updated_at", beforeIso);
    if (error) throw error;
  }

  async withNewsLock<T>(fn: () => Promise<T>): Promise<T> {
    const key = "news_write_lock";
    const token = crypto.randomUUID();
    const deadline = Date.now() + LOCK_WAIT_MS;
    for (;;) {
      // A lock left behind by a run that was killed before it could release it expires after LOCK_TTL_MS.
      await this.db.from("app_meta").delete().eq("key", key).lt("updated_at", new Date(Date.now() - LOCK_TTL_MS).toISOString());
      const { error } = await this.db.from("app_meta").insert({ key, value: { token }, updated_at: new Date().toISOString() });
      if (!error) break;
      if (error.code !== "23505") throw error;
      // The insert may have landed and only its answer been lost; a retry then hits our own row.
      const held = await this.getMeta<{ token?: string }>(key).catch(() => null);
      if (held?.token === token) break;
      if (Date.now() > deadline) throw new Error("Another news run is still saving. Try again in a minute.");
      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 1000));
    }
    try {
      return await fn();
    } finally {
      // supabase-js reports a failed request as a returned error, not a throw, so check it: a lock
      // that silently stays behind blocks every run until it expires.
      for (let i = 0; i < 3; i++) {
        const { error } = await this.db.from("app_meta").delete().eq("key", key).eq("value->>token", token);
        if (!error) break;
        console.error(`[store] could not release the news lock (try ${i + 1}/3)`, error.message);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  }
}

/** How long a news save may hold the write lock before others may take it over. A save takes a few
 *  seconds; this only matters when a run is killed mid-save (publish has a 120s limit). */
const LOCK_TTL_MS = 90_000;
/** How long a run waits for another run's save to finish. */
const LOCK_WAIT_MS = 60_000;
/** Rows per upsert request. */
const ROW_BATCH = 200;
/** Most parents per stale-child delete, and most characters of ids in its URL. */
const DELETE_BATCH = 10;
const DELETE_URL_CHARS = 4000;
const LEGACY_OUTLETS = new Set(["Bloomberg", "BBC News", "The Wall Street Journal", "Reuters", "NPR", "The New York Times"]);

const chunks = <T,>(items: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
};
/** Groups parents so each delete's id list stays well under URL length limits. */
const urlSizedChunks = (groups: { parent: string; ids: string[] }[]) => {
  const out: { parent: string; ids: string[] }[][] = [];
  let cur: typeof groups = [];
  let size = 0;
  for (const g of groups) {
    const n = g.parent.length + g.ids.reduce((t, id) => t + id.length + 3, 0);
    if (cur.length && (cur.length >= DELETE_BATCH || size + n > DELETE_URL_CHARS)) {
      out.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(g);
    size += n;
  }
  if (cur.length) out.push(cur);
  return out;
};

/**
 * Source rows are stored as `${eventId}:${sourceId}`. Reads used to hand that row id back as the
 * source id, so each save prefixed it again (ids reached ~1,500 characters). Source ids never
 * contain ":", so the part after the last ":" is the real one, on read and on write.
 */
const baseSourceId = (id: string) => id.slice(id.lastIndexOf(":") + 1) || id;
const sourceRowId = (eventId: string, sourceId: string) => `${eventId}:${baseSourceId(sourceId)}`;

/** One upsert may not touch the same row twice, so keep the last row for each id. */
const uniqueById = <T extends { id: string }>(rows: T[]): T[] => [...new Map(rows.map((r) => [r.id, r])).values()];

/** PostgREST `in` list for `.not("id", "in", ...)`; ids are our own ev-/quiz ids (no quotes or commas). */
const inList = (ids: string[]) => `(${(ids.length ? ids : ["__none__"]).map((id) => `"${id.replace(/"/g, "")}"`).join(",")})`;
