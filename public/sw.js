// WorldPulse offline support: keeps the app shell, scripts, styles, fonts and map on the device
// so the game opens without a connection. API calls are never cached here (the app handles them).
const CACHE = "wp-offline-v1";
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/geo/world-50m.json", "/favicon.svg"]).catch(() => {})));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === "/") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put("/", copy));
          }
          return res;
        })
        .catch(() => caches.match("/", { ignoreSearch: true })),
    );
    return;
  }
  const immutable = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/geo/");
  const fromNet = () =>
    fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    });
  e.respondWith(
    immutable
      ? caches.match(req).then((hit) => hit || fromNet())
      : fromNet().catch(() => caches.match(req).then((hit) => hit || Response.error())),
  );
});
