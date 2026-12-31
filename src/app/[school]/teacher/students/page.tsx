"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Empty, PageHead } from "@/components/admin/ui";
import { Initial } from "@/components/panel/parts";
import { num } from "@/lib/admin/data";
import { hifzPosition, isGraded, todayLabel } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { says } from "@/lib/i18n/lang";

function List({ initial }: { initial: string }) {
  const { groups, gradedGroups, hifzGroup } = usePanel();
  const [query, setQuery] = useState(initial);
  const [key, setKey] = useState("");
  const q = query.trim();
  const shown = groups.filter((g) => !key || g.key === key).flatMap((g) => g.students).filter((s) => !q || says(s.name, q) || s.id.includes(q) || s.phone.includes(q));
  return (
    <>
      <PageHead title="আমার শিক্ষার্থী" text={`${num(shown.length)} জন`} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem]">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="নাম, আইডি বা ফোন দিয়ে খুঁজুন" placeholder="নাম, আইডি বা ফোন দিয়ে খুঁজুন" className="field mt-0" />
        <select value={key} onChange={(e) => setKey(e.target.value)} aria-label="শ্রেণি" className="field mt-0">
          <option value="">আমার সব শ্রেণি</option>
          {groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
        </select>
      </div>
      <div className="rounded-md border border-line bg-white">
        {shown.length === 0 ? <Empty>আপনার শ্রেণিতে এই নামে কেউ নেই।</Empty> : (
          <table className="data-table">
            <thead><tr><th>নাম</th><th>শ্রেণি</th><th className="num">রোল</th><th>অভিভাবকের ফোন</th><th>আজ</th>{gradedGroups.length > 0 && <th className="num">{hifzGroup ? "নম্বর বা হিফজ" : "গড় নম্বর"}</th>}</tr></thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id}>
                  <td><span className="flex items-center gap-3"><Initial name={s.name} className="size-10" /><span className="leading-snug"><span className="block font-semibold">{s.name}</span>{s.info?.care && <span className="text-sm font-medium text-red-700">খেয়াল রাখুন: {s.info.care}</span>}</span></span></td>
                  <td data-label="শ্রেণি">{s.className} ({s.section})</td>
                  <td data-label="রোল" className="num">{num(s.roll)}</td>
                  <td data-label="অভিভাবকের ফোন"><a href={`tel:${s.phone}`} className="text-brand hover:underline">{s.phone}</a></td>
                  <td data-label="আজ">{todayLabel(s.today)}</td>
                  {gradedGroups.length > 0 && <td data-label="ফল" className="num">{isGraded(s.className) ? (s.marks === null ? "-" : num(Math.round(s.marks))) : hifzPosition(s.hifz ?? 0)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
function FromSearch() {
  const q = useSearchParams().get("q") ?? "";
  return <List key={q} initial={q} />;
}
export default function MyStudents() {
  return <Suspense><FromSearch /></Suspense>;
}
