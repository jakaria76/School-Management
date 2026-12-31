"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { FeeDialog } from "@/components/panel/fee-dialog";
import { DueBadge, PAGE_SIZE, Pager } from "@/components/panel/parts";
import { matches } from "@/components/panel/student-finder";
import { digits, num, taka } from "@/lib/admin/data";
import { totalDue, type Student } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

export default function Fees() {
  const { students, classes } = usePanel();
  const [query, setQuery] = useState("");
  const [className, setClass] = useState("");
  const [page, setPage] = useState(0);
  const [paying, setPaying] = useState<Student | null>(null);
  const searching = query.trim() !== "";
  // A search also finds those who owe nothing, so the head sees they have paid.
  const found = students.filter((s) => (searching || s.due > 0) && (!className || s.className === className) && matches(s, query)).sort((a, b) => b.due * b.fee - a.due * a.fee);
  const owing = found.filter((s) => s.due > 0);
  const current = Math.min(page, Math.max(0, Math.ceil(found.length / PAGE_SIZE) - 1));
  return (
    <>
      <PageHead title="বাকি ফি" text={`${num(owing.length)} জনের কাছে ${taka(totalDue(owing))}`}>
        <span className="relative w-full sm:w-80">
          <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="নাম, আইডি বা মোবাইল দিয়ে খুঁজুন" placeholder="নাম, আইডি বা মোবাইল" className="field mt-0 pl-10" />
        </span>
        <select value={className} onChange={(e) => { setClass(e.target.value); setPage(0); }} aria-label="শ্রেণি" className="field mt-0 w-auto">
          <option value="">সব শ্রেণি</option>
          {classes.map((c) => <option key={c}>{c}</option>)}
        </select>
      </PageHead>
      <div className="rounded-md border border-line bg-white">
        {found.length === 0 ? <Empty>{searching ? "এই খোঁজে কাউকে পাওয়া যায়নি।" : "কারও ফি বাকি নেই।"}</Empty> : (
          <table className="data-table">
            <thead><tr><th>শিক্ষার্থী</th><th>অভিভাবকের ফোন</th><th className="num">মাসিক ফি</th><th>অবস্থা</th><th className="num">মোট বাকি</th><th><span className="sr-only">কাজ</span></th></tr></thead>
            <tbody>
              {found.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).map((s) => (
                <tr key={s.id}>
                  <td><span className="font-semibold">{s.name}</span><span className="block text-sm text-muted">{s.className} ({s.section}), রোল {num(s.roll)}, আইডি {digits(s.id)}</span></td>
                  <td data-label="অভিভাবকের ফোন"><a href={`tel:${s.phone}`} className="text-brand hover:underline">{s.phone}</a></td>
                  <td data-label="মাসিক ফি" className="num">{taka(s.fee)}</td>
                  <td data-label="অবস্থা">{s.lillah ? "ফ্রি" : <DueBadge months={s.due} />}</td>
                  <td data-label="মোট বাকি" className="num font-semibold">{taka(s.fee * s.due)}</td>
                  <td>{s.due > 0 && <button type="button" onClick={() => setPaying(s)} aria-label={`${s.name} এর ফি নিন`} className="btn-sm btn-line min-h-10 max-md:mt-2 max-md:w-full">ফি নিন</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pager page={current} total={found.length} onPage={setPage} />
      </div>
      <FeeDialog student={paying} onClose={() => setPaying(null)} />
    </>
  );
}
