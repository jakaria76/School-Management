import { CircleCheck, CircleDashed } from "lucide-react";
import { num, type Institution } from "@/lib/admin/data";
import { papersFor, progressOf } from "@/lib/admin/record";
import { tr } from "@/lib/i18n/lang";
import { CHECK_BREAK } from "@/lib/panel/form";
import { getSchool } from "@/lib/schools";
import { Card } from "./ui";

/** The logo, or the first letter of the name until there is one. */
export function InstitutionLogo({ institution: i, className = "size-11 text-lg" }: { institution: Institution; className?: string }) {
  return i.info?.logoPhoto
    ? <img src={i.info.logoPhoto} alt="" className={`shrink-0 rounded-md border border-line bg-white object-contain ${className}`} />
    : <span aria-hidden className={`grid shrink-0 place-items-center rounded-md bg-brand-tint font-display font-bold text-brand ${className}`}>{[...new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(tr(i.name))][0]?.segment}</span>;
}

export const hasSite = (i: Institution) => !!i.site || !!getSchool(i.slug);

export function ProgressBar({ percent }: { percent: number }) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span aria-hidden className="h-2 w-20 overflow-hidden rounded-full bg-slate-200"><span className={`block h-full rounded-full ${percent === 100 ? "bg-green-700" : "bg-brand"}`} style={{ width: `${percent}%` }} /></span>
      <span className="font-medium tabular-nums">{num(percent)}%</span>
    </span>
  );
}

/** What is left to do before an institution runs by itself. */
export function SetupCard({ institution: i }: { institution: Institution }) {
  const progress = progressOf(i);
  const percent = progress.percent;
  const missing = progress.missing.filter((f) => !f.step.site);
  const unwritten = progress.missing.filter((f) => f.step.site);
  const papers = i.info?.papers?.split(CHECK_BREAK) ?? [];
  const wantedPapers = papersFor(i.type).filter((p) => !papers.includes(p));
  const tasks: [done: boolean, label: string, rest: string][] = [
    [missing.length === 0, "প্রতিষ্ঠানের তথ্য", missing.map((f) => (["নাম", "মোবাইল"].includes(f.label) ? `${f.section.title}: ${f.label}` : f.label)).join(", ")],
    [wantedPapers.length === 0, "কাগজপত্র জমা", wantedPapers.join(", ")],
    [!!i.paidUntil, "প্রথম পেমেন্ট", "ট্রায়াল চলছে, এখনো পেমেন্ট হয়নি।"],
    [hasSite(i) && unwritten.length === 0, "ওয়েবসাইট", hasSite(i) ? `ওয়েবসাইট চালু, তবে লেখা বাকি: ${unwritten.map((f) => f.label).join(", ")}` : "ওয়েবসাইট এখনো চালু হয়নি। তথ্য বদলান থেকে ওয়েবসাইটের ধাপগুলো পূরণ করে সেভ করুন।"],
    [!!getSchool(i.slug), "প্যানেল ও লগইন", "শিক্ষক ও শিক্ষার্থীদের প্যানেল এখনো চালু হয়নি।"],
  ];
  if (tasks.every(([done]) => done)) return null;
  return (
    <Card title="যা বাকি আছে" action={<ProgressBar percent={percent} />} className="mb-5 print:hidden">
      <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {tasks.map(([done, label, rest]) => (
          <li key={label} className="flex items-start gap-3 leading-snug">
            {done ? <CircleCheck size={21} aria-hidden className="mt-0.5 shrink-0 text-green-700" /> : <CircleDashed size={21} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />}
            <span><span className="block font-semibold">{label}<span className="sr-only">: {done ? "হয়েছে" : "বাকি"}</span></span>{!done && <span className="text-sm text-muted">{rest}</span>}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
