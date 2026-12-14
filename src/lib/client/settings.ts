"use client";
import { useEffect, useState } from "react";
import { sound, type Ambience, type MusicTrack } from "./sound";

export interface Settings {
  sfxOn: boolean;
  musicOn: boolean;
  sfxVolume: number;
  musicVolume: number;
  musicTrack: MusicTrack;
  /** ambient soundscape; "room" follows the HQ room on screen */
  ambience: Ambience;
  ambienceVolume: number;
  motion: "system" | "reduced" | "full";
  showLabels: boolean;
  showGraticule: boolean;
  /** keep trend lines on the map without hovering a marker */
  trendLinesAlways: boolean;
  /** draw Headquarters rooms in real-time 3D (off = the lighter illustrated rooms) */
  rooms3d: boolean;
  /** text size step: 0 normal, 1 large, 2 larger (scales the whole interface) */
  textSize: 0 | 1 | 2;
  /** stronger text and outlines */
  highContrast: boolean;
  /** slow decorative movement on the map: ships, aircraft and clouds */
  mapLife: boolean;
}

export const DEFAULT_SETTINGS: Settings = { sfxOn: true, musicOn: false, sfxVolume: 0.6, musicVolume: 0.35, musicTrack: "strategy", ambience: "room", ambienceVolume: 0.5, motion: "system", showLabels: true, showGraticule: true, trendLinesAlways: false, rooms3d: true, textSize: 0, highContrast: false, mapLife: true };
const KEY = "worldpulse-settings";

/** Per-device preferences (audio, motion, map display). Stored in localStorage when available. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
    } catch {
      /* storage unavailable */
    }
  }, []);
  useEffect(() => {
    sound.configure(settings);
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
    const reduce = settings.motion === "reduced" || (settings.motion === "system" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    document.documentElement.classList.toggle("reduce-motion", !!reduce);
    document.documentElement.classList.toggle("high-contrast", !!settings.highContrast);
    document.documentElement.style.fontSize = settings.textSize === 2 ? "118.75%" : settings.textSize === 1 ? "109.375%" : "";
  }, [settings]);
  return [settings, (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }))] as const;
}

/** Read one saved setting without subscribing to changes. */
export function readSetting<K extends keyof Settings>(k: K): Settings[K] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = (JSON.parse(raw) as Partial<Settings>)[k];
      if (v !== undefined) return v as Settings[K];
    }
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_SETTINGS[k];
}

export function prefersReducedMotion(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("reduce-motion");
}
