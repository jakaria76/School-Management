"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import type { Campus } from "@/lib/schools";
import { TeacherAvatar } from "./teacher-avatar";
import { useT } from "@/lib/i18n/provider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SectionTitle } from "./section-title";

// Endless right-to-left row. The track holds two identical halves and slides by
// exactly one half; each half has enough cards to fill a very wide screen.
export function TeacherMarquee({ teachers, islamic }: { teachers: (Campus["teachers"][number] & { campus?: string })[]; islamic: boolean }) {
  const t = useT();
  const [paused, setPaused] = useState(false);
  if (teachers.length === 0) return null;
  const perHalf = Math.ceil(12 / teachers.length) * teachers.length;
  const cards = Array.from({ length: perHalf * 2 }, (_, i) => teachers[i % teachers.length]);

  return (
    <>
      <div className="wrap flex items-center justify-between gap-4">
        <SectionTitle title={t("আমাদের শিক্ষক")} />
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={t(paused ? "শিক্ষক তালিকা চালু করুন" : "শিক্ষক তালিকা থামান")}
          className="marquee-toggle size-12 shrink-0 place-items-center rounded-full border border-line bg-white text-brand transition-colors hover:bg-brand hover:text-white"
        >
          {paused ? <Play size={20} /> : <Pause size={20} />}
        </button>
      </div>
      <div className="marquee mt-8" data-paused={paused || undefined} data-reveal>
        <ul className="marquee-track py-3" style={{ "--duration": `${perHalf * 4.5}s` } as CSSProperties}>
          {cards.map((t, i) => (
            <li key={i} aria-hidden={i >= teachers.length || undefined} className="w-64 shrink-0 pr-5 sm:w-72">
              <Card className="group h-full items-center gap-0 px-5 py-7 text-center transition-[translate,border-color] duration-300 hover:-translate-y-1.5 hover:border-brand">
                <TeacherAvatar islamic={islamic} gender={t.gender} photo={t.photo} className="mx-auto size-32 transition-transform duration-300 group-hover:scale-105" />
                <h3 className="mt-5 text-xl font-semibold">{t.name}</h3>
                <p className="text-muted">{t.role}</p>
                {t.campus && <p className="text-sm text-muted">{t.campus}</p>}
                {t.subject && <Badge variant="secondary" className="mt-3 px-3.5 py-1 text-base">{t.subject}</Badge>}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
