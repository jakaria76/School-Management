"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n/provider";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Reveals [data-reveal] elements as they scroll into view. Only elements below the
// fold are ever hidden, and only once this runs, so the page is complete without JS.
export function RevealOnScroll() {
  useEffect(() => {
    if (reduced()) return;
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.state = "in";
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of waiting) {
      el.dataset.state = "wait";
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of waiting) delete el.dataset.state;
    };
  }, []);
  return null;
}

const digits = (n: number, bangla: boolean) => n.toLocaleString(bangla ? "bn-BD" : "en-US", { useGrouping: false });

export function CountUp({ to }: { to: number }) {
  const bangla = useLang() === "bn";
  const [value, setValue] = useState(to);
  const place = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduced() || !place.current) return;
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min((now - start) / 1400, 1);
      setValue(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    // Counts when it comes into view, not before.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      frame = requestAnimationFrame(tick);
    });
    observer.observe(place.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setValue(to);
    };
  }, [to]);
  return <span ref={place} className="tabular-nums">{digits(value, bangla)}</span>;
}
