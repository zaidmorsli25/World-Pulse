/** Legacy single slot for a news run waiting for briefings (before runs were stored per runId). */
export const PENDING_RUN_KEY = "pending_news_run";
/** Each news run is stored under its own key, so overlapping scheduled runs do not invalidate each other. */
export const pendingRunKey = (runId: string) => `${PENDING_RUN_KEY}:${runId}`;
