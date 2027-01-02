"use client";

import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/lib/i18n/provider";
import { bn } from "@/lib/site";
import { useTour } from "@/lib/use-tour";

type Step = { time: string; title: string; text: string };

/** Minutes after twelve, from "৮:৩০" or "8:30". */
function minutes(time: string) {
  const [h, m] = time.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).split(":").map(Number);
  return (h % 12) * 60 + m;
}

/** A wall clock that shows the chosen part of the day. It goes through the day once by itself when first seen. */
export function DayClock({ steps, label }: { steps: Step[]; label: string }) {
  const t = useT();
  const stops = useMemo(() => [...steps.keys(), 0].slice(1), [steps]);
  const { box, at, go, stop } = useTour(stops, 0, 1500);
  const now = minutes(steps[at].time);
  return (
    <Tabs ref={box} orientation="vertical" value={String(at)} onValueChange={(v) => go(Number(v))} onPointerDown={stop} className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
      <div className="text-center">
        <svg viewBox="0 0 240 240" aria-hidden className="mx-auto w-60 drop-shadow-lg sm:w-76">
          <circle cx="46" cy="36" r="24" fill="var(--accent)" /><circle cx="194" cy="36" r="24" fill="var(--accent)" />
          <circle cx="120" cy="124" r="108" fill="var(--brand)" /><circle cx="120" cy="124" r="92" fill="white" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = ((i + 1) * Math.PI) / 6;
            return <text key={i} x={(120 + 74 * Math.sin(a)).toFixed(1)} y={(132 - 74 * Math.cos(a)).toFixed(1)} textAnchor="middle" fontSize="21" fontWeight="700" fill="var(--brand)" className="font-display">{t(bn(i + 1))}</text>;
          })}
          <g style={{ transformOrigin: "120px 124px", transform: `rotate(${now / 2}deg)` }} className="clock-hand"><path d="M120 128V82" stroke="var(--color-ink)" strokeWidth="9" strokeLinecap="round" /></g>
          <g style={{ transformOrigin: "120px 124px", transform: `rotate(${now * 6}deg)` }} className="clock-hand"><path d="M120 130V66" stroke="#e5484d" strokeWidth="5" strokeLinecap="round" /></g>
          <circle cx="120" cy="124" r="8" fill="var(--color-ink)" />
        </svg>
        {steps.map((s, i) => (
          <TabsContent key={s.time} value={String(i)} className="swap mt-5">
            <p className="font-display text-3xl font-bold text-brand">{s.title}</p>
            <p className="text-lg text-muted">{s.text}</p>
          </TabsContent>
        ))}
      </div>
      <TabsList aria-label={label} className="grid h-auto! w-full justify-stretch gap-2 bg-transparent p-0">
        {steps.map((s, i) => (
          <TabsTrigger key={s.time} value={String(i)} className="h-auto justify-start gap-5 rounded-xl border-line bg-white px-5 py-3 text-left text-lg whitespace-normal text-ink data-[state=active]:border-brand data-[state=active]:bg-brand data-[state=active]:text-white">
            <span className="w-16 shrink-0 font-display text-2xl font-bold">{s.time}</span>
            <span className="font-semibold">{s.title}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
