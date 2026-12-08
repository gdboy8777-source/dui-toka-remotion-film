import { compile } from "../engine/compile";
import type { Timeline } from "../engine/compile";
import cues from "./cues.json";
import { CHAPTERS, story } from "./script";
import type { Chapter } from "./script";

export const SEED = 7;
export const FPS = cues.fps;
export const TOTAL_FRAMES = cues.total;

export interface Built {
  c: Chapter;
  from: number;
  to: number;
  tl: Timeline;
}

let cache: Built[] | null = null;

/** compile every chapter against the real narration cues (cached – compile is deterministic) */
export function buildChapters(): Built[] {
  if (cache) return cache;
  cache = CHAPTERS.map((c, i) => {
    const meta = cues.chapters[i];
    const items = cues.items.slice(meta.first, meta.first + meta.count).map((it) => ({ start: it.start - meta.from, end: it.end - meta.from }));
    const len = meta.to - meta.from;
    const tl = compile(story(c), SEED, { audio: { cues: items, durationFrames: len, src: "" } });
    return { c, from: meta.from, to: meta.to, tl };
  });
  return cache;
}
