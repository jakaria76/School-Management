"use client";

import { CircleCheck, FileSpreadsheet, Printer } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { download, listTable, printTable, usePrinting } from "@/components/panel/list-parts";
import { PrintHead } from "@/components/panel/record-parts";
import { num } from "@/lib/admin/data";
import { usePanel } from "@/lib/panel/store";

/** cell: on the screen; text: in Excel and on paper. */
export type Column<T> = { label: string; cell: (row: T) => React.ReactNode; text: (row: T) => string; className?: string };
type Props<T> = {
  title: string; text: string; file: string;
  add?: React.ReactNode; filters?: React.ReactNode; note?: string;
  said: string; empty: string;
  /** lead: above the list; view: in place of the table; paper, sheet: in place of the table when printed or sent to Excel. */
  lead?: React.ReactNode; view?: React.ReactNode; paper?: React.ReactNode; wide?: boolean; sheet?: string[][]; heading?: string;
  rows: T[]; keyOf: (row: T) => string; columns: Column<T>[]; actions: (row: T) => React.ReactNode;
};

/** The page the class, section, subject and room lists share. */
export function SetupList<T>({ title, text, file, add, filters, note, said, empty, lead, view, paper, wide, sheet, heading, rows, keyOf, columns, actions }: Props<T>) {
  const { school, campus } = usePanel();
  const [printing, print] = usePrinting();
  const exportFile = () => download(`${file}-${school.slug}-${campus.id}.csv`, sheet ?? [columns.map((c) => c.label), ...rows.map((r) => columns.map((c) => c.text(r)))]);
  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title={title} text={text}>{add}</PageHead>
        <p role="status" className={said ? "mb-4 flex items-center gap-2 rounded-md border border-green-300 bg-green-50 p-3 font-medium text-green-900" : "sr-only"}>{said && <><CircleCheck size={18} aria-hidden className="shrink-0" /> {said}</>}</p>
        {lead}
        <section className="rounded-md border border-line bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
            {filters}
            <span className="flex flex-wrap gap-3 lg:ml-auto">
              <button type="button" disabled={!rows.length} onClick={exportFile} className="btn-sm btn-line disabled:opacity-40"><FileSpreadsheet size={17} aria-hidden /> এক্সেল</button>
              <button type="button" disabled={!rows.length} onClick={print} className="btn-sm btn-line disabled:opacity-40"><Printer size={17} aria-hidden /> প্রিন্ট</button>
            </span>
          </div>
          {rows.length === 0 ? <Empty>{empty}</Empty> : view ?? (
            <div className="relative overflow-x-auto">
              <table className={listTable}>
                <thead><tr>{columns.map((c) => <th key={c.label} className={c.className}>{c.label}</th>)}<th className="text-right">কাজ</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={keyOf(r)} className="hover:bg-brand-tint/60">
                      {columns.map((c, i) => <td key={c.label} data-label={i ? c.label : undefined} className={c.className}>{i ? <span className="min-w-0">{c.cell(r)}</span> : c.cell(r)}</td>)}
                      <td><span className="flex justify-end gap-1">{actions(r)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {note && <p className="border-t border-line px-5 py-3 text-sm text-muted">{note}</p>}
        </section>
      </div>
      {printing && (
        <div className={`hidden print:block ${wide ? "wide-paper" : ""}`}>
          <PrintHead title={heading ?? title} />
          {paper ?? <table className={printTable}>
            <thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr></thead>
            <tbody>{rows.map((r) => <tr key={keyOf(r)}>{columns.map((c) => <td key={c.label}>{c.text(r)}</td>)}</tr>)}</tbody>
          </table>}
        </div>
      )}
    </div>
  );
}

/** How much of something is used. Red once it is over. */
export function Filled({ value, of, unit }: { value: number; of?: number; unit: string }) {
  if (!of) return <>{num(value)} {unit}</>;
  const over = value > of;
  return (
    <span className="inline-block w-32 leading-snug">
      <span className={over ? "font-semibold text-red-800" : ""}>{num(value)} / {num(of)} {unit}</span>
      <span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-slate-200"><span className={`block h-full rounded-full ${over ? "bg-red-700" : "bg-brand"}`} style={{ width: `${Math.min(100, (value / of) * 100)}%` }} /></span>
    </span>
  );
}

export const Chips = ({ items }: { items: string[] }) => (
  <span className="flex flex-wrap gap-1.5 max-md:justify-end">{items.map((i) => <span key={i} className="rounded-md border border-line bg-brand-tint px-2 py-0.5 text-sm font-medium whitespace-nowrap">{i}</span>)}</span>
);
export const FormNote = ({ children }: { children: React.ReactNode }) => <p className="-mt-2 text-sm text-muted sm:col-span-2">{children}</p>;
