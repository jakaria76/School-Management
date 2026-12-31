import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Crest } from "@/components/crest";
import { SchoolLogin } from "@/components/login/school-login";
import { getT, shownSchool } from "@/lib/i18n/server";
import { getSchool } from "@/lib/schools";
import { LangButton } from "@/components/lang-button";

type Props = { params: Promise<{ school: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await shownSchool((await params).school);
  return school ? { title: (await getT())(`লগইন | ${school.name}`), robots: { index: false } } : {};
}

export default async function LoginPage({ params }: Props) {
  const t = await getT();
  const school = await shownSchool((await params).school);
  if (!school) notFound();
  // The panels do not exist on the live site until there is a database, so neither does this form.
  const open = process.env.NODE_ENV !== "production";
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-2">
      <aside className="relative isolate hidden flex-col justify-end overflow-hidden bg-brand-deep p-12 text-white lg:flex xl:p-16">
        <Image src={school.hero.image} alt="" fill priority sizes="50vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-deep via-brand-deep/70 to-brand-deep/20" />
        <p className="max-w-lg font-display text-4xl leading-snug font-bold">{school.hero.title}</p>
        <p className="mt-4 max-w-lg text-lg text-white/90">{school.tagline}</p>
      </aside>
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href={`/${school.slug}`} className="inline-flex min-h-11 items-center gap-2 self-start font-medium text-brand hover:underline"><ArrowLeft size={18} aria-hidden /> {t(`${school.terms.of} ওয়েবসাইট`)}</Link>
          <LangButton className="border border-line text-brand hover:border-brand" />
        </div>
        <div className="m-auto w-full max-w-md py-8">
          <Crest crescent={school.type === "madrasa"} className="h-16" />
          <h1 className="mt-4 text-3xl leading-tight font-bold text-brand">{school.name}</h1>
          {open ? <><p className="mt-1 mb-7 text-lg text-muted">{t("লগইন করে নিজের প্যানেলে ঢুকুন")}</p><SchoolLogin school={getSchool(school.slug)!} /></> : <p className="mt-3 text-muted">{t(`${school.terms.head}, শিক্ষক ও শিক্ষার্থীদের লগইন শিগগিরই এখানে চালু হবে।`)}</p>}
        </div>
      </main>
    </div>
  );
}
