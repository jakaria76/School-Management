import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignedIn } from "@/components/login/signed-in";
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
  // The login is a demo in the browser, so this exists only on the developer's machine. Replace with a
  // session check on the server for this school and role before going live.
  if (!company.demo) notFound();
  const school = getSchool((await params).school);
  if (!school) notFound();
  return (
    <SignedIn place={school.slug} role="head" login={`/${school.slug}/login`}>
      <PanelProvider school={school}>
        <PanelShell role="head">{children}</PanelShell>
      </PanelProvider>
    </SignedIn>
  );
}
