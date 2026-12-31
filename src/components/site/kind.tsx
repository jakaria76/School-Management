"use client";

import { createContext, useContext, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { KINDS, type Kind } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";

const Context = createContext<{ kind: Kind; setKind: (kind: Kind) => void }>(null!);
export const useKind = () => useContext(Context);
const kinds = Object.keys(KINDS) as Kind[];

/** Choosing a kind of institution recolours the whole page, as the product does for each one. */
export function KindProvider({ children }: { children: React.ReactNode }) {
  const [kind, setKind] = useState<Kind>("school");
  return (
    <Context value={{ kind, setKind }}>
      <div style={{ "--brand": KINDS[kind].brand, "--accent": KINDS[kind].accent } as CSSProperties}>{children}</div>
    </Context>
  );
}

export function KindPicker({ dark = false }: { dark?: boolean }) {
  const t = useT();
  const { kind, setKind } = useKind();
  return (
    <div role="group" aria-label={t("প্রতিষ্ঠানের ধরন")} className={`inline-flex flex-wrap gap-1 rounded-md p-1 ${dark ? "bg-black/25" : "border border-line bg-white"}`}>
      {kinds.map((k) => (
        <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} className={`min-h-11 rounded-md px-3 font-semibold transition-colors sm:px-5 ${k === kind ? (dark ? "bg-white text-brand" : "bg-brand text-white") : dark ? "text-white hover:bg-white/15" : "hover:bg-brand-tint"}`}>
          {t(KINDS[k].label)}
        </button>
      ))}
    </div>
  );
}

/** All kinds are laid on each other, so changing kind fades instead of flashing. */
function Shots({ name, alt, width, height, sizes, first = false }: { name: string; alt: string; width: number; height: number; sizes: string; first?: boolean }) {
  const t = useT();
  const { kind } = useKind();
  return (
    <div className="relative" style={{ aspectRatio: `${width} / ${height}` }}>
      {kinds.map((k) => (
        <Image key={k} src={`/product/${k}-${name}.webp`} alt={k === kind ? `${t(KINDS[k].label)}: ${alt}` : ""} aria-hidden={k !== kind} fill sizes={sizes} preload={first && k === "school"} className={`object-cover object-top transition-opacity duration-500 ${k === kind ? "" : "opacity-0"}`} />
      ))}
    </div>
  );
}
function Browser({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-black/10">
      <div aria-hidden className="flex h-7 items-center gap-1.5 bg-slate-200 px-3">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-slate-400" />)}</div>
      {children}
    </div>
  );
}
const Phone = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`overflow-hidden rounded-[1.6rem] border-6 border-ink bg-ink shadow-2xl ${className}`}><div className="overflow-hidden rounded-[1.2rem]">{children}</div></div>
);

export function Hero() {
  const t = useT();
  const { kind } = useKind();
  const k = KINDS[kind];
  return (
    <section className="overflow-hidden bg-brand-deep text-white transition-colors duration-500">
      <div className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-20">
        <div className="hero-text">
          <KindPicker dark />
          <h1 className="mt-7 text-4xl font-bold sm:text-5xl lg:min-h-[2.6em] xl:text-6xl xl:leading-[1.25]"><span className="text-accent">{t(k.title)}</span> {t("চলুক এক জায়গা থেকে")}</h1>
          <p className="mt-5 max-w-xl text-lg text-white/90 lg:min-h-21">{t(k.text)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className="btn btn-accent">{t("ডেমো চান")} <ArrowRight size={18} aria-hidden /></a>
            <a href="#institutions" className="btn border border-white/70 hover:bg-white hover:text-brand">{t("প্রতিষ্ঠানগুলো দেখুন")}</a>
          </div>
        </div>
        <div className="relative pb-16 sm:pb-24 lg:mr-[max(-22rem,calc(30rem-50vw))]">
          <Browser><Shots first name="site" alt={t("প্রতিষ্ঠানের নিজস্ব ওয়েবসাইট")} width={1600} height={1000} sizes="(min-width: 1024px) 55vw, 100vw" /></Browser>
          <Phone className="absolute bottom-0 left-4 w-28 sm:left-8 sm:w-40 lg:-left-8"><Shots name="student" alt={t("মোবাইলে শিক্ষার্থীর প্যানেল")} width={780} height={1500} sizes="160px" /></Phone>
        </div>
      </div>
    </section>
  );
}

export function Panels() {
  const t = useT();
  const k = KINDS[useKind().kind];
  return (
    <section id="panels" className="section">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2 className="title max-w-2xl">{t("প্রত্যেকের জন্য আলাদা প্যানেল")}</h2>
          <KindPicker />
        </div>
        <div data-reveal className="mt-10 grid items-center gap-8 lg:grid-cols-[1.9fr_1fr] lg:gap-12">
          <Browser><Shots name="head" alt={t("প্রধানের ড্যাশবোর্ড")} width={1600} height={1000} sizes="(min-width: 1024px) 42rem, 100vw" /></Browser>
          <div><h3 className="text-2xl font-bold">{t("প্রধানের প্যানেল")}</h3><p className="mt-3 text-lg text-muted">{t(k.head)}</p></div>
        </div>
        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-8">
          {([["teacher", "শিক্ষকের প্যানেল", k.teacher, "মোবাইলে হাজিরা নেওয়া"], ["student", "শিক্ষার্থীর প্যানেল", k.student, "শিক্ষার্থীর ড্যাশবোর্ড"]] as const).map(([name, title, text, alt]) => (
            <div key={name} data-reveal className="grid items-center gap-x-8 gap-y-6 overflow-hidden rounded-md bg-brand-tint px-6 pt-8 sm:grid-cols-[1fr_13rem] sm:px-8">
              <div className="sm:pb-8"><h3 className="text-2xl font-bold">{t(title)}</h3><p className="mt-3 text-lg text-muted">{t(text)}</p></div>
              <div className="mx-auto h-80 w-52 overflow-hidden"><Phone><Shots name={name} alt={t(alt)} width={780} height={1600} sizes="208px" /></Phone></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
