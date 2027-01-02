"use client";

import { createContext, useContext, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { KINDS, PANELS, type Kind, type PanelName } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";
import { Bridge } from "./bridge";
import { Road } from "./road";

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
    <div role="group" aria-label={t("প্রতিষ্ঠানের ধরন")} className={`picker relative isolate inline-flex flex-wrap gap-1 rounded-md p-1 ${dark ? "bg-black/25" : "border border-line bg-white"}`}>
      <span aria-hidden className={`picker-pill -z-10 rounded-md ${dark ? "bg-white" : "bg-brand"}`} />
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
type Frame = { children: React.ReactNode; className?: string; style?: CSSProperties };
const Browser = ({ children, className = "", style }: Frame) => (
  <div style={style} className={`overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-black/10 ${className}`}>
    <div aria-hidden className="flex h-7 items-center gap-1.5 bg-slate-200 px-3">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-slate-400" />)}</div>
    {children}
  </div>
);
/** When a device lands in the hero, and how far it drifts as the page is scrolled. */
const lands = (delay: string, drift: string) => ({ "--delay": delay, "--drift": drift }) as CSSProperties;
const Phone = ({ children, className = "", style }: Frame) => (
  <div style={style} className={`overflow-hidden rounded-[1.6rem] border-6 border-ink bg-ink shadow-2xl ${className}`}><div className="overflow-hidden rounded-[1.2rem]">{children}</div></div>
);

export function Hero() {
  const t = useT();
  const { kind } = useKind();
  const k = KINDS[kind];
  return (
    <section className="relative isolate overflow-hidden bg-brand-deep text-white transition-colors duration-500">
      <div className="site-wrap hero-text pt-10 sm:pt-14">
        <KindPicker dark />
        <div className="mt-6 grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.25fr_1fr]">
          <h1 className="text-[2.6rem] leading-[1.25] font-bold sm:text-6xl sm:leading-[1.22]"><span key={kind} className="swap inline-block">{t(k.title)}</span> {t("চলুক এক জায়গা থেকে")}</h1>
          <div>
            <p key={kind} className="swap max-w-xl text-lg text-white/90">{t(k.text)}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#contact" className="btn btn-accent">{t("ডেমো চান")} <ArrowRight size={18} aria-hidden /></a>
              <a href="#live" className="btn border border-white/70 hover:bg-white hover:text-brand">{t("কীভাবে কাজ করে দেখুন")}</a>
            </div>
          </div>
        </div>
      </div>
      {/* The three panels on one bridge: teacher, head, student. */}
      <div className="relative mt-10 h-[29rem] sm:mt-16 sm:h-[33rem]">
        <Bridge />
        <div className="site-wrap relative h-full">
          <Browser style={lands("0.35s", "2rem")} className="device mx-auto lg:w-[64%]"><Shots first name="head" alt={t("প্রধানের ড্যাশবোর্ড")} width={1600} height={1000} sizes="(min-width: 1024px) 50rem, 100vw" /></Browser>
          <Phone style={lands("0.6s", "-2rem")} className="device absolute top-36 left-7 w-36 sm:top-44 sm:left-10 sm:w-48 lg:top-28 lg:w-56"><Shots name="teacher" alt={t("মোবাইলে হাজিরা নেওয়া")} width={780} height={1600} sizes="224px" /></Phone>
          <Phone style={lands("0.8s", "-2rem")} className="device absolute top-44 right-7 w-36 sm:top-56 sm:right-10 sm:w-48 lg:top-28 lg:w-56"><Shots name="student" alt={t("মোবাইলে শিক্ষার্থীর প্যানেল")} width={780} height={1600} sizes="224px" /></Phone>
        </div>
        <Road />
      </div>
    </section>
  );
}

/** The bridge's cables again, behind the open panel. */
const Fan = () => (
  <svg viewBox="0 0 800 600" preserveAspectRatio="xMaxYMin slice" aria-hidden className="absolute inset-0 -z-10 size-full" stroke="color-mix(in oklab, var(--brand) 78%, white)" strokeWidth="2">
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M820 ${-60 + i * 12}L${-420 + i * 80} 600`} />)}
  </svg>
);

const ROLES = [["head", "প্রধানের প্যানেল", "প্রধানের ড্যাশবোর্ড"], ["teacher", "শিক্ষকের প্যানেল", "মোবাইলে হাজিরা নেওয়া"], ["student", "শিক্ষার্থীর প্যানেল", "শিক্ষার্থীর ড্যাশবোর্ড"]] as const;

export function Panels() {
  const t = useT();
  const { kind } = useKind();
  const [open, setOpen] = useState<PanelName>("head");
  return (
    <section id="panels" className="section">
      <div className="site-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2 className="title max-w-2xl">{t("প্রত্যেকের জন্য আলাদা প্যানেল")}</h2>
          <KindPicker />
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-12">
          <div className="border-t border-line">
            {ROLES.map(([name, title]) => (
              <div key={name} className="border-b border-line">
                <h3><button type="button" aria-expanded={open === name} aria-controls={`panel-${name}`} onClick={() => setOpen(name)} className={`flex min-h-16 w-full items-center justify-between gap-4 text-left text-2xl font-bold transition-colors ${open === name ? "text-brand" : "text-muted hover:text-brand"}`}>{t(title)}<ArrowRight size={22} aria-hidden className={`shrink-0 transition-[rotate] max-lg:rotate-90 ${open === name ? "" : "opacity-50"}`} /></button></h3>
                <div id={`panel-${name}`} hidden={open !== name} className="pb-6">
                  <p className="text-lg text-muted">{t(KINDS[kind][name])}</p>
                  <ul className="mt-4 space-y-2">
                    {PANELS[name](kind).map((x, i) => <li key={x} style={{ "--i": i } as CSSProperties} className="item flex gap-3 font-medium"><Check size={20} aria-hidden className="mt-1 shrink-0 text-brand" />{t(x)}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <div data-reveal className="relative isolate h-88 overflow-hidden rounded-md bg-brand transition-colors duration-500 sm:h-[36rem]">
            <Fan />
            {ROLES.map(([name, , alt]) => (
              <div key={name} aria-hidden={open !== name} className={`absolute inset-0 transition-[opacity,translate,scale] duration-500 ease-out ${open === name ? "" : "translate-y-16 scale-95 opacity-0"}`}>
                {name === "head"
                  ? <Browser className="absolute top-8 left-6 w-[48rem] sm:top-14 sm:left-14 sm:w-[56rem]"><Shots name="head" alt={t(alt)} width={1600} height={1000} sizes="56rem" /></Browser>
                  : <Phone className="absolute top-8 left-1/2 w-56 -translate-x-1/2 sm:top-14 sm:w-72"><Shots name={name} alt={t(alt)} width={780} height={1600} sizes="288px" /></Phone>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
