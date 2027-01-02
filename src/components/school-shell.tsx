import Link from "next/link";
import { CalendarDays, Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { School } from "@/lib/schools";
import { Crest } from "./crest";
import { RevealOnScroll } from "./motion";
import { QuickActions } from "./quick-actions";
import { SiteHeader } from "./site-header";
import { today } from "@/lib/bangla-date";
import { getLang, getT } from "@/lib/i18n/server";

/** The government sites parents and teachers look for. Small children come under another ministry, and madrasas under their own division and board. */
const EARLY = [
  ["প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়", "https://mopme.gov.bd"],
  ["প্রাথমিক শিক্ষা অধিদপ্তর", "https://dpe.gov.bd"],
  ["এনসিটিবি পাঠ্যবই", "https://nctb.gov.bd"],
  ["বাংলাদেশ জাতীয় তথ্য বাতায়ন", "https://bangladesh.gov.bd"],
];
const MADRASA = [
  ["কারিগরি ও মাদ্রাসা শিক্ষা বিভাগ", "https://tmed.gov.bd"],
  ["মাদ্রাসা শিক্ষা অধিদপ্তর", "https://dme.gov.bd"],
  ["বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড", "https://bmeb.gov.bd"],
  ["ইসলামিক ফাউন্ডেশন", "https://islamicfoundation.gov.bd"],
  ["বাংলাদেশ জাতীয় তথ্য বাতায়ন", "https://bangladesh.gov.bd"],
];
const GOVERNMENT = [
  ["শিক্ষা মন্ত্রণালয়", "https://moedu.gov.bd"],
  ["মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর", "https://dshe.gov.bd"],
  ["এনসিটিবি পাঠ্যবই", "https://nctb.gov.bd"],
  ["শিক্ষা বোর্ডের ফল", "https://www.educationboardresults.gov.bd"],
  ["বাংলাদেশ জাতীয় তথ্য বাতায়ন", "https://bangladesh.gov.bd"],
];
const HELPLINES = [["৯৯৯", "999", "জাতীয় জরুরি সেবা"], ["১০৯৮", "1098", "শিশু সহায়তা"], ["৩৩৩", "333", "সরকারি তথ্য ও সেবা"]];

const heading = "font-display text-lg font-bold";
const link = "inline-flex min-h-10 items-center gap-2 text-white/85 hover:text-white hover:underline";

// Top bar, header and footer shared by every public page of a school.
export async function SchoolShell({ school, children }: { school: School; children: React.ReactNode }) {
  const t = await getT();
  const { contact, admission } = school;
  const home = `/${school.slug}`;
  const date = today(await getLang());
  const empty = [
    ...(school.about.paragraphs.length + school.about.points.length === 0 ? ["about"] : []),
    ...(school.notices.length + school.head.message.length === 0 ? ["notices"] : []),
    ...(school.levels.length === 0 ? ["academics"] : []),
    ...(school.gallery.length === 0 ? ["gallery"] : []),
    ...(admission.open ? [] : ["admission"]),
  ];
  const eiin = school.official?.find((o) => o.label.includes("EIIN"));
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">
        {t("মূল অংশে যান")}
      </a>
      <div className="bg-brand-deep text-sm text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-2">
          <p className="flex flex-wrap items-center gap-x-2">
            <CalendarDays size={15} aria-hidden /> <span className="max-sm:hidden">{date.common} |</span> <span className="font-semibold text-accent">{date.bangla}</span>
          </p>
          <div className="flex items-center gap-x-6">
            {eiin && <p className="max-md:hidden">{eiin.label}: {eiin.value}</p>}
            {contact.hours && <p className="hidden items-center gap-2 xl:flex"><Clock size={15} aria-hidden /> {contact.hours}</p>}
            <a href={`tel:${contact.phoneHref}`} className="flex items-center gap-2 hover:underline"><Phone size={15} aria-hidden /> {contact.phone}</a>
          </div>
        </div>
      </div>
      <SiteHeader slug={school.slug} name={school.name} tagline={school.tagline} crescent={school.type === "madrasa"} logo={school.logo} empty={empty} />
      <main id="main">{children}</main>
      <footer className="bg-brand-deep text-white">
        <div aria-hidden className="woven" />
        <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.3fr_1.1fr]">
          <div>
            <div className="flex items-center gap-4">
              <Crest crescent={school.type === "madrasa"} logo={school.logo} className="h-14 shrink-0" />
              <div>
                <p className="font-display text-xl leading-snug font-bold">{school.name}</p>
                {eiin && <p className="text-white/85">{eiin.label}: {eiin.value}</p>}
              </div>
            </div>
            <ul className="mt-5 space-y-2 text-white/85">
              {school.campuses.map((c) => <li key={c.id} className="flex gap-2.5"><MapPin size={18} aria-hidden className="mt-1 shrink-0 text-accent" /> {c.address}</li>)}
              {contact.email && <li className="flex gap-2.5"><Mail size={18} aria-hidden className="mt-1 shrink-0 text-accent" /> <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a></li>}
              {contact.whatsapp && <li className="flex gap-2.5"><MessageCircle size={18} aria-hidden className="mt-1 shrink-0 text-accent" /> <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer" className="hover:underline">{t("হোয়াটসঅ্যাপ")}</a></li>}
              {contact.facebook && <li className="flex gap-2.5"><ExternalLink size={18} aria-hidden className="mt-1 shrink-0 text-accent" /> <a href={contact.facebook} target="_blank" rel="noreferrer" className="hover:underline">{t("ফেসবুক পেজ")}</a></li>}
            </ul>
          </div>
          <nav aria-label={t("ফুটার মেনু")}>
            <p className={heading}>{t("এই সাইটে")}</p>
            <ul className="mt-2">
              {[["/notices", "সব নোটিশ"], ...(school.events.length > 0 ? [["#events", "অনুষ্ঠান"]] : []), ...(admission.open ? [["#admission", "ভর্তি"]] : []), ...(school.faq.length > 0 ? [["#faq", "সাধারণ প্রশ্ন"]] : []), ["/login", "লগইন"]].map(([to, label]) => (
                <li key={to}><Link href={`${home}${to}`} className={link}>{t(label)}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t("সরকারি ওয়েবসাইট")}>
            <p className={heading}>{t("সরকারি ওয়েবসাইট")}</p>
            <ul className="mt-2">
              {(school.type === "kindergarten" ? EARLY : school.type === "madrasa" ? MADRASA : GOVERNMENT).map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer" className={link}>{t(label)} <ExternalLink size={14} aria-hidden /></a></li>)}
            </ul>
          </nav>
          <div>
            <p className={heading}>{t("জরুরি নম্বর")}</p>
            <ul className="mt-3 space-y-3">
              {HELPLINES.map(([shown, number, label]) => (
                <li key={number}><a href={`tel:${number}`} className="group flex items-baseline gap-3"><span className="w-16 font-display text-2xl font-bold text-accent">{t(shown)}</span> <span className="text-white/85 group-hover:underline">{t(label)}</span></a></li>
              ))}
            </ul>
          </div>
        </div>
        <p className="border-t border-white/20 py-5 text-center text-sm text-white/85">© {school.name}</p>
      </footer>
      <QuickActions phoneHref={contact.phoneHref} />
      <RevealOnScroll />
    </>
  );
}
