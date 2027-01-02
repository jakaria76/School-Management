"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Pause, Play } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { Badge } from "@/components/ui/badge";

export function NoticeTicker({ slug, notices }: { slug: string; notices: { id: string; title: string }[] }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || held || notices.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % notices.length), 4500);
    return () => clearInterval(timer);
  }, [playing, held, notices.length]);

  const notice = notices[index];
  if (!notice) return null;
  return (
    <div className="bg-accent text-ink">
      <div
        className="wrap flex min-h-13 items-center gap-3"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <Badge className="bg-[#c8202f] px-3 py-1 text-sm text-white"><Bell aria-hidden /> {t("নোটিশ")}</Badge>
        <div className="min-w-0 flex-1 overflow-hidden">
          <Link key={notice.id} href={`/${slug}/notices/${notice.id}`} className="ticker-item block truncate py-2.5 font-semibold underline-offset-4 hover:underline">
            {notice.title}
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={t(playing ? "নোটিশ বদলানো থামান" : "নোটিশ বদলানো চালু করুন")}
          className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-black/10"
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
      </div>
    </div>
  );
}
