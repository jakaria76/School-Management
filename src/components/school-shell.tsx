import Link from "next/link";
import { Clock, Phone } from "lucide-react";
import type { School } from "@/lib/schools";
import { Crest } from "./crest";
import { RevealOnScroll } from "./motion";
import { QuickActions } from "./quick-actions";
import { SiteHeader } from "./site-header";
import { getT } from "@/lib/i18n/server";

// Top bar, header and footer shared by every public page of a school.
export async function SchoolShell({ school, children }: { school: School; children: React.ReactNode }) {
  const t = await getT();
  const { contact, admission } = school;
  const home = `/${school.slug}`;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">
        {t("মূল অংশে যান")}
      </a>
      <div className="bg-brand-deep text-sm text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-2">
          <a href={`tel:${contact.phoneHref}`} className="flex items-center gap-2 hover:underline">
            <Phone size={15} aria-hidden /> {contact.phone}
          </a>
          <p className="hidden items-center gap-2 sm:flex">
            <Clock size={15} aria-hidden /> {contact.hours}
          </p>
        </div>
      </div>
      <SiteHeader slug={school.slug} name={school.name} tagline={school.tagline} admissionOpen={admission.open} crescent={school.type === "madrasa"} />
      <main id="main">{children}</main>
      <footer className="bg-brand-deep text-white">
        <div className="wrap flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Crest crescent={school.type === "madrasa"} className="h-14 shrink-0" />
            <div>
              <p className="font-display text-xl font-bold">{school.name}</p>
              <p className="text-white/85">{school.campuses.length > 1 ? school.campuses.map((c) => c.name).join(", ") : contact.address}</p>
            </div>
          </div>
          <nav aria-label={t("ফুটার মেনু")} className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={`${home}/notices`} className="hover:underline">{t("সব নোটিশ")}</Link>
            <Link href={`${home}#events`} className="hover:underline">{t("অনুষ্ঠান")}</Link>
            {admission.open && <Link href={`${home}#admission`} className="hover:underline">{t("ভর্তি")}</Link>}
            <Link href={`${home}#faq`} className="hover:underline">{t("সাধারণ প্রশ্ন")}</Link>
            <Link href={`${home}/login`} className="hover:underline">{t("লগইন")}</Link>
          </nav>
        </div>
        <p className="border-t border-white/20 py-5 text-center text-sm text-white/85">© {school.name}</p>
      </footer>
      <QuickActions phoneHref={contact.phoneHref} />
      <RevealOnScroll />
    </>
  );
}
