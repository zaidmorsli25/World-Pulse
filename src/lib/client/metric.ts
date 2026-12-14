/** Adds 1 to an anonymous usage counter on the server. Never blocks and never throws. */
export function ping(name: "source_open" | "try_lesson_start" | "try_lesson_done" | "try_signup_click") {
  if (process.env.NEXT_PUBLIC_STANDALONE === "1" || typeof fetch === "undefined") return;
  void fetch("/api/metric", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }), keepalive: true }).catch(() => {});
}
