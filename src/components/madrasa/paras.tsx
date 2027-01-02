"use client";

import { useT } from "@/lib/i18n/provider";
import { bn } from "@/lib/site";
import { useTour } from "@/lib/use-tour";

const START = 12;
const STOPS = Array.from({ length: START - 1 }, (_, i) => i + 2);
const PARAS = Array.from({ length: 30 }, (_, i) => i + 1);

/** The thirty paras as an arcade. Choosing one shows what a student there recites each day. */
export function Paras() {
  const t = useT();
  const { box, at, go, stop } = useTour(STOPS, 1, 260);
  const old = at === 1 ? "প্রথম পারা শেষ হলে শুরু হবে" : at === 2 ? "১ নম্বর পারা" : `১ থেকে ${bn(at - 1)} নম্বর পারা, পালা করে`;
  const daily = [
    { name: "সবক", what: "আজকের নতুন পড়া", now: `${bn(at)} নম্বর পারা থেকে`, colour: "bg-accent" },
    { name: "সবকী", what: "গত কয়েক দিনের পড়া", now: `${bn(at)} নম্বর পারার পেছনের অংশ`, colour: "bg-[#8fc79a]" },
    { name: "আমুখতা", what: "আগে শেষ করা পারা", now: old, colour: "bg-white" },
  ];
  return (
    <div ref={box} onPointerDown={stop} className="mt-12 rounded-2xl border border-white/20 bg-black/20 p-4 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-2xl font-bold sm:text-3xl">{t("৩০ পারার পথ")}</h3>
        <p className="text-white/90">{t("যেকোনো পারায় চাপ দিন, সেদিন কী কী শোনাতে হয় দেখুন।")}</p>
      </div>
      <div role="group" aria-label={t("৩০ পারার পথ")} className="mt-6 grid grid-cols-6 gap-1.5 sm:grid-cols-10 sm:gap-2.5">
        {PARAS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => go(n)}
            aria-pressed={n === at}
            aria-label={t(`${bn(n)} নম্বর পারা`)}
            className="para mihrab pt-3 font-display text-lg font-bold sm:text-xl"
            data-place={n < at ? "done" : n === at ? "now" : undefined}
          >
            {t(bn(n))}
          </button>
        ))}
      </div>
      <dl className="mt-7 grid gap-x-8 gap-y-5 md:grid-cols-3">
        {daily.map((d) => (
          <div key={d.name} className="border-t border-white/25 pt-4">
            <dt className="flex items-center gap-3 font-display text-2xl font-bold"><span aria-hidden className={`star8 size-5 ${d.colour}`} /> {t(d.name)}</dt>
            <dd><span className="block text-white/85">{t(d.what)}</span> <span className="block text-lg font-semibold">{t(d.now)}</span></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
