"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BellRing, BookOpenCheck, Building2, CalendarClock, CalendarDays, Check, ClipboardList, GraduationCap, HandHeart, BookHeart, Trophy, Wallet, type LucideIcon } from "lucide-react";
import { Crest } from "@/components/crest";
import { CountUp } from "@/components/motion";
import { StudentAvatar } from "@/components/student-avatar";
import { useT } from "@/lib/i18n/provider";
import { bn, type Kind } from "@/lib/site";
import { useKind } from "./kind";

/** When a part of a scene comes. The times below are written for a slower show, and are halved here. */
const at = (s: number, more?: CSSProperties) => ({ "--s": `${s / 2}s`, ...more }) as CSSProperties;
type Scene = { kind: Kind };

/** Something done: the circle fills when its turn comes. */
const Done = ({ s }: { s: number }) => <span style={at(s)} className="step-pop grid size-7 shrink-0 place-items-center rounded-full bg-brand text-white"><Check size={17} strokeWidth={3} aria-hidden /></span>;

function Students({ kind }: Scene) {
  const t = useT();
  const madrasa = kind === "madrasa";
  return (
    <div className="relative mx-auto h-64 max-w-sm">
      <div style={at(0.9)} className="step absolute top-10 right-0 w-44 rotate-6 rounded-md border border-line bg-white p-3.5 shadow-md">
        <p className="border-b border-line pb-1.5 font-display font-bold text-brand">{t(kind === "kindergarten" ? "নিতে আসবেন" : "প্রবেশপত্র")}</p>
        {(kind === "kindergarten" ? ["মা", "বাবা", "নানি"] : ["বাংলা", "ইংরেজি", "গণিত"]).map((x) => <p key={x} className="flex justify-between border-b border-line py-1.5 text-sm last:border-0"><span>{t(x)}</span><Check size={16} aria-hidden className="text-brand" /></p>)}
      </div>
      <div style={at(0.2)} className="step absolute top-0 left-0 w-52 -rotate-3 overflow-hidden rounded-lg border border-line bg-white text-center shadow-xl">
        <div className="flex items-center justify-center gap-2 bg-brand py-2.5 font-display font-bold text-white"><Crest crescent={madrasa} className="h-7" />{t("আইডি কার্ড")}</div>
        <StudentAvatar gender="male" islamic={madrasa} className="mx-auto mt-4 size-20" />
        <p className="mt-2 text-lg leading-snug font-bold">{t("আরিয়ান রহমান")}</p>
        <p className="text-sm text-muted">{t(kind === "school" ? "ষষ্ঠ শ্রেণি (ক)" : kind === "kindergarten" ? "নার্সারি (ক)" : "হিফজ বিভাগ (বালক)")}</p>
        <p className="mb-4 text-sm text-muted">{t("রোল ৩")}</p>
      </div>
    </div>
  );
}

const MARKS = [["বাংলা", 82], ["ইংরেজি", 76], ["গণিত", 91], ["বিজ্ঞান", 85]] as const;
function Results() {
  const t = useT();
  return (
    <div>
      {MARKS.map(([subject, mark], i) => (
        <div key={subject} className="flex items-center gap-4 border-b border-line py-2.5">
          <span className="w-20 shrink-0 font-semibold">{t(subject)}</span>
          <span className="h-3 flex-1 rounded-sm bg-brand-tint"><span style={at(0.2 + i * 0.3, { width: `${mark}%` })} className="step-grow block h-full rounded-sm bg-brand" /></span>
          <span className="w-8 text-right font-display text-lg font-bold"><CountUp to={mark} /></span>
        </div>
      ))}
      <div style={at(2)} className="step mt-5 flex items-center justify-between rounded-md bg-brand-tint px-4 py-3">
        <p className="font-display text-xl font-bold text-brand">{t("জিপিএ")} {t("৪.৭৫")}</p>
        <p style={at(2.5)} className="step-pop rounded-md bg-accent px-3 py-1 font-semibold text-ink">{t("প্রকাশিত")}</p>
      </div>
    </div>
  );
}

