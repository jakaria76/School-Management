"use client";

import { useMemo } from "react";
import { useT } from "@/lib/i18n/provider";
import { useTour } from "@/lib/use-tour";
import type { School } from "@/lib/schools";

type Level = School["levels"][number];

/** A blackboard over a flight of stairs, one stair for each class. Choosing a stair writes its level on the board. */
export function ClassStairs({ levels, label }: { levels: Level[]; label: string }) {
  const t = useT();
  const stairs = useMemo(() => levels.flatMap((level, l) => (level.classes ?? [{ name: level.range, short: level.range }]).map((c) => ({ ...c, l }))), [levels]);
  // One stop in each level, and home again.
  const stops = useMemo(() => [...levels.keys(), 0].slice(1).map((l) => stairs.findIndex((s) => s.l === l)), [levels, stairs]);
  const { box, at, go, stop } = useTour(stops, 0, 2200);
  const { l: open, name } = stairs[at];
  return (
    <div ref={box} onPointerDown={stop} className="mt-10 rounded-xl border-[10px] border-[#8a5a34] bg-[#1f4a3a] text-[#f6f4e6] shadow-xl sm:border-[14px]">
      <div aria-live="polite" className="grid px-5 pt-6 sm:px-10 sm:pt-9">
        {/* All are laid in one place, so the board keeps the height of the longest. */}
        {levels.map((level, l) => (
          <div key={level.name} className={`col-start-1 row-start-1 ${l === open ? "" : "invisible"}`}>
            <div key={l === open ? "open" : "shut"} className="swap">
              <p className="text-lg text-accent">{l === open ? name : level.range}</p>
              <h3 className="font-display text-4xl font-bold sm:text-5xl">{level.name}</h3>
              <p className="mt-3 max-w-2xl text-xl">{level.text}</p>
              <ul aria-label={t("বিষয়")} className="mt-5 flex flex-wrap gap-x-3 gap-y-2">
                {level.subjects.split(", ").map((x) => <li key={x} className="rounded-full border-2 border-dashed border-[#f6f4e6]/60 px-4 py-0.5 text-lg">{x}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <div role="group" aria-label={label} className="mt-8 flex items-end gap-0.5 px-2 sm:gap-1.5 sm:px-10">
        {stairs.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={i === at}
            aria-label={s.name}
            onClick={() => go(i)}
            style={{ height: `${3.25 + (i * 7.5) / Math.max(stairs.length - 1, 1)}rem` }}
            className={`stair min-w-0 flex-1 rounded-t-md pt-2 text-center font-display text-lg leading-none font-bold sm:text-2xl ${i === at ? "bg-accent text-ink" : s.l === open ? "bg-[#f6f4e6]/85 text-[#1f4a3a]" : "bg-[#f6f4e6]/20 hover:bg-[#f6f4e6]/35"}`}
          >
            {s.short}
          </button>
        ))}
      </div>
      <div aria-hidden className="h-3 rounded-b-[2px] bg-[#6f4526]" />
    </div>
  );
}
