"use client";
// A 3D studio render of an item, with the flat drawing shown until the render is ready. The 3D
// engine is loaded on first use, so it never slows down the first page load.
import { useEffect, useState } from "react";
import type { ShopItem } from "@/lib/game/catalog";

export const THUMB_SLOTS = new Set(["display", "globe", "pet", "lamp", "plant", "desk", "flag"]);

const done = new Map<string, string>();
let mod: Promise<typeof import("./thumbs")> | null = null;

export function Thumb3D({ item, size, fallback }: { item: ShopItem; size: number; fallback: React.ReactNode }) {
  const [url, setUrl] = useState<string | null>(() => done.get(item.id) ?? null);
  useEffect(() => {
    let alive = true;
    const hit = done.get(item.id);
    setUrl(hit ?? null);
    if (!hit) {
      mod ??= import("./thumbs");
      mod
        .then((m) => m.itemThumb(item))
        .then((u) => {
          if (u) done.set(item.id, u);
          if (alive) setUrl(u);
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [item]);
  if (!url) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} width={size} height={size} alt="" draggable={false} className="pointer-events-none select-none object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.18)]" style={{ width: size, height: size }} />;
}