const SKILLS = [["কথা বলা ও শোনা", 3], ["অক্ষর ও সংখ্যা চেনা", 2], ["আঁকা ও হাতের কাজ", 3], ["মিলেমিশে থাকা", 1]] as const;
const LEVELS = ["", "শিখছে", "ভালো পারে", "খুব ভালো পারে"];
function Skills() {
  const t = useT();
  return (
    <ul>
      {SKILLS.map(([skill, level], i) => (
        <li key={skill} className="flex items-center justify-between gap-3 border-b border-line py-3">
          <span><span className="block leading-snug font-semibold">{t(skill)}</span><span className="text-sm text-muted">{t(LEVELS[level])}</span></span>
          <span aria-hidden className="flex gap-1.5">{[1, 2, 3].map((n) => <span key={n} className="size-7 rounded-full bg-brand-tint">{n <= level && <span style={at(0.3 + i * 0.35 + n * 0.12)} className="step-pop block size-full rounded-full bg-accent" />}</span>)}</span>
        </li>
      ))}
    </ul>
  );
}

const MONTHS = [["জুলাই", 62], ["আগস্ট", 70], ["সেপ্টেম্বর", 66], ["অক্টোবর", 81], ["নভেম্বর", 88], ["ডিসেম্বর", 96]] as const;
function Fees() {
  const t = useT();
  return (
    <div>
      <div aria-hidden className="flex h-36 items-end gap-2.5 border-b-2 border-line sm:gap-3">
        {MONTHS.map(([m, n], i) => <span key={m} style={at(0.1 + i * 0.12, { height: `${n}%` })} className={`step-rise flex-1 rounded-t-sm ${i === MONTHS.length - 1 ? "bg-accent" : "bg-brand"}`} />)}
      </div>
      <div aria-hidden className="mt-1.5 flex gap-1 text-center text-xs text-muted">{MONTHS.map(([m]) => <span key={m} className="flex-1">{t(m)}</span>)}</div>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-md bg-brand-tint px-4 py-3">
        <p className="leading-snug"><span className="block font-semibold">{t("মাইশা ইসলাম")}</span><span className="text-sm text-muted">{t("ডিসেম্বর মাসের ফি, বিকাশ")}</span></p>
        <p className="flex items-center gap-2.5 font-display text-xl font-bold text-brand">{t("৳১,২০০")}<Done s={1.3} /></p>
      </div>
    </div>
  );
}

const DAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ"];
function Timetable({ kind }: Scene) {
  const t = useT();
  const subjects = kind === "kindergarten" ? ["বাংলা", "আঁকা", "গণিত", "খেলা"] : ["বাংলা", "গণিত", "ইংরেজি", "বিজ্ঞান"];
  return (
    <div className="grid grid-cols-5 gap-1.5 text-center text-sm">
      {DAYS.map((d) => <p key={d} className="pb-1 font-semibold text-muted">{t(d)}</p>)}
      {Array.from({ length: 20 }, (_, i) => {
        const subject = (i + Math.floor(i / 5) * 2) % 4;
        return <p key={i} style={at(0.1 + (i % 5) * 0.12 + Math.floor(i / 5) * 0.2)} className={`step grid h-12 place-items-center overflow-hidden rounded-sm px-0.5 text-[0.8rem] font-semibold ${["bg-brand text-white", "bg-accent text-ink", "bg-brand-tint text-brand", "border border-line"][subject]}`}>{t(subjects[subject])}</p>;
      })}
    </div>
  );
}

function Hifz() {
  const t = useT();
  return (
    <div>
      <div aria-hidden className="grid grid-cols-6 gap-2 sm:grid-cols-10">
        {Array.from({ length: 30 }, (_, i) => <span key={i} className="relative grid h-12 place-items-center overflow-hidden rounded-t-full bg-brand-tint text-sm font-semibold">{i < 12 && <span style={at(0.1 + i * 0.13)} className="step-rise absolute inset-0 bg-brand" />}<span className={`relative ${i < 12 ? "text-white" : "text-muted"}`}>{t(bn(i + 1))}</span></span>)}
      </div>
      <p style={at(1.8)} className="step mt-5 flex items-center justify-between rounded-md bg-brand-tint px-4 py-3 font-display text-xl font-bold text-brand">{t("৩০ পারার ১২ পারা মুখস্থ")}<Done s={2.1} /></p>
    </div>
  );
}

