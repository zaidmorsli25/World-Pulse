import { NextResponse, type NextRequest } from "next/server";
import { GAME_OFFLINE, OFFLINE_PAGE, OPEN_WHILE_OFFLINE, RETIRE_SERVICE_WORKER } from "@/lib/offline-switch";

// Runs before every request, static files included. Does nothing unless the game is switched offline.
export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (!GAME_OFFLINE || path === OPEN_WHILE_OFFLINE) return NextResponse.next();
  const headers = { "Cache-Control": "no-store" };
  if (path === "/sw.js") {
    return new NextResponse(RETIRE_SERVICE_WORKER, { headers: { ...headers, "Content-Type": "text/javascript; charset=utf-8" } });
  }
  if (path.startsWith("/api/")) {
    return NextResponse.json({ error: "WorldPulse is offline for now. Your progress is saved." }, { status: 503, headers });
  }
  return new NextResponse(OFFLINE_PAGE, { status: 503, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}

export const config = { matcher: ["/", "/:path*"] };
