import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowRight, BedDouble, Check, HeartHandshake, MessagesSquare, Salad, Users } from "lucide-react";
import { Anthem } from "@/components/anthem";
import { Telawat } from "@/components/telawat";
import { CountUp } from "@/components/motion";
import { NoticeTicker } from "@/components/notice-ticker";
import { Admission, Contact, Events, Notices, order, Pictures, Questions, Teachers } from "@/components/school-sections";
import { SchoolShell } from "@/components/school-shell";
import { SectionTitle } from "@/components/section-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { School } from "@/lib/schools";
import type { Translate } from "@/lib/i18n/translate";
import { DayClock } from "./day-clock";
import { Letters } from "./letters";

// Soft grounds from one paint box: butter, peach, mint and sky.
const SOFT = ["#ffeebb", "#ffddcb", "#cfebdf", "#d6e8f7"];
const BALLS: [string, string][] = [["অ", "#ffd34d"], ["আ", "#ffa877"], ["ক", "#ffffff"], ["১", "#8fd0ec"], ["খ", "#ffd34d"], ["২", "#f5a3bb"], ["গ", "#ffffff"], ["৩", "#a8d88a"]];
const ICONS = { pickup: HeartHandshake, staff: Users, food: Salad, talk: MessagesSquare, bed: BedDouble };
// A rhyme every grandmother knows; it belongs to no one.
const RHYME = ["আয় আয় চাঁদ মামা, টিপ দিয়ে যা", "চাঁদের কপালে চাঁদ টিপ দিয়ে যা", "ধান ভানলে কুঁড়ো দেব, মাছ কাটলে মুড়ো দেব", "কালো গাইয়ের দুধ দেব, দুধ খাবার বাটি দেব"];
// Kept to the edges, clear of the words.
const STARS = [[3, 12], [12, 6], [23, 9], [34, 5], [46, 10], [57, 7], [70, 9], [88, 12], [97, 24], [96, 52], [98, 80], [84, 95], [66, 93], [48, 96], [30, 92], [15, 95], [2, 84], [4, 46]];

/** The upper edge of a coloured section, as a slow wave; turned over, its lower edge. */
const Wave = ({ colour, under = false }: { colour: string; under?: boolean }) => (
  <svg aria-hidden viewBox="0 0 1440 70" preserveAspectRatio="none" className={`-my-px block h-8 w-full sm:h-16 ${under ? "rotate-180" : ""}`}><path d="M0 70V38Q180-6 400 20T820 34T1180 16T1440 34V70z" fill={colour} /></svg>
);

