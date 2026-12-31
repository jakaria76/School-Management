import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ChevronDown, Mail, Phone } from "lucide-react";
import { Crest } from "@/components/crest";
import { RevealOnScroll } from "@/components/motion";
import { DemoForm } from "@/components/site/demo-form";
import { Header } from "@/components/site/header";
import { Hero, KindProvider, Panels } from "@/components/site/kind";
import { Institutions, Plans } from "@/components/site/live";
import { demoData, TYPES } from "@/lib/admin/data";
import { publicData } from "@/lib/public-data";
import { bn, company, faq, steps } from "@/lib/site";
import { getT } from "@/lib/i18n/server";

const title = `${company.name} | স্কুল, কিন্ডারগার্টেন ও মাদ্রাসার সফটওয়্যার`;
const description = "ওয়েবসাইট, হাজিরা, ফি, ফল, হোমওয়ার্ক ও নোটিশ এক সফটওয়্যারে। প্রধান, শিক্ষক ও শিক্ষার্থীর আলাদা প্যানেল।";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const shown = { title: t(title), description: t(description) };
  return {
    ...shown,
    openGraph: { ...shown, type: "website", locale: "bn_BD", images: ["/product/school-head.webp"] },
    robots: company.demo ? { index: false } : undefined,
  };
}

export default async function Home() {
  const t = await getT();
  const data = publicData(demoData);
  return (
    <KindProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">{t("মূল অংশে যান")}</a>
      <Header />
      <main id="main">
        <Hero />
        <Institutions initial={data} />
        <Panels />

        <section id="start" className="section bg-brand-tint">
          <div className="wrap">
            <h2 className="title">{t("যেভাবে শুরু হবে")}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} data-reveal style={{ "--i": i } as CSSProperties}>
                  <span aria-hidden className="font-display text-4xl font-bold text-brand">{t(bn(i + 1))}</span>
                  <span aria-hidden className="draw mt-2" />
                  <h3 className="mt-5 text-xl font-bold">{t(s.title)}</h3>
                  <p className="mt-2 text-muted">{t(s.text)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Plans initial={data} />

        <section id="faq" className="section border-t border-line">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.8fr]">
            <h2 className="title">{t("সাধারণ প্রশ্ন")}</h2>
            <div className="border-t border-line">
              {faq.map((f) => (
                <details key={f.q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {t(f.q)}
                    <ChevronDown className="shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="pb-6 text-muted">{t(f.a)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section bg-brand text-white">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">{t("আপনার প্রতিষ্ঠানের জন্য ডেমো চান")}</h2>
              <p className="mt-4 text-lg text-white/90">{t("প্রতিষ্ঠানের কথা জানান। কোন প্যাকেজ আপনার জন্য ঠিক হবে, তা নিয়ে কথা বলে নেব।")}</p>
              <address className="mt-8 space-y-4 text-lg not-italic">
                <p className="flex gap-3"><Phone className="mt-1 shrink-0 text-accent" aria-hidden /> <a href={`tel:${company.phoneHref}`} className="hover:underline">{t(company.phone)}</a></p>
                <p className="flex gap-3"><Mail className="mt-1 shrink-0 text-accent" aria-hidden /> <a href={`mailto:${company.email}`} className="hover:underline">{company.email}</a></p>
              </address>
            </div>
            <DemoForm types={Object.values(TYPES).map(t)} />
          </div>
        </section>
      </main>
      <footer className="bg-brand-deep text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10">
          <div className="flex items-center gap-4"><Crest className="h-12 shrink-0" /><div><p className="font-display text-xl font-bold">{t(company.name)}</p><p className="text-white/85">{t(company.tagline)}</p></div></div>
          <nav aria-label={t("ফুটার মেনু")} className="flex flex-wrap gap-x-6 gap-y-2">
            {[["institutions", "প্রতিষ্ঠান"], ["panels", "প্যানেল"], ["plans", "প্যাকেজ"], ["faq", "প্রশ্ন"], ["contact", "যোগাযোগ"]].map(([id, label]) => <a key={id} href={`#${id}`} className="py-1 hover:underline">{t(label)}</a>)}
          </nav>
        </div>
      </footer>
      <RevealOnScroll />
    </KindProvider>
  );
}
