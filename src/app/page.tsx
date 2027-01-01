import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Mail, Phone } from "lucide-react";
import { Crest } from "@/components/crest";
import { RevealOnScroll } from "@/components/motion";
import { Day } from "@/components/site/day";
import { DemoForm } from "@/components/site/demo-form";
import { Header } from "@/components/site/header";
import { Hero, KindProvider, Panels } from "@/components/site/kind";
import { Institutions, Plans } from "@/components/site/live";
import { demoData, TYPES } from "@/lib/admin/data";
import { publicData } from "@/lib/public-data";
import { bn, company, faq, KINDS, siteLinks, SPECIAL, steps, type Kind } from "@/lib/site";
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
        <Day />
        <Panels />

        <section id="kinds" aria-labelledby="kinds-title">
          <div className="site-wrap pb-10"><h2 id="kinds-title" className="title">{t("প্রতিষ্ঠান যেমন, সফটওয়্যারও তেমন")}</h2></div>
          <div className="grid lg:grid-cols-3">
            {(Object.keys(KINDS) as Kind[]).map((k) => (
              <article key={k} style={{ "--brand": KINDS[k].brand, "--accent": KINDS[k].accent } as CSSProperties} className="flex flex-col bg-brand text-white">
                <div className="relative h-56 sm:h-72"><Image src={SPECIAL[k].photo} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /></div>
                <div className="flex flex-1 flex-col px-5 py-8 sm:px-8 xl:px-10 xl:py-10">
                  <h3 className="text-3xl font-bold">{t(KINDS[k].label)}</h3>
                  <ul className="mt-4 mb-7 space-y-2 text-lg">{SPECIAL[k].points.map((x) => <li key={x} className="flex gap-3"><Check size={21} aria-hidden className="mt-1.5 shrink-0 text-accent" />{t(x)}</li>)}</ul>
                  <Link href={`/${KINDS[k].site}`} className="btn btn-accent mt-auto self-start">{t("ডেমো ওয়েবসাইট দেখুন")}<span className="sr-only">: {t(KINDS[k].label)}</span> <ArrowRight size={18} aria-hidden /></Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="start" className="section">
          <div className="site-wrap">
            <h2 className="title">{t("যেভাবে শুরু হবে")}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
              {steps.map((s, i) => (
                <li key={s.title} data-reveal style={{ "--i": i } as CSSProperties} className="md:pr-10">
                  <div className="flex items-center"><span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-accent font-display text-2xl font-bold text-ink">{t(bn(i + 1))}</span>{i < steps.length - 1 && <span aria-hidden className="draw ml-4 flex-1 max-md:hidden md:-mr-6" />}</div>
                  <h3 className="mt-5 text-2xl font-bold">{t(s.title)}</h3>
                  <p className="mt-2 text-lg text-muted">{t(s.text)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Plans initial={data} />
        <Institutions initial={data} />

        <section id="faq" className="section border-t border-line">
          <div className="site-wrap grid gap-8 lg:grid-cols-[1fr_1.8fr]">
            <div>
              <h2 className="title">{t("সাধারণ প্রশ্ন")}</h2>
              <p className="mt-3 text-lg text-muted">{t("অন্য কিছু জানতে চাইলে ফোন করুন।")}</p>
              <a href={`tel:${company.phoneHref}`} className="mt-2 inline-flex min-h-11 items-center gap-2.5 text-xl font-semibold text-brand hover:underline"><Phone size={20} aria-hidden /> {t(company.phone)}</a>
            </div>
            <div className="border-t border-line">
              {faq.map((f) => (
                <details key={f.q} name="faq" className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                    {t(f.q)}
                    <ChevronDown className="shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="max-w-2xl pb-6 text-muted">{t(f.a)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section bg-brand text-white transition-colors duration-500">
          <div className="site-wrap grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold sm:text-5xl sm:leading-tight">{t("আপনার প্রতিষ্ঠানের জন্য ডেমো চান")}</h2>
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
      <footer className="bg-brand-deep text-white transition-colors duration-500">
        <div className="site-wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-4"><Crest className="h-14 shrink-0" /><div><p className="font-display text-2xl font-bold">{t(company.name)}</p><p className="text-white/85">{t(company.tagline)}</p></div></div>
            <p className="mt-5 max-w-sm text-white/85">{t("স্কুল, কিন্ডারগার্টেন ও মাদ্রাসার প্রধান, শিক্ষক ও অভিভাবকের মধ্যে সেতু।")}</p>
          </div>
          {([
            ["এই পাতায়", siteLinks.map(([id, label]) => [`#${id}`, label])],
            ["ডেমো ওয়েবসাইট", (Object.keys(KINDS) as Kind[]).map((k) => [`/${KINDS[k].site}`, KINDS[k].label])],
            ["যোগাযোগ", [[`tel:${company.phoneHref}`, company.phone], [`mailto:${company.email}`, company.email], ["#contact", "ডেমো চান"]]],
          ] as [string, [string, string][]][]).map(([title, links]) => (
            <nav key={title} aria-label={t(title)}>
              <p className="font-display text-lg font-bold">{t(title)}</p>
              <ul className="mt-2">{links.map(([href, label]) => <li key={href}><a href={href} className="inline-flex min-h-10 items-center text-white/85 hover:text-white hover:underline">{t(label)}</a></li>)}</ul>
            </nav>
          ))}
        </div>
      </footer>
      <RevealOnScroll />
    </KindProvider>
  );
}
