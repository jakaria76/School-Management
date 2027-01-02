import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Crest } from "@/components/crest";
import { LoginForm } from "@/components/login/form";
import { getT, shownSchool } from "@/lib/i18n/server";
import { demoLogins } from "@/lib/panel/accounts";
import { getSchool } from "@/lib/schools";
import { LangButton } from "@/components/lang-button";
import { company } from "@/lib/site";

type Props = { params: Promise<{ school: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await shownSchool((await params).school);
  return school ? { title: (await getT())(`লগইন | ${school.name}`), robots: { index: false } } : {};
}

export default async function LoginPage({ params }: Props) {
  const t = await getT();
  const school = await shownSchool((await params).school);
  if (!school) notFound();
  // The panels and this form are open only while the site is a demo (lib/site.ts).
  const known = getSchool(school.slug);
  const open = company.demo && !!known; // the panels of other institutions are still to come
  const demo = known && demoLogins(known);
  const call = "font-semibold text-brand hover:underline";
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-2">
      <aside className="relative isolate hidden flex-col justify-end overflow-hidden bg-brand-deep p-12 text-white lg:flex xl:p-16">
        <Image src={school.hero.image} alt="" fill priority sizes="50vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-deep via-brand-deep/35 to-transparent" />
        <p className="max-w-lg font-display text-4xl leading-snug font-bold">{school.hero.title}</p>
        <p className="mt-4 max-w-lg text-lg text-white/90">{school.tagline}</p>
      </aside>
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href={`/${school.slug}`} className="inline-flex min-h-11 items-center gap-2 self-start font-medium text-brand hover:underline"><ArrowLeft size={18} aria-hidden /> {t(`${school.terms.of} ওয়েবসাইট`)}</Link>
          <LangButton className="border border-line text-brand hover:border-brand" />
        </div>
        <div className="m-auto w-full max-w-md py-8">
          <Crest crescent={school.type === "madrasa"} logo={school.logo} className="h-16" />
          <h1 className="mt-4 text-3xl leading-tight font-bold text-brand">{school.name}</h1>
          {open ? <>
            <p className="mt-2 mb-7 text-muted">{t("শিক্ষক, শিক্ষার্থী ও অভিভাবক, সবাই নিজের মোবাইল নম্বর দিয়ে ঢুকবেন।")}</p>
            <LoginForm
              place={school.slug}
              demos={!demo ? [] : [{ label: t("শিক্ষার্থী\u200c"), phone: demo.student }, { label: t("শিক্ষক\u200c"), phone: demo.teacher }, { label: school.terms.head, phone: demo.head }]}
              help={<>
                <p>{t(`${school.terms.of} অফিসে যোগাযোগ করুন:`)} <a href={`tel:${school.contact.phoneHref}`} className={call}>{school.contact.phone}</a>{t("। অফিস থেকে নতুন পাসওয়ার্ড দেওয়া হবে।")}</p>
                <p>{school.terms.head}: {t("সফটওয়্যারের সাপোর্টে ফোন করুন:")} <a href={`tel:${company.phoneHref}`} className={call}>{t(company.phone)}</a>{t("। পরিচয় মিলিয়ে নতুন পাসওয়ার্ড দেওয়া হবে।")}</p>
              </>}
            />
          </> : <p className="mt-3 text-muted">{t(`${school.terms.head}, শিক্ষক ও শিক্ষার্থীদের লগইন শিগগিরই এখানে চালু হবে।`)}</p>}
        </div>
      </main>
    </div>
  );
}
