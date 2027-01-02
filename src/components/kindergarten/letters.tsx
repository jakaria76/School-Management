"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useT } from "@/lib/i18n/provider";

// From the primers every child here starts with, with things they know from home.
const LETTERS = [
  ["অ", "অজগর", "ajgar", "#ffd34d"], ["আ", "আম", "aam", "#ffa877"], ["ই", "ইলিশ", "ilish", "#8fd0ec"], ["এ", "একতারা", "ektara", "#f5a3bb"],
  ["ক", "কাঁঠাল", "kathal", "#a8d88a"], ["দ", "দোয়েল", "doyel", "#ffd34d"], ["ব", "বাঘ", "bagh", "#8fd0ec"], ["শ", "শাপলা", "shapla", "#c9b6ea"],
];

/** Cards that turn from a letter to its picture. They turn by themselves once, one after another, when first seen. */
export function Letters() {
  const t = useT();
  const [turned, setTurned] = useState<boolean[]>(() => LETTERS.map(() => false));
  const row = useRef<HTMLUListElement>(null);
  const turn = (i: number, to?: boolean) => setTurned((all) => all.map((v, n) => (n === i ? to ?? !v : v)));
  useEffect(() => {
    let timers: number[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timers = LETTERS.map((_, i) => window.setTimeout(() => turn(i, true), 700 + i * 220));
    }, { threshold: 0.35 });
    observer.observe(row.current!);
    return () => { observer.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return (
    <ul ref={row} className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
      {LETTERS.map(([letter, word, picture, colour], i) => (
        <li key={letter}>
          <button type="button" aria-pressed={turned[i]} aria-label={`${letter}: ${t(word)}`} onClick={() => turn(i)} className="flip block h-44 w-full cursor-pointer rounded-xl sm:h-52">
            <span aria-hidden className="flip-card">
              <span style={{ background: colour }} className="grid place-items-center rounded-xl font-display text-8xl font-bold text-ink shadow-md">{letter}</span>
              <span className="flex flex-col items-center justify-center rounded-xl bg-white p-3 shadow-md">
                <Image src={`/demo/letters/${picture}.svg`} alt="" width={160} height={120} className="h-24 w-auto sm:h-30" />
                <span className="mt-1 text-lg leading-snug font-semibold"><span style={{ background: colour }} className="mr-2 inline-grid size-8 place-items-center rounded-full font-display text-xl font-bold">{letter}</span>{t(word)}</span>
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
