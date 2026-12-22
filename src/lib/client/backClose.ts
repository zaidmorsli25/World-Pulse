/**
 * Makes the browser's (or phone's) Back button close the open window (a lesson, quiz, briefing or
 * crisis) instead of moving the page behind it or leaving the game.
 *
 * While a window is open, a marker entry with the same address sits on top of the browser history.
 * Pressing Back pops the marker, and we close the top window. If the window was closed another way,
 * the marker stays behind and the next Back steps over it, so no press is wasted.
 */
interface WindowLike {
  history: { state: unknown; pushState: (state: unknown, title: string) => void; back: () => void };
  location: { hash: string };
  addEventListener: (type: "popstate", fn: () => void) => void;
  setTimeout: (fn: () => void, ms: number) => unknown;
}

const isMarker = (state: unknown) => !!state && typeof state === "object" && (state as { wpWindow?: boolean }).wpWindow === true;

export function createBackClose(win: WindowLike, openCount: () => number, closeTop: () => void) {
  let onMarker = isMarker(win.history.state);
  let markerHash = win.location.hash;

  const ensureMarker = () => {
    if (!openCount()) return;
    if (!isMarker(win.history.state)) win.history.pushState({ wpWindow: true }, "");
    onMarker = true;
    markerHash = win.location.hash;
  };

  win.addEventListener("popstate", () => {
    const left = onMarker;
    onMarker = isMarker(win.history.state);
    if (onMarker) markerHash = win.location.hash;
    // Going to another section also fires popstate, but with a new address: only a Back press
    // leaves the marker for the entry below it, which has the same address.
    if (!left || onMarker || win.location.hash !== markerHash) return;
    if (!openCount()) return win.history.back();
    closeTop();
    // A window underneath (or one that chose to stay open) needs its own marker.
    win.setTimeout(ensureMarker, 100);
  });

  return { ensureMarker };
}