/** A kindergarten's landing page. Everything about the place itself comes from its record. */
export function KindergartenHome({ school, t }: { school: School; t: Translate }) {
  const { hero, admission, about } = school;
  return (
    <SchoolShell school={school}>
      <section className="overflow-hidden bg-brand text-white">
        <div className="wrap grid items-center gap-12 pt-12 pb-10 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:pb-4">
          <div>
            <h1 className={`text-[2.6rem] leading-[1.35] font-bold sm:leading-[1.35] ${hero.title.length > 34 ? "sm:text-5xl" : "sm:text-6xl"}`}>
              {hero.title.split(" ").map((w, i) => <span key={i}><span style={order(i)} className="word inline-block">{w}</span> </span>)}
            </h1>
            <div className="hero-text">
              <p className="mt-4 max-w-lg text-lg text-white/95 sm:text-xl sm:leading-relaxed">{hero.text}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {admission.open && <Button asChild variant="accent" size="xl"><a href="#admission">{t(`${admission.session} সালে ভর্তির আবেদন`)} <ArrowRight aria-hidden /></a></Button>}
                <Button asChild variant="outline" size="xl" className="border-white/70 bg-transparent text-white hover:border-white hover:bg-white hover:text-brand"><a href="#contact">{t(`${school.terms.place} ঘুরে দেখুন`)}</a></Button>
              </div>
            </div>
          </div>
          <div className="relative mx-auto my-6 aspect-square w-[78%] max-w-[27rem] sm:my-8">
            <div aria-hidden className="absolute -inset-[11%] rounded-full border-2 border-dashed border-white/35" />
            <div className="kg-window absolute inset-0 overflow-hidden rounded-full border-8 border-white bg-gradient-to-b from-[#a9dcf3] to-[#fff6dd] shadow-2xl">
              <Image src={hero.image} alt={hero.imageAlt ?? ""} width={1600} height={760} preload className={hero.scene ? "kg-scene" : "size-full object-cover"} />
            </div>
            {/* The ring of letters goes round; each ball turns back as much, so it stays upright. */}
            <div aria-hidden className="turn-slow absolute -inset-[11%]">
              {BALLS.map(([c, colour], i) => {
                const a = (i * Math.PI) / 4;
                return (
                  <span key={c} style={{ left: `${(50 + 50 * Math.sin(a)).toFixed(2)}%`, top: `${(50 - 50 * Math.cos(a)).toFixed(2)}%` }} className="absolute size-11 -translate-1/2 sm:size-15">
                    <span style={{ background: colour }} className="turn-back grid size-full place-items-center rounded-full font-display text-2xl font-bold text-ink shadow-lg sm:text-3xl">{t(c)}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
        <Wave colour="var(--accent)" />
      </section>
      <NoticeTicker slug={school.slug} notices={school.notices.map(({ id, title }) => ({ id, title }))} />

      {school.facts.length > 0 && <section aria-label={t("এক নজরে")} className="wrap pt-14 sm:pt-20">
        <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {school.facts.map((f, i) => (
            <div key={f.label} data-reveal style={{ ...order(i), background: SOFT[i % 4] }} className="flex flex-col-reverse justify-end rounded-3xl px-5 py-6 sm:px-7 sm:py-8">
              <dt className="text-base leading-snug font-medium sm:text-lg sm:leading-snug">{f.label}</dt>
              <dd className="font-display text-5xl leading-tight font-bold text-brand sm:text-6xl sm:leading-tight">{f.count ? <CountUp to={f.count} /> : f.value}</dd>
            </div>
          ))}
        </dl>
      </section>}

      {about.paragraphs.length + about.points.length > 0 && <section id="about" className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div data-reveal className="relative isolate mr-4 mb-4 sm:mr-6 sm:mb-6">
            <div aria-hidden className="absolute inset-0 -z-10 translate-4 rounded-[2.5rem] bg-accent sm:translate-6" />
            <Image src={about.image} alt={about.imageAlt} width={900} height={600} className="aspect-[3/2] w-full rounded-[2.5rem] object-cover" />
          </div>
          <div data-reveal style={order(1)}>
            <h2 className="title">{about.title}</h2>
            <span aria-hidden className="stitch mt-3" />
            {about.paragraphs.map((p) => <p key={p} className="mt-5 text-lg text-muted">{p}</p>)}
            <ul className="mt-7 space-y-3">
              {about.points.map((p) => <li key={p} className="flex gap-3 font-medium"><span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white"><Check size={15} strokeWidth={3} /></span> {p}</li>)}
            </ul>
          </div>
        </div>
      </section>}

      <Wave colour="#fff3d1" />
      <section id="letters" className="bg-[#fff3d1] py-10 sm:py-14">
        <div className="wrap">
          <SectionTitle title={t("অ আ ক খ, খেলতে খেলতে")} text={t("কার্ডে চাপ দিয়ে উল্টে দেখুন। প্রথম অক্ষরগুলো শিশুরা এভাবেই চেনে, ছবি আর গল্প দিয়ে।")} />
          <Letters />
        </div>
      </section>
      <Wave colour="#fff3d1" under />

      {school.levels.length > 0 && <section id="academics" className="section">
        <div className="wrap">
          <SectionTitle title={t("ডিম থেকে উড়ন্ত পাখি")} text={school.levelsIntro} />
          {/* Each class stands a little higher than the one before. */}
          <ol className="mt-10 grid items-start gap-6 md:grid-cols-3">
            {school.levels.map((l, i) => (
              <li key={i} data-reveal style={{ ...order(i), background: SOFT[(i + 1) % 4] }} className={`group rounded-[2.5rem] p-7 text-center ${["lg:mt-24", "lg:mt-12"][i] ?? ""}`}>
                <Image src={`/demo/letters/stage-${Math.min(i + 1, 3)}.svg`} alt="" width={160} height={120} className="mx-auto h-44 w-auto transition-[translate] duration-500 group-hover:-translate-y-2" />
                <h3 className="mt-4 text-4xl font-bold text-brand">{l.name}</h3>
                <p className="mt-1 text-lg font-semibold">{l.range}</p>
                <p className="mt-3 text-lg">{l.text}</p>
                <ul aria-label={t("বিষয়")} className="mt-5 flex flex-wrap justify-center gap-2">
                  {l.subjects.split(", ").map((x) => <li key={x}><Badge variant="secondary" className="bg-white px-3.5 py-1 text-base">{x}</Badge></li>)}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>}

      {school.day.length > 0 && <><Wave colour="#e3f3ec" />
      <section id="day" className="bg-[#e3f3ec] py-10 sm:py-14">
        <div className="wrap">
          <SectionTitle title={t(`${school.terms.in} একটি দিন`)} text={t("সময়ে চাপ দিন, ঘড়ির কাঁটা সেখানে চলে যাবে।")} />
          <DayClock steps={school.day} label={t(`${school.terms.in} একটি দিন`)} />
        </div>
      </section>
      <Wave colour="#e3f3ec" under /></>}

      {school.facilities.length > 0 && <section id="facilities" className="section">
        <div className="wrap">
          <SectionTitle title={t("হাতে-কলমে, হেসে-খেলে")} />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {school.facilities.map((f, i) => (
              <article key={i} data-reveal style={{ ...order(i), background: SOFT[(i + 3) % 4] }} className={`group grid overflow-hidden rounded-[2.5rem] ${i === 0 ? "items-center md:col-span-2 md:grid-cols-[1.5fr_1fr]" : "content-start"}`}>
                {f.image && <div className="overflow-hidden"><Image src={f.image} alt={f.alt} width={900} height={600} className={`w-full object-cover transition-[scale] duration-700 group-hover:scale-105 ${i === 0 ? "aspect-[3/2] md:aspect-[16/10]" : "aspect-[16/10]"}`} /></div>}
                <div className={i === 0 ? "p-7 md:p-10" : "p-7"}>
                  <h3 className={`font-bold text-brand ${i === 0 ? "text-3xl sm:text-4xl" : "text-3xl"}`}>{f.title}</h3>
                  <p className="mt-2 text-lg">{f.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>}

      <Wave colour="#14264f" />
      <section id="clubs" className="relative isolate overflow-hidden bg-[#14264f] text-white">
        {STARS.map(([x, y], i) => <span key={i} aria-hidden style={{ ...order(i), left: `${x}%`, top: `${y}%` } as CSSProperties} className="twinkle absolute -z-10 size-1.5 rounded-full bg-[#ffe9a8]" />)}
        <div className="wrap grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <figure data-reveal>
            <figcaption><h2 className="text-3xl font-bold sm:text-4xl">{t("যে ছড়া সবার চেনা")}</h2></figcaption>
            <blockquote className="mt-6 space-y-2 font-display text-2xl leading-relaxed font-semibold text-[#ffe9a8] sm:text-3xl sm:leading-relaxed">
              {RHYME.map((l, i) => <p key={l} style={order(i)} className="line">{t(l)}</p>)}
            </blockquote>
          </figure>
          <div>
            <svg viewBox="0 0 200 170" aria-hidden className="bob mx-auto w-44 sm:w-56">
              <path d="M128 12a74 74 0 1 0 44 112A62 62 0 0 1 128 12Z" fill="#ffe28a" />
              <path d="M84 72q7-7 14 0M84 108q14 12 27 1" stroke="#9a6b12" strokeWidth="5" strokeLinecap="round" fill="none" /><circle cx="76" cy="96" r="7" fill="#ffa877" /><circle cx="106" cy="46" r="5" fill="#e5484d" />
            </svg>
            {school.clubs.length > 0 && <h3 className="mt-4 text-xl font-bold">{t("সাপ্তাহিক আসর")}</h3>}
            <ul className="mt-2 divide-y divide-white/20 border-white/20 not-empty:border-y">
              {school.clubs.map((c, i) => <li key={i} className="flex justify-between gap-4 py-2.5"><span className="text-lg font-semibold">{c.name}</span> <span className="text-white/85">{c.when}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <Wave colour="#14264f" under />

      {school.care && (
        <section id="care" className="section">
          <div className="wrap">
            <SectionTitle title={t("আপনি নিশ্চিন্তে থাকুন")} />
            <div className="mt-10 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
              <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
                {school.care.map((c, i) => {
                  const Icon = ICONS[c.icon];
                  return (
                    <li key={c.title} data-reveal style={order(i % 2)}>
                      <span aria-hidden style={{ background: SOFT[i % 4] }} className="grid size-16 place-items-center rounded-full text-brand"><Icon size={30} /></span>
                      <h3 className="mt-3 text-2xl font-bold">{c.title}</h3>
                      <p className="mt-1 text-lg text-muted">{c.text}</p>
                    </li>
                  );
                })}
              </ul>
              {school.bag && (
                // A school bag with its front pocket open
                <div data-reveal className="mx-auto w-full max-w-sm self-start pt-8">
                  <div aria-hidden className="mx-auto -mb-3 h-11 w-28 rounded-t-full border-10 border-b-0 border-brand" />
                  <div className="rounded-t-[5rem] rounded-b-[2rem] bg-accent px-6 pt-9 pb-6 text-ink shadow-lg">
                    <h3 className="text-center text-3xl font-bold">{t("ব্যাগে যা দেবেন")}</h3>
                    <div aria-hidden className="mx-auto mt-4 h-2 w-4/5 rounded-full bg-brand" />
                    <ul className="mt-4 space-y-2.5 rounded-3xl bg-white p-6 text-lg font-medium">
                      {school.bag.map((b) => <li key={b} className="flex gap-3"><Check aria-hidden className="mt-1 shrink-0 text-brand" /> {b}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {!school.without?.includes("recitation") && <Telawat />}
      {!school.without?.includes("anthem") && <Anthem />}
      <Notices school={school} t={t} />
      <Questions school={school} t={t} />
      <Teachers school={school} />
      <Pictures school={school} t={t} />
      <Events school={school} t={t} />
      <Admission school={school} t={t} />
      <Contact school={school} />
    </SchoolShell>
  );
}
