"use client";

import { useSyncExternalStore } from "react";
import file from "@/data/cursor.json";

/**
 * The cursor's settings (PixelCursor's square, DitherTrail's trail), from data/cursor.json:
 * named presets, the one the site uses by default, and any page given its own. The dev
 * tools' Cursor trail drawer (components/dev/) edits them: its sliders change this tab's
 * cursor live (an override), and it writes the file through /api/cursor-config.
 */
export type CursorConfig = {
  /** The square, px. */
  size: number;
  /** The trail's width at the cursor, px; it tapers to nothing. */
  head: number;
  /** How long the trail lasts, ms. */
  life: number;
  /** The trail's pixel (the dither's grid), px. */
  cell: number;
  /** Whether there's a trail at all. */
  trail: boolean;
};

export type CursorFile = {
  /** The preset the site uses wherever a page has none of its own. */
  default: string;
  presets: Record<string, CursorConfig>;
  /** Route → preset name. */
  pages: Record<string, string>;
};

export const SAVED_FILE = file as CursorFile;
const FALLBACK: CursorConfig = { size: 12, head: 12, life: 320, cell: 2, trail: true };

export function resolveCursor(f: CursorFile, path: string): CursorConfig {
  return f.presets[f.pages[path] ?? f.default] ?? f.presets[f.default] ?? FALLBACK;
}

type State = { file: CursorFile; path: string; override: CursorConfig | null; config: CursorConfig };
let state: State = { file: SAVED_FILE, path: "/", override: null, config: resolveCursor(SAVED_FILE, "/") };
const listeners = new Set<() => void>();

function set(next: Partial<Omit<State, "config">>) {
  const merged = { ...state, ...next };
  state = { ...merged, config: merged.override ?? resolveCursor(merged.file, merged.path) };
  listeners.forEach((l) => l());
}

/** The settings showing now (the override, else the page's preset, else the default). */
export function getCursorConfig() {
  return state.config;
}
export function getCursorState() {
  return state;
}
/** Which page this is (PixelCursor keeps it current). */
export function setCursorPath(path: string) {
  if (path !== state.path) set({ path });
}
/** Live changes for this tab only; null goes back to what's saved. */
export function setCursorOverride(override: CursorConfig | null) {
  set({ override });
}
/** The file as last saved (after a write). */
export function setCursorFile(f: CursorFile) {
  set({ file: f });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const SERVER: State = state;

export function useCursorConfig() {
  return useSyncExternalStore(subscribe, () => state.config, () => SERVER.config);
}
export function useCursorState() {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}
