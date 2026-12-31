import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SchoolShell } from "@/components/school-shell";
import { getSchools } from "@/lib/schools";
import { getT, shownSchool } from "@/lib/i18n/server";

type Props = { params: Promise<{ school: string; id: string }> };

export const generateStaticParams = () => getSchools().flatMap((s) => s.notices.map((n) => ({ school: s.slug, id: n.id })));

async function find(params: Props["params"]) {
  const { school: slug, id } = await params;
  const school = await shownSchool(slug);
  return { school, notice: school?.notices.find((n) => n.id === id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { school, notice } = await find(params);
  return school && notice ? { title: `${notice.title} | ${school.name}`, description: notice.text } : {};
}

export default async function NoticePage({ params }: Props) {
  const t = await getT();
  const { school, notice } = await find(params);
  if (!school || !notice) notFound();
  return (
    <SchoolShell school={school}>
      <article className="wrap section min-h-[60vh]">
        <div className="max-w-2xl">
          <p className="font-medium text-muted">{notice.day} {notice.month} {notice.year}</p>
          <h1 className="title mt-2">{notice.title}</h1>
          <div className="mt-6 space-y-5 text-lg">
            {notice.body.map((p) => <p key={p}>{p}</p>)}
          </div>
          <Link href={`/${school.slug}/notices`} className="btn btn-brand mt-10">
            <ArrowLeft size={18} aria-hidden /> {t("সব নোটিশ")}
          </Link>
        </div>
      </article>
    </SchoolShell>
  );
}
