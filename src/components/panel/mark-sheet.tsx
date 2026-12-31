"use client";

import { useState } from "react";
import { CircleCheck, Save } from "lucide-react";
import { num } from "@/lib/admin/data";
import { ATTENDANCE, type Attendance } from "@/lib/panel/data";

const options = Object.keys(ATTENDANCE) as Attendance[];
export type Marked = { id: string; name: string; note?: string; sign: React.ReactNode; status: Attendance }; // status: what stands before anyone changes it

/** Everyone in a list with the four choices beside them, and one button to save. */
export function MarkSheet({ people, taken, onSave, onDirty }: { people: Marked[]; taken: boolean; onSave: (marks: Record<string, Attendance>) => void; onDirty?: (dirty: boolean) => void }) {
  const [draft, setDraft] = useState<Record<string, Attendance>>(() => Object.fromEntries(people.map((p) => [p.id, p.status])));
  const [changed, setChanged] = useState(false);
  const mark = (dirty: boolean) => { setChanged(dirty); onDirty?.(dirty); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(draft); mark(false); }}>
      <p className="mb-3 text-muted">{taken ? "হাজিরা জমা আছে। ভুল হলে বদলে আবার সেভ করুন।" : "সবাই উপস্থিত ধরা আছে। যারা আসেনি শুধু তাদের বদলান।"}</p>
      <ul className="divide-y divide-line rounded-md border border-line bg-white">
        {people.map((p) => (
          <li key={p.id}>
            <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <legend className="sr-only">{p.name}</legend>
              <span aria-hidden className="flex min-w-48 flex-1 items-center gap-3">
                {p.sign}
                <span className="leading-snug"><span className="block font-semibold">{p.name}</span>{p.note && <span className="text-sm text-muted">{p.note}</span>}</span>
              </span>
              <span className="grid w-full grid-cols-4 gap-1.5 sm:w-auto">
                {options.map((o) => (
                  <label key={o} className="relative grid min-h-11 cursor-pointer place-items-center rounded-md border border-slate-300 px-1 text-sm font-medium has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-accent sm:px-3.5">
                    <input type="radio" name={p.id} value={o} checked={draft[p.id] === o} onChange={() => { setDraft((d) => ({ ...d, [p.id]: o })); mark(true); }} className="absolute scroll-mt-24 scroll-mb-40 opacity-0" />
                    {ATTENDANCE[o].label}
                  </label>
                ))}
              </span>
            </fieldset>
          </li>
        ))}
      </ul>
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-t-md border border-line bg-white p-4 shadow-[0_-6px_20px_rgb(0_0_0/0.08)]">
        <p className="flex flex-wrap gap-x-4 text-sm">
          {options.map((o) => <span key={o}>{ATTENDANCE[o].label} <strong>{num(people.filter((p) => draft[p.id] === o).length)}</strong></span>)}
        </p>
        {taken && !changed ? (
          <p role="status" className="flex min-h-11 items-center gap-2 font-semibold text-green-900"><CircleCheck size={19} aria-hidden /> জমা হয়েছে</p>
        ) : (
          <button type="submit" className="btn-sm btn-brand max-sm:w-full"><Save size={18} aria-hidden /> {taken ? "বদল সেভ করুন" : "হাজিরা জমা দিন"}</button>
        )}
      </div>
    </form>
  );
}
