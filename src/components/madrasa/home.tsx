import Image from "next/image";
import { ArrowRight, BedDouble, Check, HeartHandshake, Luggage, MessagesSquare, Phone, Salad, Users } from "lucide-react";
import { Anthem } from "@/components/anthem";
import { Telawat } from "@/components/telawat";
import { CountUp } from "@/components/motion";
import { NoticeTicker } from "@/components/notice-ticker";
import { Admission, Contact, Events, Notices, order, Pictures, Questions, Teachers } from "@/components/school-sections";
import { SchoolShell } from "@/components/school-shell";
import { SectionTitle } from "@/components/section-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { School } from "@/lib/schools";
import type { Translate } from "@/lib/i18n/translate";
import { Paras } from "./paras";
import { SunDay } from "./sun-day";

const ICONS = { pickup: HeartHandshake, staff: Users, food: Salad, talk: MessagesSquare, bed: BedDouble };

/** A hanging lamp; the cord is as long as the box is high. */
const Lamp = ({ className, i }: { className: string; i: number }) => (
  <div aria-hidden style={order(i)} className={`sway absolute top-0 flex flex-col items-center max-lg:hidden ${className}`}>
    <span className="w-0.5 flex-1 bg-accent/70" />
    <svg viewBox="-30 0 60 72" className="w-14 drop-shadow-[0_0_22px_#ffd98a]">
      <path d="M-9 0h18l9 15h-36zM-15 57h30l-7 11H-8z" fill="var(--accent)" />
      <path d="M-20 15h40l-5 42h-30zM-7 15l2 42M7 15l-2 42" fill="#ffe9b4" stroke="var(--accent)" strokeWidth="3" />
    </svg>
  </div>
);

/** A picture seen through a pointed arch with a gold edge. */
const ArchPicture = ({ src, alt, preload, className = "" }: { src: string; alt: string; preload?: boolean; className?: string }) => (
  <div className={`mihrab bg-accent p-1.5 ${className}`}>
    <div className="mihrab bg-brand-deep p-2"><Image src={src} alt={alt} width={800} height={960} preload={preload} className="mihrab aspect-[5/6] w-full object-cover" /></div>
  </div>
);

