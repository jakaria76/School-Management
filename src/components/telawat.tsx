"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Volume2 } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { useVoice } from "@/lib/use-voice";
import { Spoken } from "./spoken";

// The words of Surah al-Fatihah are the Uthmani text of quran.com; the meanings are those of the Rowwad Translation Center,
// from quranenc.com. Do not retype either by hand. `said` has one word for each Arabic word, so both are marked together.
// The first line is the seeking of refuge, which is recited before the surah but is not part of it.
const LINES = [
  {
    arabic: "أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيْطَـٰنِ ٱلرَّجِيمِ",
    said: "আউযু বিল্লাহি মিনাশ শাইত্বানির রাজীম",
    meaning: "বিতাড়িত শয়তান থেকে আমি আল্লাহর আশ্রয় চাই।",
  },
  {
    arabic: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
    said: "বিসমিল্ লাহির রাহমানির রাহীম",
    meaning: "পরম করুণাময় অতি দয়ালু আল্লাহর নামে।",
  },
  {
    arabic: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ",
    said: "আলহামদু লিল্লাহি রাব্বিল আলামীন",
    meaning: "সকল প্রশংসা আল্লাহর জন্য, যিনি সৃষ্টিকুলের রব।",
  },
  {
    arabic: "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
    said: "আর-রাহমানির রাহীম",
    meaning: "পরম করুণাময়, অতি দয়ালু।",
  },
  {
    arabic: "مَـٰلِكِ يَوْمِ ٱلدِّينِ",
    said: "মালিকি ইয়াওমিদ দীন",
    meaning: "বিচার দিবসের মালিক।",
  },
  {
    arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
    said: "ইয়্যাকা না'বুদু ওয়াইয়্যাকা নাসতা'ঈন",
    meaning: "আমরা শুধু আপনার ‘ইবাদাত করি এবং শুধু আপনার নিকট সাহায্য চাই।",
  },
  {
    arabic: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ",
    said: "ইহদিনাস সিরাত্বাল মুসতাক্বীম",
    meaning: "আপনি আমাদেরকে সরল পথের হিদায়াত দিন।",
  },
  {
    arabic: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ",
    said: "সিরাত্বাল লাযীনা আন'আমতা 'আলাইহিম গাইরিল মাগদ্বূবি 'আলাইহিম ওয়ালাদ দ্বাল্লীন",
    meaning: "তাদের পথ, যাদেরকে আপনি নি‘আমত দিয়েছেন; যাদের ওপর আপনার ক্রোধ আপতিত হয়নি এবং যারা পথভ্রষ্টও নয়।",
  },
];
/** The second at which each word begins in public/demo/fatiha.mp3: the lines above, in order. */
const TIMES = [
  [0.12, 0.84, 1.84, 2.36, 3.52],
  [6.3, 6.88, 7.71, 8.8],
  [12.26, 13.26, 14.12, 14.75],
  [17.8, 19.04],
  [22.38, 23.2, 23.8],
  [26.95, 27.94, 28.71, 29.83],
  [33.59, 34.33, 35.23],
  [39.15, 39.9, 40.82, 41.84, 42.77, 43.36, 44.53, 45.53, 45.82],
];

/** Surah al-Fatihah, one ayah at a time with its Bangla, and each word marked as it is recited. The national anthem follows it. */
export function Telawat() {
  const t = useT();
  const [inView, setInView] = useState(false);
  const section = useRef<HTMLElement>(null);
  const { singing, at, play, toggle, seek, sound } = useVoice(TIMES, inView);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  const start = (line: number) => {
    seek(line);
    play();
  };
  const ended = () => {
    seek(0);
    window.dispatchEvent(new Event("anthem"));
  };

  return (
    <section ref={section} id="telawat" aria-labelledby="telawat-title" className="overflow-hidden bg-[#fbf5e6] py-14 text-[#1d2b26] sm:py-20">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="telawat-title" className="text-3xl font-bold sm:text-4xl">{t("কুরআন তেলাওয়াত")}</h2>
            <p className="mt-1">{t("সূরা আল-ফাতিহা, এরপর জাতীয় সংগীত")}</p>
          </div>
          <button type="button" onClick={toggle} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#00543e] px-5 font-semibold text-white transition-colors hover:bg-[#003d2d]">
            {singing ? <Pause size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
            {t(singing ? "তেলাওয়াত থামান" : "তেলাওয়াত শুনুন")}
          </button>
        </div>
        <div className="mt-8 rounded-2xl bg-[#00543e] p-2.5 shadow-xl sm:p-3.5">
          <div className="rounded-lg border-2 border-[#d9a93f] bg-[#fffdf6] px-4 py-6 sm:px-10 sm:py-8">
            <p lang="ar" dir="rtl" className="mx-auto mb-6 w-fit border-y border-[#d9a93f] px-8 font-arabic text-2xl leading-[2] text-[#00543e]">سُورَةُ ٱلْفَاتِحَةِ</p>
            {/* All the lines lie on one another, so the box is as high as the longest and does not move when the line changes. */}
            <ol className="grid items-center text-center">
              {LINES.map((line, i) => {
                const word = at.line === i ? at.word : -1;
                return (
                  <li key={i} className={`col-start-1 row-start-1 motion-safe:transition-opacity motion-safe:duration-500 ${at.line === i ? "" : "invisible opacity-0"}`}>
                    <p lang="ar" dir="rtl" className="font-arabic text-3xl leading-[2] text-balance sm:text-4xl sm:leading-[2] lg:text-5xl lg:leading-[2]">
                      <Spoken text={line.arabic} times={TIMES[i]} word={word} />
                      {i > 0 && <span className="mx-2 text-[0.8em] text-[#a9781c]">{`\u06DD${i.toLocaleString("ar-EG")}`}</span>}
                    </p>
                    <p className="mt-4 text-xl leading-[1.8] font-semibold text-balance text-[#00543e] sm:text-2xl sm:leading-[1.8]"><Spoken text={t(line.said)} times={TIMES[i]} word={word} /></p>
                    <p className="mt-2 text-balance sm:text-lg">{t(line.meaning)}</p>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6 flex justify-center">
              {LINES.map((line, i) => (
                <button key={i} type="button" onClick={() => start(i)} aria-label={t(line.said)} aria-current={at.line === i || undefined} className="group grid h-11 w-8 place-items-center sm:w-10">
                  <span className={`h-2 rounded-full transition-all ${at.line === i ? "w-6 bg-[#00543e]" : "w-2 bg-[#c9b98c] group-hover:bg-[#a9781c]"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <audio {...sound} src="/demo/fatiha.mp3" onEnded={ended} />
        <p className="mt-8 text-sm">
          <a href="https://mp3quran.net" className="underline underline-offset-4">{t("তেলাওয়াত: মিশারি রাশিদ আল-আফাসি, mp3quran.net")}</a>
          {" · "}
          <a href="https://quranenc.com" className="underline underline-offset-4">{t("অনুবাদ: রুওয়াদ অনুবাদ কেন্দ্র, quranenc.com")}</a>
        </p>
      </div>
    </section>
  );
}
