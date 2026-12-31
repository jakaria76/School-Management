import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeList } from "@/components/notice-list";
import { SchoolShell } from "@/components/school-shell";
import { getT, shownSchool } from "@/lib/i18n/server";

type Props = { params: Promise<{ school: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await shownSchool((await params).school);
  return school ? { title: (await getT())(`নোটিশ বোর্ড | ${school.name}`) } : {};
}

export default async function NoticesPage({ params }: Props) {
  const t = await getT();
  const school = await shownSchool((await params).school);
  if (!school) notFound();
  return (
    <SchoolShell school={school}>
      <div className="wrap section min-h-[60vh]">
        <h1 className="title">{t("নোটিশ বোর্ড")}</h1>
        <NoticeList slug={school.slug} notices={school.notices} />
      </div>
    </SchoolShell>
  );
}
