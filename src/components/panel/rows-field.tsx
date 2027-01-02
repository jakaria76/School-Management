"use client";

import { ArrowUp, Plus, Trash2 } from "lucide-react";
import { num } from "@/lib/admin/data";
import { tr } from "@/lib/i18n/lang";
import type { Field, Row } from "@/lib/panel/form";
import { PhotoField, type Upload } from "./photo-field";

const newId = () => crypto.randomUUID().slice(0, 8);
/** Every line keeps one id for good: a notice's address is made of it. */
export const withIds = (rows: Row[]) => (rows.every((r) => r.id) ? rows : rows.map((r) => (r.id ? r : { ...r, id: newId() })));

/** An answer of many lines, each with the same few questions. */
export function RowsField({ field: f, rows, upload, onChange }: { field: Field; rows: Row[]; upload?: Upload; onChange: (change: (rows: Row[]) => Row[]) => void }) {
  const full = rows.length >= (f.max ?? 12);
  const set = (id: string, key: string, value: string) => onChange((list) => list.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  const columns = f.columns!;
  const cell = (c: Field, row: Row) => {
    const common = { name: `${f.key}.${row.id}.${c.key}`, required: c.required, value: row[c.key] ?? "", className: "field", onChange: (e: { target: { value: string } }) => set(row.id, c.key, e.target.value) };
    if (c.kind === "photo") return <PhotoField key={c.key} label={c.label} large={c.large} upload={upload} value={row[c.key]} onChange={(photo) => set(row.id, c.key, photo)} />;
    return (
      <label key={c.key} className={`block font-medium ${c.kind === "area" ? "col-span-full" : c.wide ? "sm:col-span-2" : ""}`}>
        {c.label}{c.required && <span aria-hidden className="text-red-700"> *</span>}
        {c.kind === "area" ? <textarea {...common} rows={2} maxLength={c.max ?? 500} className="field py-3" />
          : c.kind === "select" ? <select {...common}><option value="">বাছাই করুন</option>{c.options!.map((o) => <option key={o}>{o}</option>)}</select>
          : c.kind === "date" ? <input {...common} type="date" min="2000-01-01" max="2100-12-31" />
          : c.kind === "digits" ? <input {...common} inputMode="numeric" pattern={c.pattern} title={c.hint} placeholder={c.hint} maxLength={10} />
          : <input {...common} pattern={c.required ? ".*\\S.*" : undefined} maxLength={200} placeholder={c.hint} />}
      </label>
    );
  };
  // One short question needs no box of its own.
  const single = columns.length === 1;
  return (
    <fieldset className="col-span-full min-w-0">
      <legend className="font-medium">{f.label}</legend>
      <ol className="mt-1.5 grid gap-3">
        {rows.map((row, i) => (
          <li key={row.id} className={single ? "flex items-end gap-2" : "rounded-md border border-line bg-slate-50 p-4"}>
            {single ? <div className="min-w-0 flex-1">{cell(columns[0], row)}</div> : null}
            <div className={single ? "flex gap-1" : "mb-3 flex items-center gap-1"}>
              {!single && <span className="mr-auto font-semibold text-brand">{num(i + 1)}</span>}
              {i > 0 && <button type="button" onClick={() => onChange((list) => [...list.slice(0, i - 1), list[i], list[i - 1], ...list.slice(i + 1)])} aria-label={tr(`${num(i + 1)} নম্বরটি উপরে নিন`)} className="grid size-11 place-items-center rounded-md text-muted hover:bg-brand-tint hover:text-brand"><ArrowUp size={18} aria-hidden /></button>}
              <button type="button" onClick={() => onChange((list) => list.filter((r) => r.id !== row.id))} aria-label={tr(`${num(i + 1)} নম্বরটি মুছুন`)} className="grid size-11 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-700"><Trash2 size={18} aria-hidden /></button>
            </div>
            {!single && <div className="grid items-start gap-x-5 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">{columns.map((c) => cell(c, row))}</div>}
          </li>
        ))}
      </ol>
      {!full && <button type="button" onClick={() => onChange((list) => [...list, { id: newId() }])} className="btn-sm btn-line not-first:mt-3"><Plus size={17} aria-hidden /> {f.add}</button>}
    </fieldset>
  );
}
