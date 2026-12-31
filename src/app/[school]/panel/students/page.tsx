"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, FileSpreadsheet, ListFilter, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { download, excelPhone, ListFooter, listTable, printTable, rowIconBrand, rowIconRed, SortHead, usePrinting, type Sort } from "@/components/panel/list-parts";
import { FeeDialog } from "@/components/panel/fee-dialog";
import { DueBadge } from "@/components/panel/parts";
import { PrintHead } from "@/components/panel/record-parts";
import { matches } from "@/components/panel/student-finder";
import { StudentAvatar } from "@/components/student-avatar";
import { digits, formatDate, num } from "@/lib/admin/data";
import { todayLabel, type Student } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

const GENDER = { male: "ছেলে", female: "মেয়ে" };
const stayOf = (s: Student) => (s.lillah ? "লিল্লাহ বোর্ডিং" : s.residential ? "আবাসিক" : "অনাবাসিক");
const NO_FILTER = { className: "", section: "", gender: "", stay: "", fee: "" };
type By = "id" | "name" | "class" | "born" | "fee";

function StudentList({ initial, group }: { initial: string; group: { className: string; section: string } }) {
  const { students, classes, school, campus, madrasa, home, isAdded, removeStudent } = usePanel();
  const [query, setQuery] = useState(initial);
  const [filter, setFilter] = useState({ ...NO_FILTER, ...group });
  const [filtering, setFiltering] = useState(!!group.className);
  const [sort, setSort] = useState<Sort<By>>({ by: "id", down: false });
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [chosen, setChosen] = useState<string[]>([]);
  const [paying, setPaying] = useState<Student | null>(null);
  const [printing, print] = usePrinting();

  const compare: Record<By, (a: Student, b: Student) => number> = {
    id: (a, b) => Number(a.id) - Number(b.id),
    name: (a, b) => a.name.localeCompare(b.name, "bn"),
    class: (a, b) => classes.indexOf(a.className) - classes.indexOf(b.className) || a.section.localeCompare(b.section) || a.roll - b.roll,
    born: (a, b) => (a.info?.born ?? "").localeCompare(b.info?.born ?? ""),
    fee: (a, b) => a.due - b.due,
  };
  const shown = students
    .filter((s) => matches(s, query)
      && (!filter.className || s.className === filter.className)
      && (!filter.section || s.section === filter.section)
      && (!filter.gender || s.gender === filter.gender)
      && (!filter.stay || stayOf(s) === filter.stay)
      && (!filter.fee || (filter.fee === "due") === s.due > 0))
    .sort((a, b) => (sort.down ? -1 : 1) * compare[sort.by](a, b));
  // Deleting may empty the last page.
  const at = Math.min(page, Math.max(0, Math.ceil(shown.length / size) - 1));
  const rows = shown.slice(at * size, (at + 1) * size);
  const picked = shown.filter((s) => chosen.includes(s.id));
  const output = picked.length ? picked : shown;
  const narrowed = Object.values(filter).filter(Boolean).length;

  const choose = (key: keyof typeof NO_FILTER, label: string, options: [string, string][]) => (
    <label className="font-medium">{label}
      <select value={filter[key]} onChange={(e) => { setFilter({ ...filter, [key]: e.target.value }); setPage(0); }} className="field"><option value="">সব</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  const head = (by: By, label: string, className?: string) => <SortHead by={by} label={label} className={className} sort={sort} onSort={(next) => { setSort(next); setPage(0); }} />;
  const exportFile = () => download(`students-${school.slug}-${campus.id}.csv`, [
    ["আইডি", "নাম", "শ্রেণি", "শাখা", "রোল", "ছেলে/মেয়ে", "জন্ম তারিখ", "বাবার নাম", "মায়ের নাম", "অভিভাবকের মোবাইল", ...(madrasa ? ["থাকা"] : []), "মাসিক ফি", "বাকি মাস"],
    ...output.map((s) => [s.id, s.name, s.className, s.section, String(s.roll), GENDER[s.gender], s.info?.born ?? "", s.info?.fatherName ?? "", s.info?.motherName ?? "", excelPhone(s.phone), ...(madrasa ? [stayOf(s)] : []), String(s.fee), String(s.due)]),
  ]);
  const all = rows.length > 0 && rows.every((s) => chosen.includes(s.id));

  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title="শিক্ষার্থীর তালিকা" text={`${num(shown.length)} জন`}><Link href={`${home}/students/new`} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন শিক্ষার্থী</Link></PageHead>
        <section className="rounded-md border border-line bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
            <span className="relative min-w-0 flex-1 basis-64 lg:max-w-md">
              <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
              <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="নাম, আইডি বা মোবাইল দিয়ে খুঁজুন" placeholder="নাম, আইডি বা মোবাইল দিয়ে খুঁজুন" className="field mt-0 min-h-11 pl-10" />
            </span>
            <button type="button" onClick={() => setFiltering(!filtering)} aria-expanded={filtering} className="btn-sm btn-line"><ListFilter size={17} aria-hidden /> ফিল্টার{narrowed > 0 && <span className="rounded-md bg-accent px-1.5 text-sm text-ink">{num(narrowed)}</span>}</button>
            <span className="flex flex-wrap gap-3 lg:ml-auto">
              <button type="button" disabled={!output.length} onClick={exportFile} className="btn-sm btn-line disabled:opacity-40"><FileSpreadsheet size={17} aria-hidden /> এক্সেল</button>
              <button type="button" disabled={!output.length} onClick={print} className="btn-sm btn-line disabled:opacity-40"><Printer size={17} aria-hidden /> প্রিন্ট</button>
            </span>
          </div>
          {filtering && (
            <div className="grid items-end gap-4 border-b border-line bg-brand-tint p-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-5">
              {choose("className", "শ্রেণি", classes.map((c) => [c, c]))}
              {choose("section", "শাখা", [...new Set(students.map((s) => s.section))].sort().map((c) => [c, c]))}
              {madrasa ? choose("stay", "থাকা", ["আবাসিক", "লিল্লাহ বোর্ডিং", "অনাবাসিক"].map((c) => [c, c])) : choose("gender", "ছেলে বা মেয়ে", Object.entries(GENDER))}
              {choose("fee", "ফি", [["due", "বাকি আছে"], ["paid", "বাকি নেই"]])}
              <button type="button" disabled={!narrowed} onClick={() => { setFilter(NO_FILTER); setPage(0); }} className="btn-sm btn-line min-h-12 disabled:opacity-40">ফিল্টার মুছুন</button>
            </div>
          )}
          {picked.length > 0 && <p role="status" className="flex flex-wrap items-center gap-x-4 border-b border-line px-5 py-2 font-medium">{num(picked.length)} জন বাছাই করা আছে। এক্সেল ও প্রিন্টে শুধু তারা থাকবে। <button type="button" onClick={() => setChosen([])} className="min-h-9 text-brand hover:underline">বাছাই বাদ দিন</button></p>}
          {shown.length === 0 ? <Empty>{students.length ? "এই খোঁজে কাউকে পাওয়া যায়নি।" : "এখনো কোনো শিক্ষার্থী যোগ করা হয়নি।"}</Empty> : (
            <div className="overflow-x-auto">
              <table className={listTable}>
                <thead>
                  <tr>
                    <th className="w-10 max-md:hidden"><input type="checkbox" checked={all} onChange={() => setChosen(all ? chosen.filter((id) => !rows.some((s) => s.id === id)) : [...new Set([...chosen, ...rows.map((s) => s.id)])])} aria-label="এই পাতার সবাইকে বাছাই করুন" className="block size-5 accent-brand" /></th>
                    {head("id", "আইডি")}{head("name", "নাম")}{head("class", "শ্রেণি")}
                    {head("born", "জন্ম তারিখ", "max-2xl:hidden")}
                    <th className="max-2xl:hidden">{madrasa ? "থাকা" : "ছেলে/মেয়ে"}</th>
                    <th>মোবাইল</th><th className="max-xl:hidden">আজ</th>{head("fee", "ফি")}<th className="text-right">কাজ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s.id} className="hover:bg-brand-tint/60">
                      <td className="max-md:hidden!"><input type="checkbox" checked={chosen.includes(s.id)} onChange={() => setChosen(chosen.includes(s.id) ? chosen.filter((id) => id !== s.id) : [...chosen, s.id])} aria-label={`${s.name} বাছাই করুন`} className="block size-5 accent-brand" /></td>
                      <td data-label="আইডি" className="font-medium text-brand tabular-nums">{digits(s.id)}</td>
                      <td><span className="flex items-center gap-3"><StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-11 shrink-0" /><span className="leading-snug"><Link href={`${home}/students/${s.id}`} className="block font-semibold hover:text-brand hover:underline max-md:py-1.5">{s.name}</Link><span className="text-sm text-muted">রোল {num(s.roll)}</span></span></span></td>
                      <td data-label="শ্রেণি">{s.className} ({s.section})</td>
                      <td data-label="জন্ম তারিখ" className="whitespace-nowrap md:max-2xl:hidden">{s.info?.born ? formatDate(s.info.born) : "-"}</td>
                      <td data-label={madrasa ? "থাকা" : "ছেলে/মেয়ে"} className="md:max-2xl:hidden">{madrasa ? stayOf(s) : GENDER[s.gender]}</td>
                      <td data-label="মোবাইল" className="whitespace-nowrap">{digits(s.phone)}</td>
                      <td data-label="আজ" className="md:max-xl:hidden">{todayLabel(s.today)}</td>
                      <td data-label="ফি">{s.lillah ? "ফ্রি" : (
                        <span className="flex flex-wrap items-center gap-2 max-md:justify-end">
                          <DueBadge months={s.due} />
                          {s.due > 0 && <button type="button" onClick={() => setPaying(s)} aria-label={`${s.name} এর ফি নিন`} className="btn-sm btn-brand min-h-10 px-3 whitespace-nowrap">ফি নিন</button>}
                        </span>
                      )}</td>
                      <td>
                        <span className="flex justify-end gap-1">
                          <Link href={`${home}/students/${s.id}`} aria-label={`${s.name} এর বিস্তারিত`} title="বিস্তারিত" className={rowIconBrand}><Eye size={18} /></Link>
                          <Link href={`${home}/students/${s.id}/edit`} aria-label={`${s.name} এর তথ্য বদলান`} title="তথ্য বদলান" className={rowIconBrand}><Pencil size={17} /></Link>
                          {isAdded(s.id) && <button type="button" onClick={() => { if (!ask(`${s.name} এর সব তথ্য মুছে যাবে। মুছবেন?`)) return; setChosen(chosen.filter((id) => id !== s.id)); removeStudent(s.id); }} aria-label={`${s.name} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>}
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
      </div>
      <FeeDialog student={paying} onClose={() => setPaying(null)} />
      {printing && (
        <div className="hidden print:block">
          <PrintHead title={`শিক্ষার্থীর তালিকা, ${num(output.length)} জন`} />
          <table className={printTable}>
            <thead><tr><th>ক্রম</th><th>আইডি</th><th>নাম</th><th>শ্রেণি</th><th>রোল</th><th>জন্ম তারিখ</th><th>মোবাইল</th></tr></thead>
            <tbody>{output.map((s, i) => <tr key={s.id}><td>{num(i + 1)}</td><td>{digits(s.id)}</td><td className="font-semibold">{s.name}</td><td>{s.className} ({s.section})</td><td>{num(s.roll)}</td><td>{s.info?.born ? formatDate(s.info.born) : "-"}</td><td>{digits(s.phone)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FromSearch() {
  const params = useSearchParams();
  return <StudentList key={params.toString()} initial={params.get("q") ?? ""} group={{ className: params.get("class") ?? "", section: params.get("section") ?? "" }} />;
}

export default function Students() {
  return <Suspense><FromSearch /></Suspense>;
}