const HOMEWORK = [["গণিত", "৫ নম্বর অনুশীলনী, ১ থেকে ৬ নম্বর অঙ্ক"], ["বাংলা", "‘আমাদের গ্রাম’ নিয়ে দশটি বাক্য"], ["ইংরেজি", "পাঁচটি নতুন শব্দ দিয়ে বাক্য লেখা"]];
const LITTLE = [["বাংলা", "অ থেকে ঔ লেখা"], ["গণিত", "১ থেকে ২০ গোনা"], ["আঁকা", "একটি শাপলা ফুল আঁকা"]];
function Homework({ kind }: Scene) {
  const t = useT();
  return (
    <ul className="space-y-3">
      {(kind === "kindergarten" ? LITTLE : HOMEWORK).map(([subject, text], i) => (
        <li key={subject} style={at(0.2 + i * 0.5)} className="step flex items-center gap-4 rounded-md border border-line bg-white p-3.5 shadow-sm">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-ink"><BookOpenCheck size={21} aria-hidden /></span>
          <span className="leading-snug"><span className="block font-bold text-brand">{t(subject)}</span>{t(text)}<span className="block text-sm text-muted">{t("জমা")}: {t(`${bn(3 + i)} জানুয়ারি`)}</span></span>
        </li>
      ))}
    </ul>
  );
}

function Funds() {
  const t = useT();
  return (
    <ul className="space-y-5 pt-2">
      {[["যাকাত ও লিল্লাহ", 78, "৳১,৫৬,০০০"], ["সাধারণ দান", 54, "৳৯২,৫০০"], ["নির্মাণ তহবিল", 92, "৳৪,৬০,০০০"]].map(([name, share, sum], i) => (
        <li key={name}>
          <p className="flex justify-between gap-3 font-semibold"><span>{t(String(name))}</span><span className="font-display text-xl font-bold text-brand">{t(String(sum))}</span></p>
          <p className="mt-1.5 h-4 rounded-sm bg-brand-tint"><span style={at(0.2 + i * 0.35, { width: `${share}%` })} className={`step-grow block h-full rounded-sm ${i === 1 ? "bg-accent" : "bg-brand"}`} /></p>
        </li>
      ))}
    </ul>
  );
}

function Notices() {
  const t = useT();
  return (
    <div>
      <div style={at(0.1)} className="step rounded-md bg-accent p-4 text-ink shadow-md">
        <p className="flex items-center gap-2.5 font-display text-xl font-bold"><BellRing size={21} aria-hidden className="ring-bell" />{t("কাল থেকে শীতকালীন ছুটি")}</p>
        <p className="mt-1">{t("ক্লাস আবার শুরু ১০ জানুয়ারি, সকাল ৯:০০")}</p>
      </div>
      <ul className="mt-4">
        {["শিক্ষকের প্যানেল", "শিক্ষার্থীর প্যানেল"].map((to, i) => (
          <li key={to} className="flex items-center gap-3 border-b border-line py-3.5 font-semibold"><span className="grid size-10 place-items-center rounded-full bg-brand-tint text-brand">{i ? <GraduationCap size={20} aria-hidden /> : <ClipboardList size={20} aria-hidden />}</span><span className="flex-1">{t(to)}</span><Done s={0.9 + i * 0.5} /></li>
        ))}
      </ul>
    </div>
  );
}

function Leave() {
  const t = useT();
  return (
    <div style={at(0.1)} className="step relative mx-auto max-w-sm rounded-md border border-line bg-white p-5 shadow-lg">
      <p className="font-display text-xl font-bold text-brand">{t("ছুটির আবেদন")}</p>
      <dl className="mt-2">
        {[["শিক্ষার্থী", "রাইসা আক্তার"], ["কারণ", "জ্বর"], ["কত দিন", "২ দিন"]].map(([name, value], i) => <div key={name} style={at(0.5 + i * 0.3)} className="step flex justify-between border-b border-line py-2.5"><dt className="text-muted">{t(name)}</dt><dd className="font-semibold">{t(value)}</dd></div>)}
      </dl>
      <p className="mt-5 flex justify-end"><span style={at(1.8)} className="stamp inline-block -rotate-6 rounded-md border-4 border-brand px-4 py-1 font-display text-2xl font-bold text-brand">{t("অনুমোদিত")}</span></p>
    </div>
  );
}

