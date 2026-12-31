"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Eye, FileSpreadsheet, ListFilter, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { download, excelPhone, ListFooter, listTable, printTable, rowIconBrand, rowIconRed, SortHead, usePrinting, type Sort } from "@/components/panel/list-parts";
import { PrintHead } from "@/components/panel/record-parts";
import { matchesTeacher } from "@/components/panel/teacher-finder";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { digits, formatDate, num } from "@/lib/admin/data";
import { ATTENDANCE, todayLabel, type Attendance, type Teacher } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

const NO_FILTER = { className: "", subject: "", today: "" };
type By = "id" | "name" | "subject" | "joined" | "lessons";

export default function Teachers() {
  const { teachers, head, classes, lessons, small, madrasa, school, campus, home, isAdded, removeTeacher } = usePanel();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(NO_FILTER);
  const [filtering, setFiltering] = useState(false);
  const [sort, setSort] = useState<Sort<By>>({ by: "id", down: false });
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [chosen, setChosen] = useState<string[]>([]);
  const [printing, print] = usePrinting();

  const idOf = (t: Teacher) => (/^T\d+$/.test(t.id) ? digits(t.id) : "-"); // the head of an opened branch has none
  const weekly = (t: Teacher) => lessons.filter((l) => l.teacherId === t.id).length;
  const compare: Record<By, (a: Teacher, b: Teacher) => number> = {
    id: (a, b) => teachers.indexOf(a) - teachers.indexOf(b),
    name: (a, b) => a.name.localeCompare(b.name, "bn"),
    subject: (a, b) => a.subject.localeCompare(b.subject, "bn"),
    joined: (a, b) => (a.info?.joined ?? "").localeCompare(b.info?.joined ?? ""),
    lessons: (a, b) => weekly(a) - weekly(b),
  };
  const shown = teachers
    .filter((t) => matchesTeacher(t, query) && (!filter.className || t.classes.includes(filter.className)) && (!filter.subject || t.subject === filter.subject) && (!filter.today || t.today === filter.today))
    .sort((a, b) => (sort.down ? -1 : 1) * compare[sort.by](a, b));
  // Deleting may empty the last page.
  const at = Math.min(page, Math.max(0, Math.ceil(shown.length / size) - 1));
  const rows = shown.slice(at * size, (at + 1) * size);
  const picked = shown.filter((t) => chosen.includes(t.id));
  const output = picked.length ? picked : shown;
  const narrowed = Object.values(filter).filter(Boolean).length;
  const all = rows.length > 0 && rows.every((t) => chosen.includes(t.id));
  const subject = small ? "শ্রেণি বা বিষয়" : "বিষয়";

  const choose = (key: keyof typeof NO_FILTER, label: string, options: [string, string][]) => (
    <label className="font-medium">{label}
      <select value={filter[key]} onChange={(e) => { setFilter({ ...filter, [key]: e.target.value }); setPage(0); }} className="field"><option value="">সব</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  const sortHead = (by: By, label: string, className?: string) => <SortHead by={by} label={label} className={className} sort={sort} onSort={(s) => { setSort(s); setPage(0); }} />;
  const exportFile = () => download(`teachers-${school.slug}-${campus.id}.csv`, [
    ["আইডি", "নাম", "পদ", subject, "যেসব শ্রেণিতে পড়ান", "মোবাইল", "যোগদান", "সর্বোচ্চ ডিগ্রি", "সপ্তাহে ক্লাস"],
    ...output.map((t) => [t.id.startsWith("T") ? t.id : "", t.name, t.role, t.subject, t.classes.join(", "), excelPhone(t.phone), t.info?.joined ?? "", t.info?.degree ?? "", String(weekly(t))]),
  ]);

  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title="শিক্ষকের তালিকা" text={`${num(shown.length)} জন`}><Link href={`${home}/teachers/new`} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন শিক্ষক</Link></PageHead>
        <section className="rounded-md border border-line bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
            <span className="relative min-w-0 flex-1 basis-64 lg:max-w-md">
              <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="নাম, বিষয়, আইডি বা মোবাইল দিয়ে খুঁজুন" placeholder="নাম, বিষয়, আইডি বা মোবাইল দিয়ে খুঁজুন" className="field mt-0 min-h-11 pl-10" />
            </span>
            <button type="button" onClick={() => setFiltering(!filtering)} aria-expanded={filtering} className="btn-sm btn-line"><ListFilter size={17} aria-hidden /> ফিল্টার{narrowed > 0 && <span className="rounded-md bg-accent px-1.5 text-sm text-ink">{num(narrowed)}</span>}</button>
            <span className="flex flex-wrap gap-3 lg:ml-auto">
              <button type="button" disabled={!output.length} onClick={exportFile} className="btn-sm btn-line disabled:opacity-40"><FileSpreadsheet size={17} aria-hidden /> এক্সেল</button>
              <button type="button" disabled={!output.length} onClick={print} className="btn-sm btn-line disabled:opacity-40"><Printer size={17} aria-hidden /> প্রিন্ট</button>
            </span>
          </div>
          {filtering && (
            <div className="grid items-end gap-4 border-b border-line bg-brand-tint p-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
              {choose("className", "যে শ্রেণিতে পড়ান", classes.map((c) => [c, c]))}
              {choose("subject", subject, [...new Set(teachers.map((t) => t.subject))].filter(Boolean).sort().map((c) => [c, c]))}
              {choose("today", "আজ", (Object.keys(ATTENDANCE) as Attendance[]).map((k) => [k, ATTENDANCE[k].label]))}
              <button type="button" disabled={!narrowed} onClick={() => { setFilter(NO_FILTER); setPage(0); }} className="btn-sm btn-line min-h-12 disabled:opacity-40">ফিল্টার মুছুন</button>
            </div>
          )}
          {picked.length > 0 && <p role="status" className="flex flex-wrap items-center gap-x-4 border-b border-line px-5 py-2 font-medium">{num(picked.length)} জন বাছাই করা আছে। এক্সেল ও প্রিন্টে শুধু তাঁরা থাকবেন। <button type="button" onClick={() => setChosen([])} className="min-h-9 text-brand hover:underline">বাছাই বাদ দিন</button></p>}
          {shown.length === 0 ? <Empty>এই খোঁজে কাউকে পাওয়া যায়নি।</Empty> : (
            <div className="overflow-x-auto">
              <table className={listTable}>
                <thead>
                  <tr>
                    <th className="w-10 max-md:hidden"><input type="checkbox" checked={all} onChange={() => setChosen(all ? chosen.filter((id) => !rows.some((t) => t.id === id)) : [...new Set([...chosen, ...rows.map((t) => t.id)])])} aria-label="এই পাতার সবাইকে বাছাই করুন" className="block size-5 accent-brand" /></th>
                    {sortHead("id", "আইডি", "md:max-xl:hidden")}{sortHead("name", "নাম")}{sortHead("subject", subject)}
                    <th className="max-2xl:hidden">যেসব শ্রেণিতে পড়ান</th>
                    <th>মোবাইল</th>
                    {sortHead("joined", "যোগদান", "max-2xl:hidden")}
                    {sortHead("lessons", "সপ্তাহে ক্লাস", "max-xl:hidden")}
                    <th>আজ</th><th className="text-right">কাজ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id} className="hover:bg-brand-tint/60">
                      <td className="max-md:hidden!"><input type="checkbox" checked={chosen.includes(t.id)} onChange={() => setChosen(chosen.includes(t.id) ? chosen.filter((id) => id !== t.id) : [...chosen, t.id])} aria-label={`${t.name} বাছাই করুন`} className="block size-5 accent-brand" /></td>
                      <td data-label="আইডি" className="md:max-xl:hidden font-medium text-brand tabular-nums">{idOf(t)}</td>
                      <td><span className="flex items-center gap-3"><TeacherAvatar islamic={madrasa} gender={t.gender} photo={t.info?.photo} className="size-11 shrink-0" /><span className="leading-snug"><Link href={`${home}/teachers/${t.id}`} className="block font-semibold hover:text-brand hover:underline max-md:py-1.5">{t.name}</Link><span className="text-sm text-muted">{t.role}</span></span></span></td>
                      <td data-label={subject}>{t.subject || "-"}</td>
                      <td data-label="শ্রেণি" className="md:max-2xl:hidden">{t.classes.join(", ") || "-"}</td>
                      <td data-label="মোবাইল" className="whitespace-nowrap">{digits(t.phone)}</td>
                      <td data-label="যোগদান" className="whitespace-nowrap md:max-2xl:hidden">{t.info?.joined ? formatDate(t.info.joined) : "-"}</td>
                      <td data-label="সপ্তাহে ক্লাস" className="md:max-xl:hidden">{num(weekly(t))}টি</td>
                      <td data-label="আজ"><span className="inline-flex items-center gap-2 whitespace-nowrap"><span aria-hidden className="size-2.5 rounded-full" style={{ background: t.today ? ATTENDANCE[t.today].color : "#94a3b8" }} />{todayLabel(t.today)}</span></td>
                      <td>
                        <span className="flex justify-end gap-1">
                          <Link href={`${home}/teachers/${t.id}`} aria-label={`${t.name} এর বিস্তারিত`} title="বিস্তারিত" className={rowIconBrand}><Eye size={18} /></Link>
                          <Link href={`${home}/teachers/timetable?teacher=${t.id}`} aria-label={`${t.name} এর রুটিন`} title="রুটিন" className={rowIconBrand}><CalendarDays size={18} /></Link>
                          <Link href={`${home}/teachers/${t.id}/edit`} aria-label={`${t.name} এর তথ্য বদলান`} title="তথ্য বদলান" className={rowIconBrand}><Pencil size={17} /></Link>
                          {isAdded(t.id) && <button type="button" onClick={() => { if (!ask(`${t.name} এর সব তথ্য ও রুটিনের ক্লাস মুছে যাবে। মুছবেন?`)) return; setChosen(chosen.filter((id) => id !== t.id)); removeTeacher(t.id); }} aria-label={`${t.name} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ListFooter page={at} size={size} total={shown.length} onPage={setPage} onSize={setSize} />
        </section>
        {teachers.length === 1 && <p className="mt-4 text-muted">এখন শুধু {head.name} আছেন। “নতুন শিক্ষক” চেপে বাকিদের যোগ করুন।</p>}
      </div>
      {printing && (
        <div className="hidden print:block">
          <PrintHead title={`শিক্ষকের তালিকা, ${num(output.length)} জন`} />
          <table className={printTable}>
            <thead><tr><th>ক্রম</th><th>আইডি</th><th>নাম</th><th>পদ</th><th>{subject}</th><th>মোবাইল</th></tr></thead>
            <tbody>{output.map((t, i) => <tr key={t.id}><td>{num(i + 1)}</td><td>{idOf(t)}</td><td className="font-semibold">{t.name}</td><td>{t.role}</td><td>{t.subject || "-"}</td><td className="whitespace-nowrap">{digits(t.phone)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
