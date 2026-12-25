export type Section = "map" | "briefing" | "story" | "play" | "academy" | "reading" | "figures" | "hq" | "shop" | "achievements" | "profile" | "settings";
export const SECTIONS: Section[] = ["map", "briefing", "story", "play", "academy", "reading", "figures", "hq", "shop", "achievements", "profile", "settings"];

/** The section an address like "#/academy" points to; anything unknown is the map. */
export function sectionFromHash(hash: string): Section {
  const h = hash.replace(/^#\/?/, "").split("?")[0];
  return (SECTIONS as string[]).includes(h) ? (h as Section) : "map";
}
