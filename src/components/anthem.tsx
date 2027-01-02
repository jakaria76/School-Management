"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { ANTHEM_CLIPS } from "@/lib/anthem-clips";
import { ANTHEM_PHOTOS } from "@/lib/anthem-photos";
import { useT } from "@/lib/i18n/provider";
import { useVoice } from "@/lib/use-voice";
import { Spoken } from "./spoken";

// The national anthem as it is sung, repeats and all, and the second at which each of its words starts in the video.
const LINES: [line: string, words: number[]][] = [
  ["আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।", [4.22, 4.9, 6.08, 8.86, 9.5, 11.12]],
  ["চিরদিন তোমার আকাশ,", [15, 16.56, 17.86]],
  ["চিরদিন তোমার আকাশ,", [19.68, 21.24, 22.54]],
  ["তোমার বাতাস, আমার প্রাণে", [23.64, 24.78, 26.1, 27.1]],
  ["ও মা, আমার প্রাণে বাজায় বাঁশি॥", [29.9, 30.18, 30.84, 31.76, 32.96, 34.12]],
  ["সোনার বাংলা, আমি তোমায় ভালোবাসি।", [35.42, 36.46, 39.24, 39.88, 41.48]],
  ["ও মা, ফাগুনে তোর আমের বনে ঘ্রাণে পাগল করে,", [46.26, 46.52, 46.94, 48.48, 49.44, 50.5, 51.66, 53.18, 53.96]],
  ["মরি হায়, হায় রে—", [57.84, 58.66, 60.98, 61.8]],
  ["ও মা, ফাগুনে তোর আমের বনে ঘ্রাণে পাগল করে,", [62.36, 62.54, 63.32, 64.86, 65.8, 66.88, 68, 69.56, 70.32]],
  ["ও মা, অঘ্রানে তোর ভরা ক্ষেতে কী দেখেছি", [74.32, 74.58, 75.08, 76.54, 77.34, 78.52, 79.7, 80.46]],
  ["আমি কী দেখেছি মধুর হাসি॥", [83.64, 84.34, 85.14, 86.66, 87.84]],
  ["সোনার বাংলা, আমি তোমায় ভালোবাসি।", [89.14, 90.24, 93.02, 93.68, 95.28]],
  ["কী শোভা, কী ছায়া গো, কী স্নেহ, কী মায়া গো—", [99.22, 99.52, 100.76, 101.46, 102.28, 103.8, 104.12, 105.38, 106.14, 106.92]],
  ["কী আঁচল বিছায়েছ বটের মূলে, নদীর কূলে কূলে।", [108.54, 108.98, 110.1, 112.42, 113.56, 114.8, 115.94, 117.1]],
  ["মা, তোর মুখের বাণী আমার কানে লাগে সুধার মতো,", [120.94, 121.34, 121.74, 122.9, 124.24, 125.3, 126.44, 127.98, 128.76]],
  ["মরি হায়, হায় রে—", [132.62, 133.42, 135.76, 136.56]],
  ["মা, তোর মুখের বাণী আমার কানে লাগে সুধার মতো,", [136.94, 137.32, 138.12, 139.26, 140.6, 141.68, 142.82, 144.34, 145.16]],
  ["মা, তোর বদনখানি মলিন হলে, আমি নয়ন—", [149, 149.38, 149.8, 152.14, 153.36, 154.6, 155.66]],
  ["ও মা, আমি নয়নজলে ভাসি॥", [158.48, 158.74, 159.26, 160.32, 162.68]],
  ["সোনার বাংলা, আমি তোমায় ভালোবাসি।", [163.98, 165.04, 167.84, 168.46, 170.04]],
];
const TIMES = LINES.map(([, words]) => words);
/** A new part begins after the refrain. */
const PARTS = [1, 6, 12];
const CUTS = ANTHEM_CLIPS.map(([start]) => start);

/**
 * The anthem with its video: the marked line moves up and the next one rises from below as the song goes.
 * The video goes by itself without sound while it is on the screen; the song is heard only when asked for.
 */
