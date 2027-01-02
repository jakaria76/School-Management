"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Goes through the stops once by itself when the box first comes into view, and leaves it to the visitor
 * as soon as they touch it. With reduced motion it stays at the start. Stops must not be made anew on each render.
 */
export function useTour(stops: readonly number[], start: number, every: number) {
  const [at, setAt] = useState(start);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (touched || !box.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timers = stops.map((stop, n) => window.setTimeout(() => setAt(stop), every * (n + 1)));
    }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => { observer.disconnect(); timers.forEach(clearTimeout); };
  }, [touched, stops, every]);
  const stop = () => setTouched(true);
  return { box, at, stop, go: (to: number) => { stop(); setAt(to); } };
}
