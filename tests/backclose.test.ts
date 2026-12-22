import { describe, expect, it } from "vitest";
import { createBackClose } from "@/lib/client/backClose";

/** A tiny browser: a history stack, hash navigation and a manual Back button. */
function browser(hash = "#/map") {
  let entries: { state: unknown; hash: string }[] = [{ state: null, hash: "" }, { state: null, hash }];
  let at = 1;
  let onPop = () => {};
  const back = () => {
    at--;
    onPop();
  };
  const push = (state: unknown, h: string) => {
    entries = [...entries.slice(0, at + 1), { state, hash: h }];
    at++;
  };
  const win = {
    history: {
      get state() {
        return entries[at].state;
      },
      pushState: (state: unknown) => push(state, entries[at].hash),
      back,
    },
    location: {
      get hash() {
        return entries[at].hash;
      },
    },
    addEventListener: (_: "popstate", fn: () => void) => void (onPop = fn),
    setTimeout: (fn: () => void) => fn(),
  };
  const go = (h: string) => {
    push(null, h);
    onPop();
  };
  return { win, back, go, hash: () => entries[at].hash };
}

function setup() {
  const b = browser();
  const open: string[] = [];
  const bc = createBackClose(b.win, () => open.length, () => void open.pop());
  const show = (name: string) => {
    open.push(name);
    bc.ensureMarker();
  };
  return { ...b, open, show };
}

describe("Back button and open windows", () => {
  it("closes the open window and stays in the same section", () => {
    const t = setup();
    t.show("lesson");
    t.back();
    expect(t.open).toEqual([]);
    expect(t.hash()).toBe("#/map");
  });

  it("closes stacked windows one at a time", () => {
    const t = setup();
    t.show("briefing");
    t.show("photo");
    t.back();
    expect(t.open).toEqual(["briefing"]);
    t.back();
    expect(t.open).toEqual([]);
    expect(t.hash()).toBe("#/map");
  });

  it("wastes no press after a window was closed with its own button", () => {
    const t = setup();
    t.go("#/academy");
    t.show("lesson");
    t.open.pop();
    t.back();
    expect(t.hash()).toBe("#/map");
  });

  it("does not close a window when the game itself moves to another section", () => {
    const t = setup();
    t.show("crisis");
    t.go("#/story");
    expect(t.open).toEqual(["crisis"]);
  });
});