export function Anthem() {
  const t = useT();
  const [inView, setInView] = useState(false);
  const [silent, setSilent] = useState(true);
  /** Whether the video may go by itself. */
  const [preview, setPreview] = useState(false);
  const { singing, at: { line: at, word, cut }, play, seek, sound } = useVoice<HTMLVideoElement>(TIMES, inView, CUTS);
  const video = sound.ref;
  const heard = singing && !silent;
  const key = ANTHEM_CLIPS[cut]?.[1]?.split("-").map(Number);
  const photo = key && ANTHEM_PHOTOS[key[0] - 1][key[1] - 1];
  const section = useRef<HTMLElement>(null);
  const lines = useRef<HTMLOListElement>(null);

  useEffect(() => {
    video.current!.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPreview(true);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, [video]);

  useEffect(() => {
    if (inView && preview && video.current!.muted) video.current!.play().catch(() => {});
  }, [inView, preview, video]);

  const mute = (off: boolean) => {
    video.current!.muted = off;
    setSilent(off);
  };
  const sing = () => {
    if (heard) return video.current!.pause();
    if (silent) {
      // Stopped and started again, so that the page knows a sound begins.
      video.current!.pause();
      mute(false);
      seek(0);
    }
    play();
  };
  const ended = () => {
    seek(0);
    if (silent) play();
  };

  useEffect(() => {
    // The recitation before it has ended.
    const begin = () => {
      section.current!.scrollIntoView();
      video.current!.pause();
      mute(false);
      seek(0);
      play();
    };
    window.addEventListener("anthem", begin);
    return () => window.removeEventListener("anthem", begin);
  });

  useEffect(() => {
    const box = lines.current!;
    const centre = (behavior: ScrollBehavior) => {
      const line = box.children[at].firstElementChild as HTMLElement;
      box.scrollTo({ top: line.offsetTop - (box.clientHeight - line.offsetHeight) / 2, behavior });
    };
    centre(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
    const again = () => centre("instant");
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, [at]);

  return (
    <section ref={section} id="anthem" aria-labelledby="anthem-title" className="overflow-hidden bg-[#00543e] py-14 text-white sm:py-20">
      <div className="wrap">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="anthem-title" className="text-3xl font-bold sm:text-4xl">{t("জাতীয় সংগীত")}</h2>
            <p className="mt-1 text-white/85">{t("রবীন্দ্রনাথ ঠাকুর")}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button type="button" onClick={sing} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#00543e] transition-colors hover:bg-[#ffe9b0]">
              {heard ? <Pause size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
              {t(heard ? "গান থামান" : "গান শুনুন")}
            </button>
            {silent && (
              <button type="button" onClick={() => { setPreview(!singing); if (singing) video.current!.pause(); else play(); }} aria-label={t(singing ? "ভিডিও থামান" : "ভিডিও চালান")} className="grid size-12 place-items-center rounded-full border border-white/50 transition-colors hover:bg-white hover:text-[#00543e] max-sm:hidden">
                {singing ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}
              </button>
            )}
          </div>
        </div>
        <div className="mt-8 grid items-center gap-6 lg:grid-cols-[5fr_7fr] lg:gap-12">
          <ol ref={lines} className="anthem-lines relative h-60 overflow-hidden px-2 max-lg:order-2 sm:h-96 lg:h-[28rem]">
            {LINES.map(([line, words], i) => (
              <li key={i} className={`py-2.5 sm:py-3.5 ${PARTS.includes(i) ? "mt-8" : ""}`}>
                <button type="button" onClick={() => seek(i)} aria-current={i === at || undefined} className={`text-left text-balance font-display text-2xl leading-[1.65] font-bold transition-opacity duration-700 sm:text-3xl sm:leading-[1.65] ${i === at ? "" : "opacity-50 hover:opacity-90"}`}>
                  {i === at && singing ? <Spoken text={t(line)} times={words} word={word} /> : <span className={i === at ? "anthem-mark" : undefined}>{t(line)}</span>}
                </button>
              </li>
            ))}
          </ol>
          <div className="mx-auto w-full max-w-xl lg:max-w-none">
            <video {...sound} onEnded={ended} playsInline poster="/demo/anthem-poster.jpg" aria-label={t("জাতীয় সংগীতের ভিডিও")} className="aspect-video w-full rounded-2xl border-4 border-white/90 bg-[#004030] object-cover shadow-2xl">
              <source src="/demo/anthem-1080.mp4" type="video/mp4" media="(min-width: 1024px)" />
              <source src="/demo/anthem-720.mp4" type="video/mp4" />
            </video>
            <p className="mt-3 h-5 truncate text-right text-sm text-white/80">
              {photo && (
                <>
                  <a href={photo.page} className="underline-offset-4 hover:underline">{t("ছবি")}: {photo.by}</a>
                  {" · "}
                  <a href={photo.licenceUrl} className="underline-offset-4 hover:underline">{photo.licence}</a>
                </>
              )}
            </p>
          </div>
        </div>
        <p className="mt-8 text-sm text-white/85">
          <a href="https://commons.wikimedia.org/wiki/File:Amar_Sonar_Bangla_-_official_vocal_music_of_the_National_anthem_of_Bangladesh.ogg" className="underline underline-offset-4">{t("গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের আনুষ্ঠানিক রেকর্ডিং")}</a>
        </p>
      </div>
    </section>
  );
}
