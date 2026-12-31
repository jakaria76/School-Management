import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ChevronDown, Phone } from "lucide-react";
import { AdmissionForm } from "@/components/admission-form";
import { CampusContact } from "@/components/campus-contact";
import { Gallery } from "@/components/gallery";
import { CountUp } from "@/components/motion";
import { NoticeList } from "@/components/notice-list";
import { NoticeTicker } from "@/components/notice-ticker";
import { SchoolShell } from "@/components/school-shell";
import { TeacherMarquee } from "@/components/teacher-marquee";
import { getT, shownSchool } from "@/lib/i18n/server";

// Position in a row, used to stagger the reveal animation.
const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default async function SchoolPage({ params }: { params: Promise<{ school: string }> }) {
  const t = await getT();
  const school = await shownSchool((await params).school);
  if (!school) notFound();
  const { hero, admission, about, head, contact } = school;

  return (
    <SchoolShell school={school}>
        <section className="relative isolate overflow-hidden bg-brand-deep text-white">
          <Image src={hero.image} alt="" fill preload sizes="100vw" className="hero-image -z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-brand-deep/75 md:bg-transparent md:bg-gradient-to-r md:from-brand-deep md:via-brand-deep/85 md:to-brand-deep/10" />
          <div className="wrap py-20 sm:py-28 lg:py-36">
            <div className="hero-text max-w-2xl">
              <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl lg:leading-[1.25]">{hero.title}</h1>
              <p className="mt-6 max-w-xl text-lg text-white/95">{hero.text}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                {admission.open && (
                  <a href="#admission" className="btn btn-accent">
                    {t(`${admission.session} সালে ভর্তির আবেদন`)} <ArrowRight size={18} aria-hidden />
                  </a>
                )}
                <a href="#contact" className="btn border border-white/70 hover:bg-white hover:text-brand">{t(`${school.terms.place} ঘুরে দেখুন`)}</a>
              </div>
            </div>
          </div>
        </section>

        <NoticeTicker slug={school.slug} notices={school.notices.map(({ id, title }) => ({ id, title }))} />

        <section aria-label={t("এক নজরে")} className="border-b border-line">
          <dl className="wrap grid grid-cols-2 gap-y-6 py-8 lg:grid-cols-4">
            {school.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse border-l-4 border-accent pl-4">
                <dt className="leading-snug text-muted">{f.label}</dt>
                <dd className="font-display text-2xl leading-tight min-[360px]:text-3xl font-bold text-brand">{f.count ? <CountUp to={f.count} /> : f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {school.verse && (
          <section aria-label={t("আয়াত")} className="bg-brand-tint">
            <figure className="wrap py-10 text-center sm:py-12">
              <blockquote>
                <p lang="ar" dir="rtl" className="font-arabic text-4xl leading-loose text-brand sm:text-5xl sm:leading-loose">{school.verse.arabic}</p>
                <p className="mt-2 text-lg font-medium sm:text-xl">{school.verse.meaning}</p>
              </blockquote>
              <figcaption className="mt-1 text-muted">{school.verse.source}</figcaption>
            </figure>
          </section>
        )}

        <section id="about" className="section">
          <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Image data-reveal src={about.image} alt={about.imageAlt} width={1800} height={1200} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-md object-cover" />
            <div data-reveal style={order(1)}>
              <h2 className="title">{about.title}</h2>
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
        </section>

        <section id="notices" className="section bg-brand-tint">
          <div className="wrap grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <div>
              <h2 className="title">{t("নোটিশ বোর্ড")}</h2>
              <NoticeList slug={school.slug} notices={school.notices.slice(0, 4)} />
              <Link href={`/${school.slug}/notices`} className="btn btn-brand mt-7">
                {t("সব নোটিশ দেখুন")} <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <figure data-reveal className="self-start rounded-md bg-brand p-7 text-white sm:p-9">
              <h2 className="text-2xl font-bold">{head.title}</h2>
              <blockquote className="mt-4 space-y-4 text-lg text-white/95">
                {head.message.map((m) => <p key={m}>{m}</p>)}
              </blockquote>
              <figcaption className="mt-6 border-t border-white/30 pt-4">
                <span className="block text-lg font-semibold">{head.name}</span>
                <span className="text-white/85">{head.role}</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="academics" className="section">
          <div className="wrap">
            <h2 className="title">{t("শিক্ষা কার্যক্রম")}</h2>
            <p className="mt-3 max-w-2xl text-lg text-muted">{school.levelsIntro}</p>
            <div className="mt-10 border-t-2 border-brand">
              {school.levels.map((l) => (
                <article key={l.name} data-reveal className="grid gap-x-8 gap-y-2 border-b border-line py-7 md:grid-cols-[1fr_1.5fr_1.1fr]">
                  <div>
                    <h3 className="text-2xl font-bold">{l.name}</h3>
                    <p className="font-medium text-brand">{l.range}</p>
                  </div>
                  <p className="text-lg">{l.text}</p>
                  <p className="text-muted">{l.subjects}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section bg-brand text-white">
          <div className="wrap">
            <h2 className="text-3xl font-bold sm:text-4xl">{t(`${school.terms.in} একটি দিন`)}</h2>
            <ol className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {school.day.map((d, i) => (
                <li key={d.time} data-reveal style={order(i % 3)}>
                  <span aria-hidden className="draw mb-4" />
                  <p className="font-display text-3xl font-bold text-accent">{d.time}</p>
                  <h3 className="mt-1 text-xl font-semibold">{d.title}</h3>
                  <p className="text-white/90">{d.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {school.hifz && (
          <section id="hifz" className="section pb-0 sm:pb-0">
            <div className="wrap">
              <h2 className="title">{school.hifz.title}</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">{school.hifz.text}</p>
              <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                {school.hifz.stages.map((s, i) => (
                  <li key={s.name} data-reveal style={order(i)}>
                    <span aria-hidden className="flex items-center gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand font-display text-xl font-bold text-white">{t((i + 1).toLocaleString("bn-BD"))}</span>
                      <span className="draw flex-1" />
                    </span>
                    <h3 className="mt-4 text-2xl font-bold">{s.name}</h3>
                    <p className="mt-1 text-muted">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <section id="facilities" className="section">
          <div className="wrap">
            <h2 className="title">{t("ক্লাসরুমের বাইরেও শেখা")}</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {school.facilities.map((f, i) => (
                <article key={f.title} data-reveal style={order(i)} className="group">
                  <div className="overflow-hidden rounded-md">
                    <Image src={f.image} alt={f.alt} width={900} height={600} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <h3 className="mt-4 text-2xl font-bold">{f.title}</h3>
                  <p className="mt-1 text-muted">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="clubs" className="pb-16 sm:pb-24">
          <div className="wrap">
            <h2 className="text-2xl font-bold text-brand sm:text-3xl">{t("ক্লাব ও সহশিক্ষা")}</h2>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {school.clubs.map((c, i) => (
                <li key={c.name} data-reveal style={order(i % 2)} className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line py-4">
                  <h3 className="text-xl font-semibold">{c.name}</h3>
                  <p className="text-muted">{c.when}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="teachers" className="section bg-brand-tint">
          <TeacherMarquee teachers={school.campuses.flatMap((c) => c.teachers.map((t) => ({ ...t, campus: school.campuses.length > 1 ? c.name : undefined })))} islamic={school.type === "madrasa"} />
        </section>

        <section id="gallery" className="section">
          <div className="wrap">
            <h2 className="title">{t(`ছবিতে আমাদের ${school.terms.place}`)}</h2>
            <Gallery items={school.gallery} />
          </div>
        </section>

        <section id="events" className="section bg-brand-tint">
          <div className="wrap">
            <h2 className="title">{t("সামনের অনুষ্ঠান")}</h2>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {school.events.map((e, i) => (
                <li key={e.title} data-reveal style={order(i)} className="overflow-hidden rounded-md border border-line bg-white">
                  <p className="flex items-baseline gap-2 bg-brand px-6 py-3 text-white">
                    <span className="font-display text-3xl font-bold">{e.day}</span> {e.month}
                  </p>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold">{e.title}</h3>
                    <p className="mt-2 text-muted">{e.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {admission.open && (
          <section id="admission" className="section bg-brand-deep text-white">
            <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="text-3xl font-bold sm:text-4xl">{t(`${admission.session} শিক্ষাবর্ষে ভর্তি`)}</h2>
                <p className="mt-4 text-lg text-white/90">{admission.note}</p>
                <ol className="mt-8 space-y-6">
                  {admission.steps.map((s, i) => (
                    <li key={s.title} data-reveal className="flex gap-4">
                      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-display text-lg font-bold text-ink">
                        {t((i + 1).toLocaleString("bn-BD"))}
                      </span>
                      <div>
                        <h3 className="text-xl font-semibold">{s.title}</h3>
                        <p className="text-white/90">{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <dl className="mt-9 divide-y divide-white/25 border-y border-white/25">
                  {admission.dates.map((d) => (
                    <div key={d.label} className="flex flex-wrap justify-between gap-x-4 py-3">
                      <dt>{d.label}</dt>
                      <dd className="font-semibold">{d.date}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div data-reveal className="self-start">
                <AdmissionForm classes={admission.classes} email={contact.email} phone={contact.phone} campuses={school.campuses.map((c) => c.name)} schoolName={school.name} />
              </div>
            </div>
          </section>
        )}

        {school.donation && (
          <section id="donation" className="section border-b border-line">
            <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <h2 className="title">{school.donation.title}</h2>
                <p className="mt-4 text-lg text-muted">{school.donation.text}</p>
                <a href={`tel:${contact.phoneHref}`} className="btn btn-brand mt-7"><Phone size={18} aria-hidden /> {t("দান করতে ফোন করুন")}</a>
              </div>
              <ul className="divide-y divide-line border-y border-line">
                {school.donation.funds.map((f) => (
                  <li key={f.name} data-reveal className="grid gap-x-6 py-5 sm:grid-cols-[1fr_1.6fr]">
                    <h3 className="text-xl font-semibold text-brand">{f.name}</h3>
                    <p>{f.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section id="faq" className="section">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.8fr]">
            <h2 className="title">{t("অভিভাবকদের সাধারণ প্রশ্ন")}</h2>
            <div className="border-t border-line">
              {school.faq.map((f) => (
                <details key={f.q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="pb-6 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section bg-brand-tint">
          <CampusContact name={school.name} campuses={school.campuses.map(({ teachers: _, ...c }) => c)} email={contact.email} hours={contact.hours} />
        </section>
    </SchoolShell>
  );
}
