/**
 * fetch for the Supabase client that retries a request when the connection drops before any answer
 * arrives (HTTP/2 GOAWAY, reset socket, DNS hiccup) or the gateway answers 502/503/504.
 *
 * supabase-js only retries reads by itself. Every write the server makes is safe to send twice
 * (upserts by id, deletes and updates by filter; the news lock insert checks its own token), so
 * writes are retried too. A retry goes out on a fresh request, which opens a new connection once
 * the old HTTP/2 session has been closed.
 */
type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const RETRY_STATUS = new Set([502, 503, 504]);

export function makeRetryingFetch(
  base: FetchLike = (...a) => fetch(...a),
  opts: { retries?: number; delays?: number[]; log?: (msg: string) => void } = {},
): FetchLike {
  const retries = opts.retries ?? 4;
  const delays = opts.delays ?? [300, 1000, 2500, 5000];
  const log = opts.log ?? ((m: string) => console.warn(m));
  return async (input, init) => {
    for (let attempt = 0; ; attempt++) {
      const last = attempt >= retries;
      try {
        const res = await base(input, init);
        if (last || !RETRY_STATUS.has(res.status)) return res;
        await res.body?.cancel().catch(() => {});
        log(`[store] Supabase answered ${res.status}; retry ${attempt + 1}/${retries}`);
      } catch (e) {
        if (last || init?.signal?.aborted || isAbort(e)) throw e;
        log(`[store] Supabase connection dropped (${describe(e)}); retry ${attempt + 1}/${retries}`);
      }
      await new Promise((r) => setTimeout(r, delays[Math.min(attempt, delays.length - 1)]));
    }
  };
}

const isAbort = (e: unknown) => {
  const x = e as { name?: string; code?: string } | null;
  return x?.name === "AbortError" || x?.code === "ABORT_ERR";
};

const describe = (e: unknown) => {
  const x = e as { message?: string; code?: string; cause?: { code?: string; message?: string } } | null;
  return [x?.cause?.code ?? x?.code, x?.cause?.message ?? x?.message].filter(Boolean).join(" ") || String(e);
};
