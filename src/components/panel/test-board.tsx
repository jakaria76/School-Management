"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, Clock, FileSpreadsheet, Pencil, PencilLine, Plus, Printer, Send, Trash2 } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { western } from "@/components/panel/form-parts";
import { download, printTable, usePrinting } from "@/components/panel/list-parts";
import { PrintHead } from "@/components/panel/record-parts";
import { TestForm } from "@/components/panel/test-form";
import { digits, formatDate, num } from "@/lib/admin/data";
import { ABSENT, testRoster, testState, testStats, validMark, type ClassTest, type TestState } from "@/lib/panel/class-test";
import type { Group } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

const STATES: Record<TestState, { label: string; Icon: typeof Clock; look: string }> = {
  marks: { label: "নম্বর বাকি", Icon: PencilLine, look: "border-amber-400 bg-amber-50 text-amber-900" },
  coming: { label: "সামনে", Icon: Clock, look: "border-sky-300 bg-sky-50 text-sky-900" },
  published: { label: "ফল প্রকাশিত", Icon: CircleCheck, look: "border-green-300 bg-green-50 text-green-900" },
};
function StateBadge({ test }: { test: ClassTest }) {
  const { label, Icon, look } = STATES[testState(test)];
  return <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap ${look}`}><Icon size={14} aria-hidden /> {label}</span>;
}
const groupKey = (t: Pick<ClassTest, "className" | "section">) => `${t.className}-${t.section}`;

/** Class tests for those who take them. The head has every section, a teacher their own tests. */
export function TestBoard({ head = false }: { head?: boolean }) {
  return <Suspense><Board head={head} /></Suspense>;
}

function Board({ head }: { head: boolean }) {
  const { tests, me, groups: own, students, classes } = usePanel();
  const [message, setMessage] = useState("");
  const id = useSearchParams().get("test");
  const groups: Group[] = !head ? own : [...new Map(students.map((s) => [groupKey(s), { key: groupKey(s), className: s.className, section: s.section, label: `${s.className} (${s.section})`, students: [] }])).values()]
    .sort((a, b) => classes.indexOf(a.className) - classes.indexOf(b.className) || a.section.localeCompare(b.section));
  const mine = head ? tests : tests.filter((t) => t.teacherId === me.id);
  const open = mine.find((t) => t.id === id);
  return (
    <div className="dash">
      {open ? <Sheet key={open.id} test={open} head={head} groups={groups} message={message} onMessage={setMessage} /> : <List tests={mine} groups={groups} head={head} message={message} onMessage={setMessage} />}
    </div>
  );
}

const Message = ({ children }: { children: string }) => <p role="status" className={children ? "mb-5 flex items-center gap-2 rounded-md border border-green-300 bg-green-50 px-4 py-3 font-medium text-green-900 print:hidden" : "sr-only"}>{children && <CircleCheck size={19} aria-hidden />}{children}</p>;

type Shared = { head: boolean; groups: Group[]; message: string; onMessage: (m: string) => void };

const ORDER: TestState[] = ["marks", "coming", "published"];
function List({ tests, groups, head, message, onMessage }: Shared & { tests: ClassTest[] }) {
  const { teachers, school } = usePanel();
  const path = usePathname();
  const [state, setState] = useState<"" | TestState>("");
  const [group, setGroup] = useState("");
  const [adding, setAdding] = useState(false);
  const inGroup = tests.filter((t) => !group || groupKey(t) === group);
  const rows = inGroup.filter((t) => !state || testState(t) === state).sort((a, b) => {
    const [x, y] = [testState(a), testState(b)];
    return ORDER.indexOf(x) - ORDER.indexOf(y) || (x === "published" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
  });
  return (
    <>
      <PageHead title="ক্লাস টেস্ট" text="ফল প্রকাশ করলে শিক্ষার্থীরা নিজের প্যানেলে নম্বর দেখতে পাবে।">
        {groups.length > 0 && <button type="button" onClick={() => setAdding(true)} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন ক্লাস টেস্ট</button>}
      </PageHead>
      <Message>{message}</Message>
      <section className="rounded-md border border-line bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
          <div role="group" aria-label="অবস্থা" className="flex flex-wrap gap-2">
            {(["", ...ORDER] as const).map((key) => <button key={key} type="button" aria-pressed={state === key} onClick={() => setState(key)} className={`btn-sm ${state === key ? "btn-brand" : "btn-line"} max-sm:px-3`}>{key ? STATES[key].label : "সব"} ({num(inGroup.filter((t) => !key || testState(t) === key).length)})</button>)}
          </div>
          {groups.length > 1 && <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto max-sm:w-full sm:ml-auto"><option value="">সব শ্রেণি</option>{groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}</select>}
        </div>
        {rows.length === 0 ? <Empty>{groups.length === 0 ? "শ্রেণিতে এখনো কোনো শিক্ষার্থী নেই।" : "কোনো ক্লাস টেস্ট নেই।"}</Empty> : (
          <table className="data-table [&_td]:px-2.5 [&_td]:align-middle [&_td:first-child]:pl-5 [&_th]:px-2.5 [&_th:first-child]:pl-5">
            <thead><tr><th>টেস্ট</th><th>শ্রেণি</th>{head && <th>শিক্ষক</th>}<th>তারিখ</th><th className="num">পূর্ণমান</th><th className="num">গড়</th><th>অবস্থা</th><th className="text-right">কাজ</th></tr></thead>
            <tbody>
              {rows.map((t) => {
                const at = testState(t);
                const { average } = testStats(t);
                return (
                  <tr key={t.id} className="hover:bg-brand-tint/60">
                    <td className="leading-snug"><span className="block font-semibold break-words">{t.subject}</span><span className="text-sm font-normal text-muted">{t.title}{t.byHead && !head && `, ${school.terms.head} দিয়েছেন`}</span></td>
                    <td data-label="শ্রেণি">{t.className} ({t.section})</td>
                    {head && <td data-label="শিক্ষক">{teachers.find((x) => x.id === t.teacherId)?.name ?? "-"}</td>}
                    <td data-label="তারিখ">{formatDate(t.date)}</td>
                    <td data-label="পূর্ণমান" className="num">{num(t.full)}</td>
                    <td data-label="গড়" className="num">{t.published && average !== null ? num(average) : "-"}</td>
                    <td data-label="অবস্থা"><StateBadge test={t} /></td>
                    <td className="text-right"><Link href={`${path}?test=${encodeURIComponent(t.id)}`} onClick={() => onMessage("")} aria-label={`${t.subject}, ${t.title}, ${t.className} (${t.section}): ${at === "marks" ? "নম্বর দিন" : "দেখুন"}`} className={`btn-sm min-h-10 whitespace-nowrap ${at === "marks" ? "btn-brand" : "btn-line"}`}>{at === "marks" ? "নম্বর দিন" : "দেখুন"}</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
      {adding && <TestForm head={head} groups={groups} start={group || undefined} onClose={() => setAdding(false)} onSaved={() => { setState(""); onMessage("ক্লাস টেস্ট যোগ হয়েছে। শিক্ষার্থীরা তারিখ ও পড়া দেখতে পাবে।"); }} />}
    </>
  );
}

function Sheet({ test, head, groups, message, onMessage }: Shared & { test: ClassTest }) {
  const { students, teachers, removeTest } = usePanel();
  const path = usePathname();
  const router = useRouter();
  const [changing, setChanging] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const roster = testRoster(students, test);
  const at = testState(test);
  const manage = head || !test.byHead;
  const facts = [["শ্রেণি", `${test.className} (${test.section})`], ["তারিখ", formatDate(test.date)], ["পূর্ণমান", num(test.full)], ["শিক্ষক", teachers.find((t) => t.id === test.teacherId)?.name ?? "-"]];
  return (
    <>
      <div className="print:hidden">
        <PageHead title={`${test.subject}, ${test.title}`} back={{ href: path, label: "সব ক্লাস টেস্ট" }}>
          {manage && <>
            <button type="button" onClick={() => { if (!ask(`${test.subject}, ${test.title} মুছবেন? দেওয়া নম্বরও মুছে যাবে।`)) return; onMessage("ক্লাস টেস্ট মোছা হয়েছে।"); router.replace(path); removeTest(test.id); }} className="btn-sm border border-red-700 text-red-700 hover:bg-red-700 hover:text-white"><Trash2 size={17} aria-hidden /> মুছুন</button>
            <button type="button" onClick={() => setChanging(true)} className="btn-sm btn-line"><Pencil size={17} aria-hidden /> টেস্ট বদলান</button>
          </>}
        </PageHead>
        <Message>{message}</Message>
        <section className="mb-5 rounded-md border border-line bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <dl className="flex flex-wrap gap-x-10 gap-y-3">{facts.map(([k, v]) => <div key={k} className="leading-snug"><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
            <StateBadge test={test} />
          </div>
          {test.topics && <p className="mt-4 border-t border-line pt-4 break-words whitespace-pre-line"><span className="text-muted">পড়া: </span>{test.topics}</p>}
        </section>
        {at === "coming" ? <Card><Empty>{formatDate(test.date)} টেস্ট হওয়ার পর এখানে নম্বর দেওয়া যাবে।</Empty></Card>
          : roster.length === 0 ? <Card><Empty>এই শ্রেণিতে কোনো শিক্ষার্থী নেই।</Empty></Card>
            : at === "marks" || correcting ? <MarkForm test={test} roster={roster} onDone={() => { setCorrecting(false); window.scrollTo({ top: 0 }); onMessage(correcting ? "বদল সেভ হয়েছে। শিক্ষার্থীরা নতুন নম্বর দেখছে।" : "ফল প্রকাশ হয়েছে। শিক্ষার্থীরা এখন দেখতে পাচ্ছে।"); }} onCancel={correcting ? () => setCorrecting(false) : undefined} /> : null}
      </div>
      {at === "published" && !correcting && <Results test={test} roster={roster} onCorrect={() => { setCorrecting(true); onMessage(""); }} />}
      {changing && <TestForm test={test} head={head} groups={groups.some((g) => g.key === groupKey(test)) ? groups : [...groups, { key: groupKey(test), className: test.className, section: test.section, label: `${test.className} (${test.section})`, students: [] }]} onClose={() => setChanging(false)} onSaved={() => onMessage("বদল সেভ হয়েছে।")} />}
    </>
  );
}

type Row = ReturnType<typeof testRoster>[number];

/** Marks are kept while typing until the result is out; corrections after that wait for the button. */
function MarkForm({ test, roster, onDone, onCancel }: { test: ClassTest; roster: Row[]; onDone: () => void; onCancel?: () => void }) {
  const { saveTest } = usePanel();
  const [marks, setMarks] = useState(test.marks);
  const change = (id: string, v: string) => {
    const next = { ...marks, [id]: v };
    if (!v) delete next[id];
    setMarks(next);
    if (!test.published) saveTest({ ...test, marks: next });
  };
  const done = roster.filter((s) => marks[s.id] === ABSENT || validMark(marks[s.id] ?? "", test.full)).length;
  const left = roster.length - done;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (left) return; saveTest({ ...test, marks, published: true }); onDone(); }}>
      <ul className="grid gap-x-8 rounded-md border border-line bg-white p-2 sm:p-4 lg:grid-cols-2">
        {roster.map((s) => {
          const v = marks[s.id] ?? "";
          const absent = v === ABSENT;
          const wrong = !absent && v !== "" && !validMark(v, test.full);
          return (
            <li key={s.id} className="flex items-center gap-2 border-b border-line px-1 py-2 sm:gap-3 sm:px-2">
              <span className="w-7 shrink-0 text-center font-semibold text-brand">{num(s.roll)}</span>
              <span className="min-w-0 flex-1 leading-snug font-medium">{s.name}{wrong && <span role="alert" className="block text-sm text-red-700">০ থেকে {num(test.full)}</span>}</span>
              <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 text-sm"><input type="checkbox" checked={absent} onChange={(e) => change(s.id, e.target.checked ? ABSENT : "")} aria-label={`${s.name} অনুপস্থিত`} className="size-5 accent-brand" /> আসেনি</label>
              <input
                value={absent ? "" : digits(v)}
                disabled={absent}
                onChange={(e) => change(s.id, western(e.target.value).trim())}
                onFocus={(e) => e.target.select()}
                // Enter goes to the next student instead of publishing.
                onKeyDown={(e) => { if (e.key !== "Enter") return; e.preventDefault(); const all = [...e.currentTarget.form!.querySelectorAll<HTMLInputElement>("input[inputmode]:enabled")]; all[all.indexOf(e.currentTarget) + 1]?.focus(); }}
                inputMode="decimal" maxLength={5} autoComplete="off" aria-invalid={wrong} aria-label={`${s.name}, রোল ${num(s.roll)}, নম্বর`}
                className={`field mt-0 min-h-11 w-16 shrink-0 px-1 sm:w-20 scroll-mt-24 scroll-mb-40 text-center text-lg font-semibold disabled:bg-slate-100 ${wrong ? "border-red-600" : ""}`}
              />
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-t-md border border-line bg-white p-4 shadow-[0_-6px_20px_rgb(0_0_0/0.08)]">
        <p>{num(roster.length)} জনের মধ্যে <strong>{num(done)}</strong> জনের নম্বর দেওয়া{!test.published && <span className="block text-sm text-muted">নম্বর নিজে নিজে জমা থাকে। প্রকাশের আগে কেউ দেখবে না।</span>}</p>
        <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
          {left > 0 && <span className="text-sm text-muted">আরও {num(left)} জন বাকি</span>}
          {onCancel && <button type="button" onClick={onCancel} className="btn-sm btn-line">বাতিল</button>}
          <button type="submit" disabled={left > 0} className="btn-sm btn-brand disabled:opacity-50 max-sm:flex-1"><Send size={17} aria-hidden /> {test.published ? "বদল সেভ করুন" : "ফল প্রকাশ করুন"}</button>
        </div>
      </div>
    </form>
  );
}

function Results({ test, roster, onCorrect }: { test: ClassTest; roster: Row[]; onCorrect: () => void }) {
  const { school } = usePanel();
  const [byMark, setByMark] = useState(false);
  const [printing, print] = usePrinting();
  const { sat, absent, average, high, low } = testStats(test);
  const score = (s: Row) => (validMark(test.marks[s.id] ?? "", test.full) ? Number(test.marks[s.id]) : -1);
  // Someone put in the section later has no mark here.
  const rows = roster.filter((s) => s.id in test.marks).sort((a, b) => (byMark ? score(b) - score(a) : 0) || a.roll - b.roll);
  const markText = (s: Row) => (test.marks[s.id] === ABSENT ? "অনুপস্থিত" : num(Number(test.marks[s.id])));
  const show = (n: number | null) => (n === null ? "-" : num(n));
  const stats = [["গড়", show(average)], ["সর্বোচ্চ", show(high)], ["সর্বনিম্ন", show(low)], ["পরীক্ষা দিয়েছে", `${num(sat)} জন`], ["অনুপস্থিত", `${num(absent)} জন`]];
  const table = [["রোল", "আইডি", "নাম", "নম্বর", "পূর্ণমান"], ...rows.map((s) => [num(s.roll), digits(s.id), s.name, markText(s), num(test.full)])];
  return (
    <>
      <div className="print:hidden">
        <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">{stats.map(([k, v]) => <div key={k} className="stat rounded-md border border-line bg-white p-4 max-sm:last:col-span-2"><dt className="text-muted">{k}</dt><dd className="font-display text-2xl font-bold">{v}</dd></div>)}</dl>
        <section className="rounded-md border border-line bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
            <select value={byMark ? "mark" : "roll"} onChange={(e) => setByMark(e.target.value === "mark")} aria-label="সাজান" className="field mt-0 min-h-11 w-auto sm:mr-auto max-sm:w-full"><option value="roll">রোল অনুযায়ী</option><option value="mark">নম্বর অনুযায়ী</option></select>
            <button type="button" onClick={() => download(`class-test-${school.slug}-${test.date}.csv`, table)} className="btn-sm btn-line"><FileSpreadsheet size={17} aria-hidden /> এক্সেল</button>
            <button type="button" onClick={print} className="btn-sm btn-line"><Printer size={17} aria-hidden /> প্রিন্ট</button>
            <button type="button" onClick={onCorrect} className="btn-sm btn-line"><PencilLine size={17} aria-hidden /> নম্বর ঠিক করুন</button>
          </div>
          <ul className="grid gap-x-10 px-5 py-2 lg:grid-cols-2">
            {rows.map((s) => (
              <li key={s.id} className="flex items-center gap-3 border-b border-line py-2.5">
                <span className="w-7 shrink-0 text-center font-semibold text-brand">{num(s.roll)}</span>
                <span className="min-w-0 flex-1 leading-snug font-medium">{s.name}</span>
                {score(s) >= 0 ? <><MarkBar share={score(s) / test.full} className="w-32 max-sm:hidden" /><span className="w-18 text-right"><strong>{markText(s)}</strong><span className="text-sm text-muted"> / {num(test.full)}</span></span></> : <span className="text-sm font-medium text-red-700">অনুপস্থিত</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {printing && (
        <div className="hidden print:block">
          <PrintHead title={`${test.subject}, ${test.title}, ${test.className} (${test.section}), ${formatDate(test.date)}`} />
          <table className={printTable}><thead><tr>{table[0].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{table.slice(1).map((r) => <tr key={r[1]}>{r.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table>
        </div>
      )}
    </>
  );
}

export const MarkBar = ({ share, className = "" }: { share: number; className?: string }) => <span aria-hidden className={`block h-2 shrink-0 overflow-hidden rounded-full bg-line ${className}`}><span className="block h-full rounded-full bg-brand" style={{ width: `${share * 100}%` }} /></span>;