/** A madrasa's landing page. Its pictures show places and books, never people. Everything about the place itself comes from its record. */
export function MadrasaHome({ school, t }: { school: School; t: Translate }) {
  const { hero, admission, about, verse, hifz, donation, contact } = school;
  return (
    <SchoolShell school={school}>
      <section className="girih overflow-hidden bg-brand-deep text-white">
        <div className="wrap relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div className="hero-text">
            <h1 className="text-4xl leading-[1.35] font-bold sm:text-5xl sm:leading-[1.35] xl:text-6xl xl:leading-[1.35]">{hero.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/95">{hero.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {admission.open && <Button asChild variant="accent" size="xl"><a href="#admission">{t(`${admission.session} সালে ভর্তির আবেদন`)} <ArrowRight aria-hidden /></a></Button>}
              <Button asChild variant="outline" size="xl" className="border-white/70 bg-transparent text-white hover:border-white hover:bg-white hover:text-brand"><a href="#contact">{t(`${school.terms.place} ঘুরে দেখুন`)}</a></Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:max-w-[27rem]">
            <Lamp i={0} className="-top-16! -left-10 h-56" />
            <Lamp i={1} className="-top-16! -right-10 h-44" />
            <ArchPicture src={hero.image} alt={hero.imageAlt ?? ""} preload className="arch-in" />
          </div>
        </div>
      </section>
      <NoticeTicker slug={school.slug} notices={school.notices.map(({ id, title }) => ({ id, title }))} />

      {school.facts.length + (school.official?.length ?? 0) > 0 && <section aria-label={t("এক নজরে")} className="wrap overflow-x-clip pt-12 sm:pt-16">
        <dl className="flex flex-wrap justify-center gap-x-4 gap-y-8 *:w-[calc(50%-0.5rem)] lg:*:w-[calc(25%-0.75rem)]">
          {school.facts.map((f, i) => (
            <div key={f.label} data-reveal style={order(i)} className="flex flex-col-reverse justify-end text-center">
              <dt className="mt-2 text-lg leading-snug text-muted">{f.label}</dt>
              <dd className="relative isolate mx-auto grid size-36 place-items-center font-display font-bold text-white sm:size-44">
                <span aria-hidden className="turn star8 absolute inset-0 -z-10 bg-accent" />
                <span aria-hidden className="star8 absolute inset-2.5 -z-10 bg-brand" />
                <span className={f.count ? "text-5xl sm:text-6xl" : "text-xl sm:text-[1.7rem]"}>{f.count ? <CountUp to={f.count} /> : f.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        {school.official && school.official.length > 0 && (
          <dl data-reveal className="mt-10 grid divide-line border-y border-line max-lg:divide-y sm:max-lg:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:divide-x">
            {school.official.map((o) => (
              <div key={o.label} className="px-4 py-3 text-center">
                <dt className="text-sm text-muted">{o.label}</dt>
                <dd className="font-semibold">{o.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>}

      {about.paragraphs.length + about.points.length > 0 && <section id="about" className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div data-reveal className="mx-auto w-full max-w-sm"><ArchPicture src={about.image} alt={about.imageAlt} /></div>
          <div data-reveal style={order(1)}>
            <h2 className="title">{about.title}</h2>
            <span aria-hidden className="stitch mt-3" />
            {about.paragraphs.map((p) => <p key={p} className="mt-5 text-lg text-muted">{p}</p>)}
            <ul className="mt-7 space-y-3">
              {about.points.map((p) => <li key={p} className="flex gap-3 text-lg font-medium"><span aria-hidden className="star8 mt-1.5 size-5 shrink-0 bg-accent" /> {p}</li>)}
            </ul>
          </div>
        </div>
      </section>}

      {verse && (
        <section aria-label={t("আয়াত")} className="border-y-4 border-accent bg-[#fbf4df]">
          <figure data-reveal className="wrap py-12 text-center sm:py-16">
            <blockquote>
              <p lang="ar" dir="rtl" className="line font-arabic text-5xl leading-[1.9] text-brand sm:text-7xl sm:leading-[1.9]">{verse.arabic}</p>
              <p style={order(1)} className="line mt-3 font-display text-2xl font-semibold sm:text-3xl">{verse.meaning}</p>
            </blockquote>
            <figcaption className="mt-2 text-muted">{verse.source}</figcaption>
          </figure>
        </section>
      )}

      {school.levels.length > 0 && <section id="academics" className="section">
        <div className="wrap">
          <SectionTitle title={t("শিক্ষা কার্যক্রম")} text={school.levelsIntro} />
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {school.levels.map((l, i) => (
              <li key={i} data-reveal style={order(i)} className="group flex flex-col">
                <div className="mihrab girih grid aspect-[7/4] place-items-center bg-brand pt-6 text-accent transition-colors duration-300 group-hover:bg-brand-deep sm:aspect-square">
                  <span lang="ar" dir="rtl" aria-hidden className="font-arabic text-5xl leading-[1.8]">{l.arabic}</span>
                </div>
                <Card className="flex-1 gap-0 rounded-t-none border-t-4 border-t-accent px-5 py-5">
                  <h3 className="text-2xl font-bold text-brand">{l.name}</h3>
                  <p className="font-semibold">{l.range}</p>
                  <p className="mt-2 text-muted">{l.text}</p>
                  <ul aria-label={t("বিষয়")} className="mt-4 flex flex-wrap gap-1.5">
                    {l.subjects.split(", ").map((x) => <li key={x}><Badge variant="secondary" className="px-2.5 py-0.5 text-sm">{x}</Badge></li>)}
                  </ul>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>}

      {hifz && (
        <section id="hifz" className="section girih bg-brand text-white">
          <div className="wrap">
            <h2 className="text-3xl font-bold sm:text-4xl">{hifz.title}</h2>
            <p className="mt-3 max-w-2xl text-lg text-white/90">{hifz.text}</p>
            <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {hifz.stages.map((s, i) => (
                <li key={i} data-reveal style={order(i)}>
                  <span aria-hidden className="flex items-center gap-3">
                    <span className="star8 grid size-14 shrink-0 place-items-center bg-accent font-display text-xl font-bold text-ink">{t((i + 1).toLocaleString("bn-BD"))}</span>
                    <span className="draw flex-1" />
                  </span>
                  <h3 className="mt-3 text-2xl font-bold">{s.name}</h3>
                  <p className="mt-1 text-white/90">{s.text}</p>
                </li>
              ))}
            </ol>
            <Paras />
          </div>
        </section>
      )}

      {school.day.length > 0 && <section id="day" className="section">
        <div className="wrap">
          <SectionTitle title={t("ফজর থেকে মাগরিব")} text={t("নামাজের সময় ধরে সাজানো একটি দিন। সময়ে চাপ দিলে সূর্য সেখানে চলে যাবে।")} />
          <SunDay steps={school.day} label={t(`${school.terms.in} একটি দিন`)} />
        </div>
      </section>}

      {school.facilities.length > 0 && <section id="facilities" className="section bg-brand-tint">
        <div className="wrap">
          <SectionTitle title={t("পড়ার জায়গাগুলো")} />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {school.facilities.map((f, i) => (
              <article key={i} data-reveal style={order(i)} className="group">
                {f.image && <div className="overflow-hidden rounded-t-[999px] rounded-b-lg border-4 border-white shadow-lg"><Image src={f.image} alt={f.alt} width={900} height={600} className="aspect-square w-full object-cover transition-[scale] duration-700 group-hover:scale-105" /></div>}
                <h3 className="mt-5 text-center text-2xl font-bold text-brand">{f.title}</h3>
                <p className="mx-auto mt-1 max-w-xs text-center text-muted">{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>}

      {school.clubs.length > 0 && <section id="clubs" className="section">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <SectionTitle title={t("আসরের পরের আসর")} text={t("পড়ার বাইরে কণ্ঠ, ভাষা আর হাতের কাজের চর্চা।")} />
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {school.clubs.map((c, i) => (
                <li key={i} data-reveal style={order(i)} className="flex flex-wrap items-baseline justify-between gap-x-4 py-4">
                  <h3 className="text-2xl font-semibold">{c.name}</h3>
                  <p className="text-muted">{c.when}</p>
                </li>
              ))}
            </ul>
          </div>
          <Image data-reveal src="/demo/bd-calligraphy.svg" alt={t("ক্যালিগ্রাফিতে আরবি শব্দ ইলম, অর্থ জ্ঞান")} width={900} height={600} className="w-full rounded-xl shadow-lg" />
        </div>
      </section>}

      {school.care && (
        <section id="care" className="section bg-[#fbf4df]">
          <div className="wrap">
            <SectionTitle title={t("আবাসিক জীবন")} text={t("বাড়ি থেকে দূরে, তবু বাড়ির মতো যত্নে।")} />
            <div className="mt-10 grid gap-10 lg:grid-cols-[1.7fr_1fr]">
              <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
                {school.care.map((c, i) => {
                  const Icon = ICONS[c.icon];
                  return (
                    <li key={c.title} data-reveal style={order(i % 2)}>
                      <span aria-hidden className="star8 grid size-18 place-items-center bg-brand text-accent"><Icon size={28} /></span>
                      <h3 className="mt-3 text-2xl font-bold">{c.title}</h3>
                      <p className="mt-1 text-lg text-muted">{c.text}</p>
                    </li>
                  );
                })}
              </ul>
              {school.bag && (
                <Card data-reveal className="gap-4 self-start p-7">
                  <h3 className="flex items-center gap-3 text-2xl font-bold text-brand"><Luggage size={32} aria-hidden className="shrink-0" /> {t("সঙ্গে যা আনবেন")}</h3>
                  <ul className="space-y-2.5 text-lg font-medium">
                    {school.bag.map((b) => <li key={b} className="flex gap-3"><Check aria-hidden className="mt-1 shrink-0 text-brand" /> {b}</li>)}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </section>
      )}

      {!school.without?.includes("recitation") && <Telawat />}
      {!school.without?.includes("anthem") && <Anthem />}
      <Questions school={school} t={t} />
      <Notices school={school} t={t} />
      <Pictures school={school} t={t} />
      <Teachers school={school} />

      {donation && (
        <section id="donation" className="section girih bg-accent text-ink">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold sm:text-4xl">{donation.title}</h2>
                <p className="mt-3 max-w-2xl text-lg">{donation.text}</p>
              </div>
              <Button asChild size="xl"><a href={`tel:${contact.phoneHref}`}><Phone aria-hidden /> {t("দান করতে ফোন করুন")}</a></Button>
            </div>
            <ul className="mt-9 grid gap-5 md:grid-cols-3">
              {donation.funds.map((f, i) => (
                <Card key={f.name} asChild className="gap-2 border-0 p-7">
                  <li data-reveal style={order(i)}>
                    <h3 className="text-2xl font-bold text-brand">{f.name}</h3>
                    <p className="text-lg">{f.text}</p>
                  </li>
                </Card>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Events school={school} t={t} />
      <Admission school={school} t={t} />
      <Contact school={school} />
    </SchoolShell>
  );
}
