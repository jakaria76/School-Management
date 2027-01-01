"use client";

import { useDeferredValue, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Check, LogIn, Minus, Plus, Search } from "lucide-react";
import { Crest } from "@/components/crest";
import { bn, company, type PublicData } from "@/lib/site";
import { useKind } from "./kind";
import { useT } from "@/lib/i18n/provider";

/** Until there is a database, the admin panel's changes live in this browser only,
 *  so on the developer's machine they are read from there. Left out of production. */
function useLive(initial: PublicData) {
  const [data, setData] = useState(initial);
  useEffect(() => {
    if (!company.demo) return;
    let stop = () => {};
    let gone = false;
    Promise.all([import("@/lib/admin/store"), import("@/lib/public-data")]).then(([{ readAdmin, ADMIN_KEY }, { publicData }]) => {
      if (gone) return;
      const load = () => setData(publicData(readAdmin()));
      const sync = (e: StorageEvent) => e.key === ADMIN_KEY && load();
      load();
      window.addEventListener("storage", sync);
      stop = () => window.removeEventListener("storage", sync);
    });
    return () => { gone = true; stop(); };
  }, []);
  return data;
}

export function Institutions({ initial }: { initial: PublicData }) {
  const t = useT();
  const { institutions } = useLive(initial);
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query).trim().toLowerCase();
  const types = [...new Map(institutions.map((i) => [i.type, i.typeLabel]))];
  const shown = institutions.filter((i) => (!type || i.type === type) && (!q || [i.name, i.address, i.typeLabel, ...i.branches].some((v) => v.toLowerCase().includes(q) || t(v).toLowerCase().includes(q))));
  const sum = (n: (i: (typeof institutions)[number]) => number) => bn(institutions.reduce((a, i) => a + n(i), 0));

  return (
    <section id="institutions" className="section">
      <div className="site-wrap">
        <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1fr_24rem]">
          <div>
            <h2 className="title">{t("আপনার প্রতিষ্ঠান খুঁজে লগইন করুন")}</h2>
            <p className="mt-3 text-lg text-muted">{t(`${bn(institutions.length)}টি প্রতিষ্ঠান, ${sum((i) => i.branches.length)}টি ব্রাঞ্চ, ${sum((i) => i.students)} জন শিক্ষার্থী${company.demo ? " (নমুনা তালিকা)" : ""}`)}</p>
          </div>
          <div className="relative">
            <Search size={20} aria-hidden className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("নাম বা এলাকা দিয়ে খুঁজুন")} placeholder={t("নাম বা এলাকা দিয়ে খুঁজুন")} className="field mt-0 min-h-14 pl-12 text-lg" />
          </div>
        </div>
        <div role="group" aria-label={t("ধরন অনুযায়ী দেখুন")} className="mt-7 flex flex-wrap gap-2">
          {[["", "সব"] as const, ...types].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={type === id} onClick={() => setType(id)} className={`btn-sm ${type === id ? "btn-brand" : "btn-line"}`}>
              {t(label)} <span className="text-sm font-normal">{t(bn(id ? institutions.filter((i) => i.type === id).length : institutions.length))}</span>
            </button>
          ))}
        </div>
        <p role="status" className="sr-only">{t(`${bn(shown.length)}টি প্রতিষ্ঠান দেখানো হচ্ছে`)}</p>

        {shown.length === 0 && <p className="mt-10 text-center text-lg text-muted">{t("এই খোঁজে কোনো প্রতিষ্ঠান পাওয়া যায়নি।")}</p>}
        <ul className="mt-8 grid gap-x-12 lg:grid-cols-2">
          {shown.map((i) => (
            <li key={i.slug} style={{ "--brand": i.theme.brand, "--accent": i.theme.accent } as CSSProperties} className="flex items-center gap-x-4 gap-y-3 border-t border-line py-5 max-sm:flex-wrap">
              <Crest crescent={i.type === "madrasa"} className="h-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="text-xl leading-snug font-bold">{t(i.name)}</h3>
                <p className="leading-relaxed text-muted">{t(i.typeLabel)}, {t(i.address)}</p>
                <p className="leading-relaxed text-muted">{t(`${bn(i.students)} জন শিক্ষার্থী`)}{i.branches.length > 1 && <>, {t(`${bn(i.branches.length)}টি ব্রাঞ্চ`)}</>}</p>
              </div>
              {i.website ? (
                <div className="flex shrink-0 gap-2 max-sm:w-full">
                  <Link href={`/${i.slug}`} className="btn-sm btn-line max-sm:flex-1">{t("ওয়েবসাইট")}<span className="sr-only">: {t(i.name)}</span></Link>
                  <Link href={`/${i.slug}/login`} className="btn-sm btn-brand max-sm:flex-1"><LogIn size={17} aria-hidden /> {t("লগইন")}<span className="sr-only">: {t(i.name)}</span></Link>
                </div>
              ) : <p className="shrink-0 text-sm text-muted max-sm:w-full max-sm:pl-16">{t("ওয়েবসাইট তৈরি হচ্ছে")}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const MOST_BRANCHES = 20;

export function Plans({ initial }: { initial: PublicData }) {
  const t = useT();
  const { plans, features } = useLive(initial);
  const { kind, setWanted } = useKind();
  const [branches, setBranches] = useState(1);
  const rows = features.filter((f) => !f.madrasaOnly || kind === "madrasa");
  const step = "grid size-12 place-items-center rounded-md border border-slate-400 bg-white text-brand hover:border-brand disabled:opacity-40";
  return (
    <section id="plans" className="section bg-brand-tint transition-colors duration-500">
      <div className="site-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <h2 className="title">{t("প্যাকেজ ও মূল্য")}</h2>
            <p className="mt-3 max-w-2xl text-lg text-muted">{t("মূল্য প্রতি মাসে, প্রতি ব্রাঞ্চের জন্য। একটি ব্রাঞ্চ থাকলে একটির মূল্যই দেবেন।")}</p>
          </div>
          <div role="group" aria-label={t("আপনার কয়টি ব্রাঞ্চ")}>
            <p className="font-semibold">{t("আপনার কয়টি ব্রাঞ্চ")}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <button type="button" onClick={() => setBranches(branches - 1)} disabled={branches === 1} aria-label={t("একটি কমান")} className={step}><Minus size={20} aria-hidden /></button>
              <output aria-live="polite" className="w-16 text-center font-display text-3xl font-bold text-brand">{t(bn(branches))}</output>
              <button type="button" onClick={() => setBranches(branches + 1)} disabled={branches === MOST_BRANCHES} aria-label={t("একটি বাড়ান")} className={step}><Plus size={20} aria-hidden /></button>
            </div>
          </div>
        </div>
        <div className="mt-10 grid overflow-hidden rounded-md bg-white shadow-lg lg:grid-cols-3">
          {plans.map((p) => (
            <div key={p.id} className="flex flex-col border-line p-6 max-lg:not-first:border-t sm:p-8 lg:not-first:border-l">
              <h3 className="text-2xl font-bold">{t(p.name)}</h3>
              <p className="text-muted">{t(p.studentLimit ? `প্রতি ব্রাঞ্চে ${bn(p.studentLimit)} শিক্ষার্থী পর্যন্ত` : "যত খুশি শিক্ষার্থী")}</p>
              <p className="mt-5 font-display text-5xl leading-tight font-bold text-brand">{t(`৳${bn(p.price * branches)}`)}</p>
              <p className="text-muted">{t(branches === 1 ? "প্রতি মাসে" : `প্রতি মাসে, ${bn(branches)}টি ব্রাঞ্চের জন্য`)}</p>
              <ul className="mt-6 mb-8 space-y-2.5">
                {rows.map((f) => {
                  const has = f.madrasaOnly || p.features.includes(f.id);
                  return <li key={f.id} className={`flex gap-3 ${has ? "font-medium" : "text-muted"}`}>{has ? <Check size={21} aria-hidden className="mt-1 shrink-0 text-brand" /> : <Minus size={21} aria-hidden className="mt-1 shrink-0 text-slate-400" />}{t(f.label)}<span className="sr-only">: {t(has ? "আছে" : "নেই")}</span></li>;
                })}
              </ul>
              <a href="#contact" onClick={() => setWanted({ plan: p.name, branches })} className="btn mt-auto border border-brand text-brand hover:bg-brand hover:text-white">{t("এই প্যাকেজ নিন")}<span className="sr-only">: {t(p.name)}</span></a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
