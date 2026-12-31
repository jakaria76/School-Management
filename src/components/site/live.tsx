"use client";

import { useDeferredValue, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Check, MapPin, Minus, Search, Users } from "lucide-react";
import { Crest } from "@/components/crest";
import { bn, company, type PublicData } from "@/lib/site";
import { useKind } from "./kind";
import { useT } from "@/lib/i18n/provider";

/** Until there is a database, the admin panel's changes live in this browser only,
 *  so on the developer's machine they are read from there. Left out of production. */
function useLive(initial: PublicData) {
  const [data, setData] = useState(initial);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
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
    <section id="institutions" className="section bg-brand-tint">
      <div className="wrap">
        <h2 className="title">{t("যেসব প্রতিষ্ঠান আমাদের সঙ্গে আছে")}</h2>
        <p className="mt-3 text-lg text-muted">{t(`${bn(institutions.length)}টি প্রতিষ্ঠান, ${sum((i) => i.branches.length)}টি ব্রাঞ্চ, ${sum((i) => i.students)} জন শিক্ষার্থী${company.demo ? " (নমুনা তালিকা)" : ""}`)}</p>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label={t("ধরন অনুযায়ী দেখুন")} className="flex flex-wrap gap-2">
            {[["", "সব"] as const, ...types].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={type === id} onClick={() => setType(id)} className={`btn-sm ${type === id ? "btn-brand" : "btn-line"}`}>
                {t(label)} <span className="text-sm font-normal">{t(bn(id ? institutions.filter((i) => i.type === id).length : institutions.length))}</span>
              </button>
            ))}
          </div>
          <div className="relative lg:w-72">
            <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("নাম বা এলাকা দিয়ে খুঁজুন")} placeholder={t("নাম বা এলাকা দিয়ে খুঁজুন")} className="field mt-0 pl-10" />
          </div>
        </div>
        <p role="status" className="sr-only">{t(`${bn(shown.length)}টি প্রতিষ্ঠান দেখানো হচ্ছে`)}</p>

        {shown.length === 0 && <p className="mt-10 text-center text-lg text-muted">{t("এই খোঁজে কোনো প্রতিষ্ঠান পাওয়া যায়নি।")}</p>}
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => (
            <li key={i.slug} style={{ "--brand": i.theme.brand, "--accent": i.theme.accent } as CSSProperties} className="group relative flex flex-col overflow-hidden rounded-md border border-line bg-white transition-shadow has-[a:hover]:shadow-lg">
              <div className="flex items-center gap-4 border-b-4 border-accent bg-brand p-5 text-white">
                <Crest crescent={i.type === "madrasa"} className="h-14 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-xl leading-snug font-bold">{t(i.name)}</h3>
                  <p className="text-white/90">{t(i.typeLabel)}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="flex gap-2.5"><MapPin size={18} className="mt-1 shrink-0 text-brand" aria-hidden /> {t(i.address)}</p>
                <p className="mt-1.5 flex gap-2.5"><Users size={18} className="mt-1 shrink-0 text-brand" aria-hidden /> {t(`${bn(i.students)} জন শিক্ষার্থী`)}</p>
                {i.branches.length > 1 && <p className="mt-1.5 flex gap-2.5"><Building2 size={18} className="mt-1 shrink-0 text-brand" aria-hidden /> <span>{t(`${bn(i.branches.length)}টি ব্রাঞ্চ: ${i.branches.map((b) => b.replace(" ব্রাঞ্চ", "")).join(", ")}`)}</span></p>}
                <div className="mt-auto pt-4">
                  {i.website ? (
                    <Link href={`/${i.slug}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand after:absolute after:inset-0 group-hover:underline">{t("ওয়েবসাইট দেখুন")}<span className="sr-only">: {t(i.name)}</span> <ArrowRight size={18} aria-hidden /></Link>
                  ) : (
                    <p className="flex min-h-11 items-center text-muted">{t("ওয়েবসাইট তৈরি হচ্ছে")}</p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Plans({ initial }: { initial: PublicData }) {
  const t = useT();
  const { plans, features } = useLive(initial);
  const { kind } = useKind();
  const rows = features.filter((f) => !f.madrasaOnly || kind === "madrasa");
  return (
    <section id="plans" className="section">
      <div className="wrap">
        <h2 className="title">{t("প্যাকেজ ও মূল্য")}</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t("মূল্য প্রতি মাসে, প্রতি ব্রাঞ্চের জন্য। একটি ব্রাঞ্চ থাকলে একটির মূল্যই দেবেন।")}</p>
        <div className="mt-8 overflow-x-auto rounded-md border border-line">
          <table className="w-full table-fixed text-center">
            <thead>
              <tr className="bg-brand text-white">
                <th scope="col" className="w-[31%] p-2.5 text-left font-semibold sm:p-5">{t("সুবিধা")}</th>
                {plans.map((p) => (
                  <th key={p.id} scope="col" className="px-1 py-4 align-top font-normal sm:p-5">
                    <span className="block text-xs font-semibold min-[360px]:text-sm sm:text-lg">{t(p.name)}</span>
                    <span className="block font-display text-base leading-tight font-bold text-accent min-[360px]:text-lg sm:text-3xl">{t(`৳${bn(p.price)}`)}</span>
                    <span className="text-sm text-white/90">{t("প্রতি মাসে")}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="p-2.5 text-left font-medium max-sm:text-sm sm:px-5">{t("শিক্ষার্থী")}</th>
                {plans.map((p) => <td key={p.id} className="p-2 font-semibold max-sm:text-sm">{t(p.studentLimit ? `${bn(p.studentLimit)} পর্যন্ত` : "যত খুশি")}</td>)}
              </tr>
              {rows.map((f) => (
                <tr key={f.id} className="border-t border-line">
                  <th scope="row" className="p-2.5 text-left font-medium max-sm:text-sm sm:px-5">{t(f.label)}</th>
                  {plans.map((p) => {
                    const has = f.madrasaOnly || p.features.includes(f.id);
                    return <td key={p.id} className="p-2">{has ? <Check className="mx-auto text-brand" size={22} aria-hidden /> : <Minus className="mx-auto text-slate-400" size={20} aria-hidden />}<span className="sr-only">{t(has ? "আছে" : "নেই")}</span></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
