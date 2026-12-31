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
  return { title: (await getT())(`শিক্ষার্থী প্যানেল | ${school?.name ?? ""}`), robots: { index: false } };
}

export default async function StudentLayout({ params, children }: { params: Promise<{ school: string }>; children: React.ReactNode }) {
  // The login is a demo in the browser, so this exists only on the developer's machine. Replace with a
  // session check on the server for this school and student before going live, and send only that
  // student's own records: the demo store holds the whole school.
  if (!company.demo) notFound();
  const school = getSchool((await params).school);
  if (!school) notFound();
  return (
    <SignedIn place={school.slug} role="student" login={`/${school.slug}/login`}>
      <PanelProvider school={school}>
        <PanelShell role="student">{children}</PanelShell>
      </PanelProvider>
    </SignedIn>
  );
}
