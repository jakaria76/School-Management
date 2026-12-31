"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Pager } from "@/components/panel/parts";
import { num } from "@/lib/admin/data";
import { tr } from "@/lib/i18n/lang";

// Pieces of the head's long lists.

/** Saves a file Excel opens with Bangla intact. */
export function download(name: string, rows: string[][]) {
  // A leading = + - @ would run as a formula in the spreadsheet.
  const cell = (v: string) => `"${tr(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// Without the dash Excel drops the first zero.
export const excelPhone = (v: string) => v.replace(/^(\d{5})(\d{6})$/, "$1-$2");

/** printing is true only while the print window is up, so the full list is drawn just for it. */
export function usePrinting() {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener("afterprint", done);
    window.print();
    return () => window.removeEventListener("afterprint", done);
  }, [printing]);
  return [printing, () => setPrinting(true)] as const;
}

export type Sort<K extends string> = { by: K; down: boolean };
export function SortHead<K extends string>({ by, label, sort, onSort, className = "" }: { by: K; label: string; sort: Sort<K>; onSort: (s: Sort<K>) => void; className?: string }) {
  const on = sort.by === by;
  const Icon = !on ? ArrowUpDown : sort.down ? ArrowDown : ArrowUp;
  return (
    <th aria-sort={!on ? undefined : sort.down ? "descending" : "ascending"} className={className}>
      <button type="button" onClick={() => onSort({ by, down: on && !sort.down })} className="inline-flex min-h-8 items-center gap-1.5 hover:text-brand">{label} <Icon size={14} aria-hidden className={on ? "text-brand" : "text-slate-400"} /></button>
    </th>
  );
}

export function ListFooter({ page, size, total, onPage, onSize }: { page: number; size: number; total: number; onPage: (p: number) => void; onSize: (n: number) => void }) {
  return (
    <>
      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-muted">
          <p role="status">{num(total)} জনের মধ্যে {num(page * size + 1)} থেকে {num(Math.min(total, (page + 1) * size))}</p>
          <label className="flex items-center gap-2">প্রতি পাতায় <select value={size} onChange={(e) => { onSize(Number(e.target.value)); onPage(0); }} className="field mt-0 min-h-10 w-auto px-2">{[10, 20, 50].map((n) => <option key={n} value={n}>{num(n)}</option>)}</select> জন</label>
        </div>
      )}
      <Pager page={page} total={total} onPage={onPage} size={size} />
    </>
  );
}

export const rowIcon = "grid size-10 place-items-center rounded-md transition-colors";
export const rowIconBrand = `${rowIcon} text-brand hover:bg-brand hover:text-white`;
export const rowIconRed = `${rowIcon} text-red-700 hover:bg-red-700 hover:text-white`;
export const listTable = "data-table [&_td]:px-2 [&_td]:align-middle xl:[&_td]:px-3 [&_th]:px-2 xl:[&_th]:px-3";
export const printTable = "marks-table text-sm [&_td]:px-2 [&_td]:py-1 [&_th]:px-2 [&_th]:py-1.5 [&_tr]:break-inside-avoid";
