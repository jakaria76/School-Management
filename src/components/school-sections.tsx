import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Quote } from "lucide-react";
import { AdmissionForm } from "@/components/admission-form";
import { CampusContact } from "@/components/campus-contact";
import { Gallery } from "@/components/gallery";
import { NoticeList } from "@/components/notice-list";
import { DateLeaf, SectionTitle } from "@/components/section-title";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { TeacherMarquee } from "@/components/teacher-marquee";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { School } from "@/lib/schools";
import type { Translate } from "@/lib/i18n/translate";

// The sections every kind of institution has on its page, already in the visitor's language.
type Props = { school: School; t: Translate };

/** Position in a row, used to stagger the reveal animation. */
export const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Notices({ school, t }: Props) {
  const { head } = school;
  const headGender = head.gender ?? school.campuses[0].teachers[0]?.gender ?? "male";
  if (school.notices.length === 0 && head.message.length === 0) return null;
  return (
    <section id="notices" className="section bg-brand-tint">
      <div className="wrap grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <div>
          <SectionTitle title={t("নোটিশ বোর্ড")} />
          {school.notices.length === 0 ? <p className="mt-6 text-lg text-muted">{t("এখনো কোনো নোটিশ নেই।")}</p> : <>
            <NoticeList slug={school.slug} notices={school.notices.slice(0, 4)} />
            <Button asChild size="xl" className="mt-7">
              <Link href={`/${school.slug}/notices`}>{t("সব নোটিশ দেখুন")} <ArrowRight aria-hidden /></Link>
            </Button>
          </>}
        </div>
        {head.message.length > 0 && <figure data-reveal className="jamdani self-start overflow-hidden rounded-xl bg-brand p-7 text-white shadow-lg sm:p-9">
          <figcaption className="flex items-center gap-4">
            <TeacherAvatar islamic={school.type === "madrasa"} gender={headGender} photo={head.photo} className="size-20 shrink-0" />
            <span>
              <span className="block font-display text-2xl leading-snug font-bold">{head.name}</span>
              <span className="text-white/85">{head.role}</span>
            </span>
          </figcaption>
          <h2 className="mt-7 flex items-center gap-3 text-2xl font-bold"><Quote className="shrink-0 text-accent" aria-hidden /> {head.title}</h2>
          <blockquote className="mt-3 space-y-4 text-lg text-white/95">
            {head.message.map((m) => <p key={m}>{m}</p>)}
          </blockquote>
        </figure>}
      </div>
    </section>
  );
}

export function Teachers({ school }: Pick<Props, "school">) {
  return (
    <section id="teachers" className="section bg-brand-tint">
      <TeacherMarquee teachers={school.campuses.flatMap((c) => c.teachers.map((t) => ({ ...t, campus: school.campuses.length > 1 ? c.name : undefined })))} islamic={school.type === "madrasa"} />
    </section>
  );
}

export function Pictures({ school, t }: Props) {
  if (school.gallery.length === 0) return null;
  return (
    <section id="gallery" className="section">
      <div className="wrap">
        <SectionTitle title={t(`ছবিতে আমাদের ${school.terms.place}`)} />
        <Gallery items={school.gallery} />
      </div>
    </section>
  );
}

export function Events({ school, t }: Props) {
  if (school.events.length === 0) return null;
  return (
    <section id="events" className="section bg-brand-tint">
      <div className="wrap">
        <SectionTitle title={t("সামনের অনুষ্ঠান")} />
        <ul className={`mt-10 grid gap-5 ${school.events.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"}`}>
          {school.events.map((e, i) => (
            <Card key={e.title} asChild className="group gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
              <li data-reveal style={order(i)}>
                {e.image && <div className="overflow-hidden"><Image src={e.image} alt="" width={900} height={600} className="aspect-[3/2] w-full object-cover transition-[scale] duration-500 group-hover:scale-105" /></div>}
                <div className={`flex items-start gap-4 p-5 ${school.events.length === 4 ? "lg:flex-col" : ""}`}>
                  <DateLeaf day={e.day} month={e.month} />
                  <div>
                    <h3 className="text-xl font-semibold">{e.title}</h3>
                    <p className="mt-1 text-muted">{e.text}</p>
                  </div>
                </div>
              </li>
            </Card>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Admission({ school, t }: Props) {
  const { admission, contact } = school;
  if (!admission.open) return null;
  return (
    <section id="admission" className="section jamdani bg-brand-deep text-white">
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
          {admission.dates.length > 0 && <dl className="mt-9 divide-y divide-white/25 border-y border-white/25">
            {admission.dates.map((d) => (
              <div key={d.label} className="flex flex-wrap justify-between gap-x-4 py-3">
                <dt>{d.label}</dt>
                <dd className="font-semibold">{d.date}</dd>
              </div>
            ))}
          </dl>}
        </div>
        <div data-reveal className="self-start">
          <AdmissionForm classes={admission.classes} email={contact.email} phone={contact.phone} campuses={school.campuses.map((c) => c.name)} schoolName={school.name} />
        </div>
      </div>
    </section>
  );
}

export function Questions({ school, t }: Props) {
  if (school.faq.length === 0) return null;
  return (
    <section id="faq" className="section">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.8fr]">
        <SectionTitle title={t("অভিভাবকদের সাধারণ প্রশ্ন")} />
        <Accordion type="single" collapsible defaultValue="0">
          {school.faq.map((f, i) => (
            <AccordionItem key={f.q} value={String(i)}>
              <AccordionTrigger className="items-center py-5 text-lg font-semibold hover:text-brand hover:no-underline [&>svg]:size-6 [&>svg]:text-brand">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-6 text-base text-muted">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function Contact({ school }: Pick<Props, "school">) {
  const { contact } = school;
  return (
    <section id="contact" className="section bg-brand-tint">
      <CampusContact name={school.name} campuses={school.campuses.map(({ teachers: _, ...c }) => c)} email={contact.email} hours={contact.hours} />
    </section>
  );
}
