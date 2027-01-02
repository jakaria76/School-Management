"use client";

import { FileCheck2, type LucideIcon } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { Crest } from "@/components/crest";
import { digits, formatDate, num } from "@/lib/admin/data";
import { CHECK_BREAK, rowsOf, type Field, type Info, type Section } from "@/lib/panel/form";
import { usePanel } from "@/lib/panel/store";

// The pages that show, and print, everything kept on one student or teacher.

export type Fact = [label: string, value: React.ReactNode];

export function Facts({ items, half = false }: { items: Fact[]; half?: boolean }) {
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3 ${half ? "xl:grid-cols-2 2xl:grid-cols-3" : "2xl:grid-cols-4"} print:grid-cols-3 print:gap-y-2`}>
      {items.map(([k, v]) => <div key={k} className="min-w-0 leading-snug"><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}
    </dl>
  );
}

const link = "text-brand hover:underline print:text-ink";
export function shown(f: Field, v: string): React.ReactNode {
  switch (f.kind) {
    case "date": return formatDate(v);
    case "phone": return <a href={`tel:${v}`} className={link}>{digits(v)}</a>;
    case "email": return <a href={`mailto:${v}`} className={link}>{v}</a>;
    case "url": return <a href={v} target="_blank" rel="noreferrer" className={link}>{v.replace(/^https?:\/\/(www\.)?/, "")}</a>;
    case "number": return num(Number(v));
    case "digits": return digits(v);
    default: return v;
  }
}

/** The answered questions, section by section. lead: a first line for a section, by its id. */
export function AnswerCards({ info, sections, lead = {} }: { info: Info; sections: Section[]; lead?: Record<string, Fact> }) {
  return sections.map((section) => {
    const answered = section.fields.filter((f) => info[f.key] && f.key !== "photo");
    const photos = answered.filter((f) => f.kind === "photo");
    const ticked = answered.filter((f) => f.kind === "checks").flatMap((f) => info[f.key].split(CHECK_BREAK));
    const items = answered.filter((f) => f.kind !== "photo" && f.kind !== "checks" && f.kind !== "rows" && f.kind !== "area").map((f): Fact => [f.label, shown(f, info[f.key])]);
    const areas = answered.filter((f) => f.kind === "area");
    const lists = answered.filter((f) => f.kind === "rows");
    if (lead[section.id]) items.unshift(lead[section.id]);
    if (answered.length === 0 && items.length === 0) return null;
    return (
      <Card key={section.id} title={section.title} className={section.half ? "" : "xl:col-span-2 print:col-span-1"}>
        {items.length > 0 && <Facts items={items} half={section.half} />}
        {areas.map((f) => <div key={f.key} className="not-first:mt-4"><h3 className="text-sm text-muted">{f.label}</h3><p className="font-semibold whitespace-pre-line">{info[f.key]}</p></div>)}
        {lists.map((f) => (
          <div key={f.key} className="not-first:mt-5">
            <h3 className="text-sm text-muted">{f.label} ({num(rowsOf(info[f.key]).length)})</h3>
            <ul className="mt-1.5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rowsOf(info[f.key]).map((row, i) => {
                const [first, ...rest] = f.columns!.filter((c) => c.kind !== "photo" && row[c.key]);
                return (
                  <li key={row.id ?? i} className="flex gap-3 rounded-md border border-line p-3 leading-snug">
                    {row.photo && <img src={row.photo} alt="" loading="lazy" className="h-14 w-16 shrink-0 rounded object-cover" />}
                    <div className="min-w-0">{first && <p className="font-semibold break-words">{shown(first, row[first.key])}</p>}{rest.map((c) => <p key={c.key} className="text-sm break-words text-muted">{shown(c, row[c.key])}</p>)}</div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {ticked.length > 0 && <ul className="flex flex-wrap gap-3 print:gap-2">{ticked.map((x) => <li key={x} className="flex items-center gap-2 rounded-md border border-line px-3 py-2 font-medium print:py-0.5"><FileCheck2 size={18} aria-hidden className="shrink-0 text-brand" /> {x}</li>)}</ul>}
        {photos.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-5 print:mt-2">
            {photos.map((f) => <li key={f.key} className="text-center text-sm text-muted"><img src={info[f.key]} alt={f.label} className={`rounded-md object-cover print:size-16 ${f.large ? "h-28 w-44" : "size-24"}`} />{f.label}</li>)}
          </ul>
        )}
      </Card>
    );
  });
}

/** The first card: portrait and buttons on the left, short facts on the right. */
export function Identity({ avatar, name, id, facts, badges, children }: { avatar: React.ReactNode; name: string; id?: string; facts: Fact[]; badges: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-white">
      <div className="grid gap-6 p-5 lg:grid-cols-[19rem_1fr] lg:gap-8 lg:p-6 print:grid-cols-[10rem_1fr] print:gap-4">
        <div className="flex flex-col items-center text-center max-lg:border-b max-lg:border-line max-lg:pb-6 lg:border-r lg:border-line lg:pr-8 print:border-0 print:p-0">
          {avatar}
          <h2 className="mt-4 text-2xl font-bold print:mt-2 print:text-xl">{name}</h2>
          {id && <p className="mt-1 text-muted">আইডি <strong className="text-brand">{id}</strong></p>}
          <div className="mt-6 flex w-full flex-wrap justify-center gap-3 print:hidden">{children}</div>
        </div>
        <div className="min-w-0">
          <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-line pb-3 print:mb-2 print:min-h-0 print:pb-1">
            <h3 className="text-lg font-semibold">ব্যক্তিগত তথ্য</h3>
            <span className="flex flex-wrap gap-2 print:hidden">{badges}</span>
          </div>
          <dl className="grid gap-x-8 gap-y-2.5 xl:grid-cols-2 print:grid-cols-2 print:gap-y-0.5">
            {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 leading-snug print:grid-cols-[7rem_1fr]"><dt className="font-medium">{k}</dt><dd className="min-w-0 break-words text-muted print:text-ink">{v}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function RecordTabs<T extends string>({ label, tabs, tab, onTab }: { label: string; tabs: [T, string, LucideIcon][]; tab: T; onTab: (tab: T) => void }) {
  return (
    <nav aria-label={label} className="mt-5 mb-5 flex overflow-x-auto border-b border-line print:hidden">
      {tabs.map(([key, text, Icon]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => onTab(key)} className={`-mb-px inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 font-medium transition-colors sm:px-5 ${tab === key ? "border-brand text-brand" : "border-transparent text-muted hover:text-brand"}`}><Icon size={18} aria-hidden /> {text}</button>)}
    </nav>
  );
}

export function PrintHead({ title }: { title: string }) {
  const { school, campus, multi, madrasa } = usePanel();
  return (
    <div className="mb-4 hidden items-center justify-center gap-4 border-b-2 border-brand pb-3 print:flex">
      <Crest crescent={madrasa} className="h-14 shrink-0" />
      <div><p className="font-display text-2xl font-bold text-brand">{school.name}</p><p>{multi && `${campus.name}, `}{title}</p></div>
    </div>
  );
}

export function Signatures({ names }: { names: string[] }) {
  return <div className="mt-16 hidden justify-between print:flex">{names.map((n) => <p key={n} className="border-t border-ink px-6 pt-1">{n} স্বাক্ষর</p>)}</div>;
}
