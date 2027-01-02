import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Atom, Check, Mic, Music, Palette } from "lucide-react";
import { Anthem } from "@/components/anthem";
import { Telawat } from "@/components/telawat";
import { KindergartenHome } from "@/components/kindergarten/home";
import { MadrasaHome } from "@/components/madrasa/home";
import { CountUp } from "@/components/motion";
import { NoticeTicker } from "@/components/notice-ticker";
import { ClassStairs } from "@/components/school/class-stairs";
import { DayWalk } from "@/components/school/day-walk";
import { DayClock } from "@/components/kindergarten/day-clock";
import { SchoolShell } from "@/components/school-shell";
import { Admission, Contact, Events, Notices, order, Pictures, Questions, Teachers } from "@/components/school-sections";
import { SectionTitle } from "@/components/section-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getT, shownSchool } from "@/lib/i18n/server";

const COLUMNS: Record<number, string> = { 1: "max-lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };
const CLUB_ICONS = { debate: Mic, science: Atom, music: Music, art: Palette };
// The colours of a rickshaw's painted plates.
const CLUB_COLOURS = ["#b3202c", "#0f6b4f", "#1f4f9c", "#8a2a6b"];

export default async function SchoolPage({ params }: { params: Promise<{ school: string }> }) {
  const t = await getT();
  const school = await shownSchool((await params).school);
  if (!school) notFound();
  if (school.type === "kindergarten") return <KindergartenHome school={school} t={t} />;
  if (school.type === "madrasa") return <MadrasaHome school={school} t={t} />;
  const { hero, admission, about } = school;
  // The stairs need every class once; the walk is drawn for a school day of six parts.
  const classes = school.levels.flatMap((l) => l.classes ?? []);
  const stairs = school.levels.every((l) => l.classes) && classes.length > 2 && new Set(classes.map((c) => c.name)).size === classes.length;
  const mosaic = school.facilities.length === 4 && school.facilities.every((f) => f.image);
  const walk = school.type === "school" && school.day.length === 6;
  const heroActions = (
    <>
      {admission.open && (
        <Button asChild variant="accent" size="xl">
          <a href="#admission">{t(`${admission.session} সালে ভর্তির আবেদন`)} <ArrowRight aria-hidden /></a>
        </Button>
      )}
      <Button asChild variant="outline" size="xl" className={hero.scene ? "" : "border-white/70 bg-transparent text-white hover:border-white hover:bg-white hover:text-brand"}>
        <a href="#contact">{t(`${school.terms.place} ঘুরে দেখুন`)}</a>
      </Button>
    </>
  );

  return (
    <SchoolShell school={school}>
        {hero.scene ? (
          <section className="overflow-hidden bg-gradient-to-b from-[#cfe7f5] to-[#fff3dc]">
            <div className="wrap hero-text relative z-10 flex flex-col items-center pt-8 text-center sm:pt-10">
              <h1 className="max-w-4xl text-4xl leading-[1.35] font-bold text-brand sm:text-5xl sm:leading-[1.35]">{hero.title}</h1>
              <p className="mt-3 max-w-2xl text-lg">{hero.text}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">{heroActions}</div>
            </div>
            {/* The top third of the picture is empty sky, which the words above stand in. */}
            <Image src={hero.image} alt={hero.imageAlt ?? ""} width={1600} height={720} preload className="relative left-1/2 -mt-26 w-full max-w-none min-w-[56rem] -translate-x-1/2 lg:-mt-[13%]" />
          </section>
        ) : (
          <section className="relative isolate overflow-hidden bg-brand-deep text-white">
            <Image src={hero.image} alt="" fill preload sizes="100vw" className="hero-image -z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-brand-deep/75 md:bg-transparent md:bg-gradient-to-r md:from-brand-deep md:via-brand-deep/85 md:to-brand-deep/10" />
            <div className="wrap py-20 sm:py-28 lg:py-36">
              <div className="hero-text max-w-2xl">
                <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl lg:leading-[1.25]">{hero.title}</h1>
                <p className="mt-6 max-w-xl text-lg text-white/95">{hero.text}</p>
                <div className="mt-9 flex flex-wrap gap-3">{heroActions}</div>
              </div>
            </div>
          </section>
        )}

        <NoticeTicker slug={school.slug} notices={school.notices.map(({ id, title }) => ({ id, title }))} />

        {school.facts.length + (school.official?.length ?? 0) > 0 && <section aria-label={t("এক নজরে")} className="wrap pt-12 sm:pt-16">
          <Card data-reveal className="gap-0 overflow-hidden py-0">
            <dl className={`grid grid-cols-2 gap-px bg-line ${COLUMNS[school.facts.length] ?? ""}`}>
              {school.facts.map((f) => (
                <div key={f.label} className="flex flex-col-reverse justify-end bg-white px-4 py-6 text-center max-lg:odd:last:col-span-2">
                  <dt className="leading-snug text-muted">{f.label}</dt>
                  <dd className="font-display text-4xl leading-tight font-bold text-brand sm:text-5xl sm:leading-tight">{f.count ? <CountUp to={f.count} /> : f.value}</dd>
                </div>
              ))}
            </dl>
            {school.official && school.official.length > 0 && (
              <dl className={`grid gap-px border-t border-line bg-line sm:grid-cols-2 ${COLUMNS[school.official.length] ?? ""}`}>
                {school.official.map((o) => (
                  <div key={o.label} className="flex flex-wrap justify-between gap-x-3 bg-brand-tint px-4 py-3 sm:max-lg:odd:last:col-span-2 lg:flex-col lg:items-center">
                    <dt className="text-sm text-muted">{o.label}</dt>
                    <dd className="font-semibold">{o.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Card>
        </section>}

        {about.paragraphs.length + about.points.length > 0 && <section id="about" className="section">
          <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Image data-reveal src={about.image} alt={about.imageAlt} width={1800} height={1200} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2] w-full rounded-xl object-cover shadow-lg" />
            <div data-reveal style={order(1)}>
              <h2 className="title">{about.title}</h2>
              <span aria-hidden className="stitch mt-3" />
              {about.paragraphs.map((p) => <p key={p} className="mt-5 text-lg text-muted">{p}</p>)}
              <ul className="mt-7 space-y-3">
                {about.points.map((p) => (
                  <li key={p} className="flex gap-3 font-medium">
                    <Check className="mt-1 shrink-0 text-brand" size={20} aria-hidden /> {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>}

        <Notices school={school} t={t} />

        {school.levels.length > 0 && <section id="academics" className="section">
          <div className="wrap">
            {stairs ? <>
              <SectionTitle title={t(school.classes.includes("দশম") || school.demo ? "সিঁড়ি বেয়ে দশম শ্রেণি" : "শিক্ষা কার্যক্রম")} text={t("যেকোনো ধাপে চাপ দিন, বোর্ডে সেই শ্রেণির পড়া ভেসে উঠবে।")} />
              <ClassStairs levels={school.levels} label={t("শিক্ষা কার্যক্রম")} />
            </> : <>
              <SectionTitle title={t("শিক্ষা কার্যক্রম")} />
              <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {school.levels.map((l, i) => (
                  <Card key={i} asChild className="gap-0 border-t-4 border-t-accent p-6">
                    <li data-reveal style={order(i % 3)}>
                      <h3 className="text-2xl font-bold text-brand">{l.name}</h3>
                      <p className="font-semibold">{l.range}</p>
                      <p className="mt-2 text-lg text-muted">{l.text}</p>
                      <ul aria-label={t("বিষয়")} className="mt-4 flex flex-wrap gap-2">
                        {l.subjects.split(", ").map((x) => <li key={x}><Badge variant="secondary" className="px-3 py-1 text-base">{x}</Badge></li>)}
                      </ul>
                    </li>
                  </Card>
                ))}
              </ul>
            </>}
          </div>
        </section>}

        {school.day.length > 0 && (walk ? <section id="day" className="bg-gradient-to-b pt-16 sm:pt-24 from-white to-[#bfe0f2]">
          <div className="wrap"><SectionTitle title={t(`${school.terms.in} একটি দিন`)} text={t("সময়ে চাপ দিন, মেয়েটির সঙ্গে স্কুলের দিনটা ঘুরে দেখুন।")} /></div>
          <DayWalk steps={school.day} label={t(`${school.terms.in} একটি দিন`)} />
        </section> : <section id="day" className="section bg-brand-tint">
          <div className="wrap">
            <SectionTitle title={t(`${school.terms.in} একটি দিন`)} text={t("সময়ে চাপ দিন, ঘড়ির কাঁটা সেখানে চলে যাবে।")} />
            <DayClock steps={school.day} label={t(`${school.terms.in} একটি দিন`)} />
          </div>
        </section>)}

        {school.facilities.length + school.clubs.length > 0 && <section id="facilities" className="section">
          <div className="wrap">
            {school.facilities.length > 0 && <SectionTitle title={t("ক্লাসরুমের বাইরেও শেখা")} />}
            {/* Four pictures fit together as one; any other number stands in rows. */}
            {school.facilities.length > 0 && <div className={`mt-10 grid gap-5 ${mosaic ? "sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {school.facilities.map((f, i) => (
                <article key={i} data-reveal style={order(i % 4)} className={`group flex flex-col overflow-hidden rounded-xl bg-brand text-white shadow-md ${!mosaic ? "" : i === 0 ? "sm:col-span-2 lg:row-span-2" : i === 1 ? "sm:col-span-2" : ""}`}>
                  {f.image && <div className={`relative flex-1 overflow-hidden ${!mosaic ? "min-h-56" : i === 0 ? "min-h-60 sm:min-h-96" : i === 1 ? "min-h-60" : "min-h-44"}`}>
                    <Image src={f.image} alt={f.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className={`object-cover transition-[scale] duration-700 group-hover:scale-105 ${i === 1 ? "object-[50%_85%]" : ""}`} />
                  </div>}
                  <div className="px-5 py-4">
                    <h3 className="text-2xl font-bold">{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                </article>
              ))}
            </div>}
            {school.clubs.length > 0 && <h2 id="clubs" className="text-2xl font-bold text-brand not-first:mt-16 sm:text-3xl">{t("ছুটির পরের ক্লাব")}</h2>}
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {school.clubs.map((c, i) => {
                const Icon = CLUB_ICONS[c.icon ?? "art"];
                return (
                  <li key={i} data-reveal style={{ ...order(i), background: CLUB_COLOURS[i % 4] }} className="group rounded-xl p-2 text-white">
                    <div className="flex h-full flex-col items-center rounded-lg border-2 border-dashed border-[#ffd34d] px-2 py-6 sm:px-4 sm:py-7 text-center">
                      <Icon aria-hidden size={52} strokeWidth={1.6} className="text-[#ffd34d] transition-transform duration-300 group-hover:scale-115 group-hover:-rotate-6" />
                      <h3 className="mt-3 text-xl font-bold sm:text-2xl">{c.name}</h3>
                      <p>{c.when}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>}

        {!school.without?.includes("recitation") && <Telawat />}
        {!school.without?.includes("anthem") && <Anthem />}

        {school.year && school.year.length > 0 && (
          <section id="year" className="section">
            <div className="wrap">
              <SectionTitle title={t(`বছরজুড়ে ${school.terms.place}`)} text={t("জানুয়ারির নতুন বই থেকে ডিসেম্বরের ফল, এক নজরে শিক্ষাবর্ষ।")} />
              <ol className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
                {school.year.map((m, i) => (
                  <li key={i} data-reveal style={order(i % 6)} className="overflow-hidden rounded-lg border border-line bg-white shadow-sm transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <p className={`px-4 py-1.5 font-semibold ${m.exam ? "bg-accent text-ink" : "bg-brand text-white"}`}>{m.month}</p>
                    <p className="px-4 py-4 font-display text-xl leading-snug font-bold">{m.title}</p>
                  </li>
                ))}
              </ol>
              {school.year.some((m) => m.exam) && <p className="mt-4 flex items-center gap-2 text-muted"><span aria-hidden className="size-4 rounded-sm bg-accent" /> {t("পরীক্ষার মাস")}</p>}
            </div>
          </section>
        )}

        <Teachers school={school} />
        <Pictures school={school} t={t} />
        <Events school={school} t={t} />
        <Admission school={school} t={t} />

        <Questions school={school} t={t} />
        <Contact school={school} />
    </SchoolShell>
  );
}
