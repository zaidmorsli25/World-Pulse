// The switch that takes the whole game offline without deleting anything.
//
//   true  = visitors only see the "WorldPulse is offline" page; every page and API call is refused.
//   false = the game runs as normal.
//
// To bring the game back: set this to false, remove the daily "crons" entry from vercel.json
// (it only keeps the database awake while nobody plays), and deploy to main.
export const GAME_OFFLINE: boolean = true;

/** Still answers while the game is offline: a status check with no player data. */
export const OPEN_WHILE_OFFLINE = "/api/health";

export const OFFLINE_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>WorldPulse is offline</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08111f;color:#e8eef8;font:18px/1.5 system-ui,sans-serif}
main{padding:24px;max-width:440px;text-align:center}
h1{margin:0 0 12px;font-size:30px;line-height:1.2}
p{margin:0;color:#b4c2d8}
</style>
</head>
<body><main><h1>WorldPulse is offline</h1><p>The game has been taken down for now. Player accounts and progress are saved.</p></main></body>
</html>`;

/**
 * Served as /sw.js while offline. Returning players have a service worker that keeps a playable copy
 * of the game on their device; this replaces it, clears that copy and removes itself. Progress kept in
 * localStorage is left alone, and the normal service worker registers again when the game returns.
 */
export const RETIRE_SERVICE_WORKER = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) await caches.delete(key);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url).catch(() => {});
})()));
`;
