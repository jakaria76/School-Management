"use client";

import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTour } from "@/lib/use-tour";
import type { School } from "@/lib/schools";

// A winter day in Bangladesh, in hours.
const RISE = 6.6;
const SET = 17.4;

/** The sky at an hour: [top, bottom]. */
function sky(hour: number) {
  if (hour < RISE) return ["#12344a", "#e9a765"];
  if (hour < 9.5) return ["#6fb3d3", "#ffe3ad"];
  if (hour < 15) return ["#3f9fd0", "#cfeaf4"];
  if (hour < SET) return ["#4f8fb0", "#ffc873"];
  return ["#0b2233", "#3d4f6b"];
}

/** The madrasa's day under the sun's path, for a day kept by prayers and not by a clock alone. */
export function SunDay({ steps, label }: { steps: School["day"]; label: string }) {
  const stops = useMemo(() => [...steps.keys(), 0].slice(1), [steps]);
  const { box, at, go, stop } = useTour(stops, 0, 1900);
  const hour = steps[at].hour ?? 12;
  const dark = hour < RISE || hour > SET;
  // Half a turn from sunrise at the left to sunset at the right, and on below the ground.
  const turn = ((hour - RISE) / (SET - RISE)) * 180;
  return (
    <Tabs ref={box} value={String(at)} onValueChange={(v) => go(Number(v))} onPointerDown={stop} className="mt-10 gap-4">
      <div className="relative isolate overflow-hidden rounded-2xl text-white shadow-lg">
        {steps.map((s, i) => {
          const [top, bottom] = sky(s.hour ?? 12);
          return <div key={s.time} aria-hidden style={{ background: `linear-gradient(${top}, ${bottom})`, opacity: i === at ? 1 : 0 }} className="absolute inset-0 -z-10 transition-opacity duration-1000" />;
        })}
        <svg viewBox="0 0 1000 400" aria-hidden className="block w-full max-sm:-ml-[12%] max-sm:w-[124%] max-sm:max-w-none">
          <g className={`transition-opacity duration-1000 ${dark ? "" : "opacity-0"}`}>
            {[[70, 60], [160, 130], [270, 50], [390, 95], [520, 40], [640, 110], [730, 50], [930, 120], [330, 170], [840, 190]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.500" fill="#fff6d8" className="twinkle" style={{ "--i": i } as React.CSSProperties} />)}
            <path transform="translate(610 92) rotate(-28)" d="M8-28a29 29 0 1 0 0 56 23 23 0 1 1 0-56z" fill="#ffe9b0" />
          </g>
          <path d="M120 350a380 290 0 0 1 760 0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.500" strokeDasharray="3 11" strokeLinecap="round" />
          {/* The circle is flattened into the path's shape; the sun inside is turned upright and stretched back, so it stays round. */}
          <g transform="translate(500 350) scale(1 .763)">
            <g className="sun" style={{ transform: `rotate(${turn.toFixed(1)}deg) translateX(-380px) rotate(${(-turn).toFixed(1)}deg)` }}>
              <g transform="scale(1 1.311)"><circle r="62" fill="#ffe08a" opacity=".3" /><circle r="38" fill="#ffd257" /></g>
            </g>
          </g>
          <g fill="#0f2e17">
            <path d="M0 352q250-34 500 0t500-6v54H0z" />
            <path d="M424 360v-70h152v70zM438 290c-14-30 34-46 62-82 28 36 76 52 62 82zM497 208v-22h6v22zM376 360v-34h48v34zM576 360v-34h48v34zM380 326c-4-16 12-24 20-36 8 12 24 20 20 36zM580 326c-4-16 12-24 20-36 8 12 24 20 20 36zM346 360l3-150h14l3 150zM634 360l3-150h14l3 150zM342 250h28v6h-28zM630 250h28v6h-28zM347 210q0-12 9-24 9 12 9 24zM635 210q0-12 9-24 9 12 9 24z" />
          </g>
          <path d="M482 360v-28q0-16 18-28 18 12 18 28v28zM444 346v-16q0-8 8-14 8 6 8 14v16zM540 346v-16q0-8 8-14 8 6 8 14v16zM351 292v-10l5-6 5 6v10zM639 292v-10l5-6 5 6v10z" fill={dark ? "#ffd98a" : "#2f6b3d"} className="transition-[fill] duration-1000" />
        </svg>
        <div className="-mt-px bg-[#0f2e17] px-5 pb-6 text-center">
          {steps.map((s, i) => (
            <TabsContent key={s.time} value={String(i)} className="swap">
              <p className="font-display text-xl font-bold text-accent">{s.time}</p>
              <p className="font-display text-3xl leading-snug font-bold">{s.title}</p>
              <p className="text-lg text-white/90">{s.text}</p>
            </TabsContent>
          ))}
        </div>
      </div>
      <TabsList aria-label={label} className="grid h-auto! w-full grid-cols-2 justify-stretch gap-2 bg-transparent p-0 sm:grid-cols-3 lg:grid-cols-6">
        {steps.map((s, i) => (
          <TabsTrigger key={s.time} value={String(i)} className="h-full flex-col items-start justify-start gap-0 rounded-lg border-line bg-white px-4 py-3 text-left whitespace-normal text-ink data-[state=active]:border-brand data-[state=active]:bg-brand data-[state=active]:text-white">
            <span className="font-display text-lg leading-snug font-bold">{s.time}</span>
            <span className="text-base font-medium">{s.title}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
