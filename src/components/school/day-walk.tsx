"use client";

import Image from "next/image";
import { useMemo, type CSSProperties } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTour } from "@/lib/use-tour";
import type { School } from "@/lib/schools";

/** A pupil walks past the places of a school day. The picture has six places at even distances, for a day of six parts. */
export function DayWalk({ steps, label }: { steps: School["day"]; label: string }) {
  const stops = useMemo(() => [...steps.keys()].slice(1), [steps]);
  const { box, at, go, stop } = useTour(stops, 0, 2400);
  return (
    <Tabs ref={box} value={String(at)} onValueChange={(v) => go(Number(v))} onPointerDown={stop} className="gap-0">
      <div aria-hidden className="overflow-hidden">
        <div style={{ "--at": (at + 0.5) / steps.length } as CSSProperties} className="day-track relative">
          <Image src="/demo/bd-school-day.svg" alt="" width={1800} height={440} className="h-auto w-full" />
          <Image src="/demo/bd-pupil.svg" alt="" width={80} height={110} className="day-pupil h-auto" />
        </div>
      </div>
      <div className="bg-brand text-white">
        <div className="wrap py-8">
          {steps.map((s, i) => (
            <TabsContent key={s.time} value={String(i)} className="swap text-center">
              <p className="font-display text-4xl leading-tight font-bold text-accent">{s.time}</p>
              <p className="font-display text-3xl leading-snug font-bold">{s.title}</p>
              <p className="text-lg text-white/90">{s.text}</p>
            </TabsContent>
          ))}
          <TabsList aria-label={label} className="mt-6 grid h-auto! w-full grid-cols-2 justify-stretch gap-2 bg-transparent p-0 sm:grid-cols-3 lg:grid-cols-6">
            {steps.map((s, i) => (
              <TabsTrigger key={s.time} value={String(i)} className="h-full flex-col items-start justify-start gap-0 rounded-lg border-white/30 px-4 py-3 text-left whitespace-normal text-white hover:bg-white/10 hover:text-white data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-ink">
                <span className="font-display text-xl leading-snug font-bold">{s.time}</span>
                <span className="text-base font-medium">{s.title}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </div>
    </Tabs>
  );
}
