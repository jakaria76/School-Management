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
  return { title: (await getT())(`${school?.terms.headOf ?? ""} প্যানেল | ${school?.name ?? ""}`), robots: { index: false } };
}

export default async function PanelLayout({ params, children }: { params: Promise<{ school: string }>; children: React.ReactNode }) {
  // The login is real, but the records are still made up and kept in the browser.
  if (!company.demo) notFound();
  const school = getSchool((await params).school);
  if (!school) notFound();
  return (
    <Gate place={school.slug} role="head">
      <PanelProvider school={school}>
        <PanelShell role="head">{children}</PanelShell>
      </PanelProvider>
    </Gate>
  );
}