function Branches({ kind }: Scene) {
  const t = useT();
  return (
    <div className="text-center">
      <div style={at(0.1)} className="step mx-auto w-fit rounded-md bg-brand px-6 py-3 text-white"><Crest crescent={kind === "madrasa"} className="mx-auto h-10" /><p className="mt-1 font-display text-lg font-bold">{t("মূল ব্রাঞ্চ")}</p></div>
      <svg viewBox="0 0 300 60" aria-hidden className="mx-auto h-14 w-full" preserveAspectRatio="none" fill="none" stroke="var(--accent)" strokeWidth="2.5">
        {[50, 150, 250].map((x, i) => <path key={x} d={`M150 0C150 34 ${x} 26 ${x} 60`} vectorEffect="non-scaling-stroke" style={at(0.5 + i * 0.25)} className="step-fall" />)}
      </svg>
      <div className="grid grid-cols-3 gap-2.5">
        {[["মিরপুর ব্রাঞ্চ", 850], ["উত্তরা ব্রাঞ্চ", 320], ["নতুন ব্রাঞ্চ", 0]].map(([name, n], i) => (
          <div key={name} style={at(1 + i * 0.25)} className={`step rounded-md px-1.5 py-4 ${n ? "bg-brand-tint" : "border-2 border-dashed border-line"}`}>
            <Building2 size={24} aria-hidden className="mx-auto text-brand" /><p className="mt-1.5 text-sm leading-snug font-bold">{t(String(name))}</p><p className="text-sm text-muted">{n ? t(`${bn(Number(n))} জন শিক্ষার্থী`) : t("যোগ করুন")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

type Module = { icon: LucideIcon; label: string; text: string; Scene: (p: Scene) => ReactNode };
/** What the software does, each with a small moving scene. Only what it really has. */
const modules = (kind: Kind): Module[] => [
  { icon: GraduationCap, label: "শিক্ষার্থীর তথ্য", text: kind === "kindergarten" ? "প্রত্যেক শিশুর তথ্য এক পাতায়। ছুটির পর কে নিতে আসবেন, তা-ও লেখা থাকে।" : "প্রত্যেক শিক্ষার্থীর তথ্য এক পাতায়। আইডি কার্ড ও প্রবেশপত্র এখান থেকেই ছাপা যায়।", Scene: Students },
  kind === "kindergarten"
    ? { icon: Trophy, label: "শিশুর মূল্যায়ন", text: "নম্বরের বদলে লেখা থাকে, শিশু কোন কাজ কতটা পারছে।", Scene: Skills }
    : { icon: Trophy, label: "পরীক্ষার ফল", text: "শিক্ষক নম্বর দেন, প্রধান অনুমোদন করলে তবেই ফল প্রকাশ হয়।", Scene: Results },
  { icon: Wallet, label: "ফি আদায়", text: "কে দিয়েছে আর কার বাকি, মাস ধরে হিসাব থাকে।", Scene: Fees },
  kind === "madrasa"
    ? { icon: BookHeart, label: "হিফজের অগ্রগতি", text: "প্রতিদিনের সবক লেখা হয়। কত পারা হলো, ছাত্র ও অভিভাবক দেখে নেন।", Scene: Hifz }
    : { icon: CalendarDays, label: "ক্লাস রুটিন", text: "শিক্ষক ও শিক্ষার্থী নিজের প্যানেলে নিজের রুটিন দেখেন।", Scene: Timetable },
  kind === "madrasa"
    ? { icon: HandHeart, label: "দান ও তহবিল", text: "যাকাত, দান ও নির্মাণ তহবিলের হিসাব আলাদা থাকে।", Scene: Funds }
    : { icon: ClipboardList, label: "হোমওয়ার্ক", text: "শিক্ষক লিখলেই জমার তারিখসহ শিক্ষার্থীর পাতায় দেখা যায়।", Scene: Homework },
  { icon: BellRing, label: "নোটিশ", text: "একবার লিখলেই সবাই নিজের প্যানেলে দেখেন।", Scene: Notices },
  { icon: CalendarClock, label: "ছুটির আবেদন", text: "আবেদন যায় প্যানেল থেকে, সিদ্ধান্তও আসে প্যানেলে।", Scene: Leave },
  { icon: Building2, label: "একাধিক ব্রাঞ্চ", text: "প্রতিটি ব্রাঞ্চের হিসাব আলাদা। এক ব্রাঞ্চের তথ্য আরেক ব্রাঞ্চে যায় না।", Scene: Branches },
];

/** Cables from the four buttons of a side to the screen; the chosen one carries a light. */
function Cables({ active, right = false }: { active: number; right?: boolean }) {
  return (
    <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden className={`h-full w-full max-lg:hidden ${right ? "-scale-x-100" : ""}`} fill="none" strokeWidth="2">
      {[50, 150, 250, 350].map((y) => <path key={y} d={`M0 ${y}C60 ${y} 40 200 100 200`} vectorEffect="non-scaling-stroke" stroke="color-mix(in oklab, var(--brand) 60%, white)" />)}
      {active >= 0 && active < 4 && <path key={active} d={`M0 ${50 + active * 100}C60 ${50 + active * 100} 40 200 100 200`} vectorEffect="non-scaling-stroke" stroke="var(--accent)" strokeWidth="3" style={at(0)} className="step-wipe" />}
    </svg>
  );
}

/** How long each one stays open, in milliseconds. Its scene is complete well before that. */
const STAY = 3000;

export function Modules() {
  const t = useT();
  const { kind } = useKind();
  const all = modules(kind);
  const [open, setOpen] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setSeen(entries.at(-1)!.isIntersecting), { threshold: 0.35 });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  // Goes through them by itself until the visitor chooses one.
  useEffect(() => {
    if (!auto || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setOpen((n) => (n + 1) % 8), STAY);
    return () => clearTimeout(timer);
  }, [auto, seen, open]);

  const { Scene, label, text, icon: Icon } = all[open];
  const side = (from: number) => (
    <div className="grid h-full grid-cols-2 gap-2.5 lg:grid-cols-1 lg:grid-rows-4 lg:gap-4">
      {all.slice(from, from + 4).map((m, n) => {
        const on = open === from + n;
        return (
          <button key={n} type="button" aria-pressed={on} onClick={() => { setAuto(false); setOpen(from + n); }} className={`relative flex min-h-14 items-center gap-3 overflow-hidden rounded-md px-3 py-2 text-left leading-snug font-semibold transition-colors duration-300 sm:px-4 lg:text-lg ${on ? "bg-white text-brand" : "bg-white/10 hover:bg-white/20"}`}>
            <span className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-300 max-sm:size-8 ${on ? "bg-accent text-ink" : "bg-white/15"}`}><m.icon size={20} aria-hidden /></span>
            {t(m.label)}
            {on && auto && seen && <span key={open} aria-hidden style={{ "--stay": `${STAY}ms` } as CSSProperties} className="stay absolute inset-x-0 bottom-0 h-1 bg-accent" />}
          </button>
        );
      })}
    </div>
  );
  return (
    <section id="modules" aria-labelledby="modules-title" className="section relative overflow-hidden bg-brand-deep text-white transition-colors duration-500">
      <div className="site-wrap">
        <div className="grid items-end gap-x-16 gap-y-3 lg:grid-cols-2">
          <h2 id="modules-title" className="text-3xl font-bold sm:text-4xl">{t("অফিসের সব খাতা এক পর্দায়")}</h2>
          <p className="text-lg text-white/90">{t("একটি একটি করে দেখুন। যেটি চাপবেন, সেটিই খোলা থাকবে।")}</p>
        </div>
        <div ref={box} className="mt-10 grid gap-5 lg:grid-rows-[30rem] lg:grid-cols-[13rem_minmax(2rem,1fr)_28rem_minmax(2rem,1fr)_13rem] xl:grid-cols-[14.5rem_minmax(2rem,1fr)_31rem_minmax(2rem,1fr)_14.5rem] lg:gap-0">
          <div className="max-lg:order-2">{side(0)}</div>
          <Cables active={open} />
          <div className="flex flex-col rounded-lg bg-white text-ink shadow-2xl ring-4 ring-white/15 max-lg:order-1 max-lg:min-h-[33rem]">
            <div key={`${kind}-${open}`} className="flex flex-1 flex-col p-5 sm:p-7">
              <h3 className="flex items-center gap-3 text-2xl font-bold text-brand"><Icon size={26} aria-hidden />{t(label)}</h3>
              <p className="mt-1.5 text-muted">{t(text)}</p>
              <div className="mt-4 flex flex-1 flex-col justify-center">{seen && <Scene kind={kind} />}</div>
            </div>
          </div>
          <Cables right active={open - 4} />
          <div className="max-lg:order-3 max-lg:-mt-2.5">{side(4)}</div>
        </div>
        <p className="mt-5 text-white/85">{t("এখানকার নাম ও হিসাব নমুনা।")}</p>
      </div>
    </section>
  );
}
