import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { getSchools } from "@/lib/schools";
import { getLang, shownSchool } from "@/lib/i18n/server";

type Props = { params: Promise<{ school: string }>; children: React.ReactNode };

export const generateStaticParams = () => getSchools().map((s) => ({ school: s.slug }));

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const school = await shownSchool((await params).school);
  if (!school) return {};
  const title = `${school.name} | ${school.tagline}`;
  const description = school.hero.text;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: (await getLang()) === "en" ? "en_US" : "bn_BD", images: [school.hero.share ?? school.hero.image] },
    // Demo schools are invented, so keep them out of search results.
    robots: school.demo ? { index: false } : undefined,
  };
}

export default async function SchoolLayout({ params, children }: Props) {
  const school = await shownSchool((await params).school);
  if (!school) notFound();
  // Redeclared on :root so the derived colours in globals.css pick them up.
  const css = `:root{--brand:${school.theme.brand};--accent:${school.theme.accent};--radius-md:${school.theme.radius}}`;
  return (
    <div style={{ "--brand": school.theme.brand, "--accent": school.theme.accent } as CSSProperties}>
      <style>{css}</style>
      {children}
    </div>
  );
}
