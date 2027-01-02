import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gate } from "@/components/login/gate";
import { PanelShell } from "@/components/panel/shell";
import { PanelProvider } from "@/lib/panel/store";
import { getT } from "@/lib/i18n/server";
import { getSchool } from "@/lib/schools";
import { company } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ school: string }> }): Promise<Metadata> {
  const school = getSchool((await params).school);
  return { title: (await getT())(`শিক্ষার্থী প্যানেল | ${school?.name ?? ""}`), robots: { index: false } };
}

export default async function StudentLayout({ params, children }: { params: Promise<{ school: string }>; children: React.ReactNode }) {
  // The login is real, but the records are still made up and kept in the browser. Before real ones
  // are, the server must send only this student's own: the demo store holds the whole school.
  if (!company.demo) notFound();
  const school = getSchool((await params).school);
  if (!school) notFound();
  return (
    <Gate place={school.slug} role="student">
      <PanelProvider school={school}>
        <PanelShell role="student">{children}</PanelShell>
      </PanelProvider>
    </Gate>
  );
}
