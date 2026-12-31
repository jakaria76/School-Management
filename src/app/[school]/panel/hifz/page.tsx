"use client";

import { useState } from "react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { num } from "@/lib/admin/data";
import { HIFZ_PAGES, hifzPosition, paras, QUALITY } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

export default function HifzProgress() {
  const { students, hifzEntries } = usePanel();
  const [section, setSection] = useState("");
  const all = students.filter((s) => s.hifz !== null);
  if (all.length === 0) return <><PageHead title="হিফজের অগ্রগতি" /><Card><Empty>হিফজ বিভাগে এখনো কোনো শিক্ষার্থী নেই।</Empty></Card></>;
  const shown = all.filter((s) => !section || s.section === section).sort((a, b) => b.hifz! - a.hifz!);
  const summary = [
    ["মোট", shown.length],
    ["৩০ পারা সম্পন্ন", shown.filter((s) => s.hifz! >= HIFZ_PAGES).length],
    ["আজ শোনানো হয়েছে", shown.filter((s) => hifzEntries[s.id]).length],
    ["আজ আমুখতা দুর্বল", shown.filter((s) => hifzEntries[s.id]?.amukhta === "weak").length],
  ] as const;
  return (
    <>
      <PageHead title="হিফজের অগ্রগতি" text="প্রতি পারা ২০ পৃষ্ঠা ধরে হিসাব।">
        <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="শাখা" className="field mt-0 w-auto">
          <option value="">সব শাখা</option>
          {[...new Set(all.map((s) => s.section))].map((s) => <option key={s}>{s}</option>)}
        </select>
      </PageHead>
      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-md border border-line bg-white p-4"><dt className="text-muted">{label}</dt><dd className="font-display text-2xl font-bold">{num(value)} জন</dd></div>
        ))}
      </dl>
      <div className="rounded-md border border-line bg-white">
        <table className="data-table">
          <thead><tr><th>নাম</th><th>মুখস্থ</th><th className="w-1/4">৩০ পারার মধ্যে</th><th>আজকের সবক</th><th>সবকী</th><th>আমুখতা</th></tr></thead>
          <tbody>
            {shown.map((s) => {
              const today = hifzEntries[s.id];
              return (
                <tr key={s.id}>
                  <td><span className="font-semibold">{s.name}</span><span className="block text-sm text-muted">{s.section}, রোল {num(s.roll)}</span></td>
                  <td data-label="মুখস্থ" className="whitespace-nowrap">{hifzPosition(s.hifz!)}</td>
                  <td><span aria-hidden className="mt-2 block h-2.5 rounded-full bg-line"><span className="block h-full rounded-full bg-brand" style={{ width: `${(paras(s.hifz!) / 30) * 100}%` }} /></span></td>
                  <td data-label="আজকের সবক">{today ? (today.sabak ? `${num(today.sabak)} পৃষ্ঠা` : "নতুন সবক নেই") : <span className="text-muted">লেখা হয়নি</span>}</td>
                  <td data-label="সবকী">{today ? QUALITY[today.sabki] : "-"}</td>
                  <td data-label="আমুখতা" className={today?.amukhta === "weak" ? "font-semibold text-red-800" : ""}>{today ? QUALITY[today.amukhta] : "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
