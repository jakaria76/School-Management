"use client";

import { useEffect, useRef, useState } from "react";

/** A line counts as begun a moment before its first word, so it is in its place when the word comes. */
export const LEAD = 0.3;

const NONE: number[] = [];

/**
 * Follows a recording word by word. `times` holds, for each line, the second at which each of its words begins.
 * `cuts` are other moments to follow, such as when the pictures change.
 * The sound stops when its section leaves the screen or when another recording that can be heard starts.
 */
export function useVoice<E extends HTMLMediaElement = HTMLAudioElement>(times: readonly (readonly number[])[], inView: boolean, cuts: readonly number[] = NONE) {
  const audio = useRef<E>(null);
  const [singing, setSinging] = useState(false);
  const [at, setAt] = useState({ line: 0, word: -1, cut: 0 });

  useEffect(() => {
    if (!inView) audio.current!.pause();
  }, [inView]);

  useEffect(() => {
    const other = (e: Event) => {
      if (e.target !== audio.current && !(e.target as HTMLMediaElement).muted) audio.current!.pause();
    };
    document.addEventListener("play", other, true);
    return () => document.removeEventListener("play", other, true);
  }, []);

  useEffect(() => {
    if (!singing) return;
    let frame = 0;
    const follow = () => {
      const now = audio.current!.currentTime;
      const line = Math.max(0, times.findLastIndex((words) => words[0] - LEAD <= now));
      const word = times[line].findLastIndex((start) => start <= now);
      const cut = cuts.findLastIndex((start) => start <= now);
      setAt((old) => (old.line === line && old.word === word && old.cut === cut ? old : { line, word, cut }));
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [singing, times, cuts]);

  const play = () => audio.current!.play().catch(() => setSinging(false));
  return {
    singing,
    at,
    play,
    toggle: () => (singing ? audio.current!.pause() : play()),
    /** Takes the recording to the start of a line; the first line has whatever comes before it. */
    seek: (line: number) => {
      const start = line ? times[line][0] - LEAD / 2 : 0;
      audio.current!.currentTime = start;
      setAt({ line, word: -1, cut: cuts.findLastIndex((cut) => cut <= start) });
    },
    sound: { ref: audio, preload: "none" as const, onPlay: () => setSinging(true), onPause: () => setSinging(false) },
  };
}

/** How long the marker takes to cross a word: until the next one begins, but not through a long pause. */
export const crossing = (words: readonly number[], word: number) => Math.min((words[word + 1] ?? Infinity) - words[word], 1.1);
