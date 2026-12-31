"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CircleCheck, Eye, Printer } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { SetupList } from "@/components/panel/class-parts";
import { Marksheet } from "@/components/panel/exam-papers";
import { paperQuery } from "@/components/panel/exam-sheet";
import { printTable, rowIconBrand, usePrinting } from "@/components/panel/list-parts";
import { gpaText } from "@/components/panel/student-parts";
import { digits, num } from "@/lib/admin/data";
import { sectionKey } from "@/lib/panel/classes";
import { classLabel, TODAY, type Decision } from "@/lib/panel/data";
import { examProgress, examSubjects, gradeOfPoint, paperDate, rank, sectionBook, sheetOf, type MainExam } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

const LOOKS: Record<Decision | "none" | "later", [string, string]> = {
  approved: ["প্রকাশিত", "border-green-300 bg-green-50 text-green-900"],
  pending: ["অপেক্ষায়", "border-amber-400 bg-amber-50 text-amber-900"],
  rejected: ["ফেরত", "border-red-300 bg-red-50 text-red-900"],
  none: ["নম্বর আসেনি", "border-slate-300 bg-white text-slate-700"],
  later: ["পরীক্ষা বাকি", "border-slate-200 bg-slate-50 text-slate-600"],
};

/** Which subjects' marks are in, section by section. */
function PaperStates({ exam, className, names }: { exam: MainExam; className: string; names: string[] }) {
  const panel = usePanel();
  const { home, approveResults } = panel;
  const papers = examSubjects(panel, exam, className).map((subject) => ({
    subject,
    of: names.map((section) => ({ section, result: sheetOf(panel, exam, className, section, subject).result })),
    later: paperDate(panel, exam, className, subject) > TODAY,
  }));
  const waiting = [...new Set(papers.flatMap((p) => p.of.flatMap((x) => (x.result?.status === "pending" ? [x.result.id] : []))))];
  return (
    <Card title="কোন বিষয়ের নম্বর কত দূর" className="mb-5" action={waiting.length > 0 && <button type="button" onClick={() => ask(`${num(waiting.length)}টি ফল প্রকাশ হবে, শিক্ষার্থীরা দেখতে পাবে। অনুমোদন দেবেন?`) && approveResults(waiting)} className="btn-sm btn-brand"><CircleCheck size={17} aria-hidden /> অপেক্ষায় থাকা {num(waiting.length)}টি অনুমোদন দিন</button>}>
      <div className="relative -m-5 overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="bg-brand-tint"><th className="px-5 py-2.5 text-sm">বিষয়</th>{names.map((n) => <th key={n} className="px-2 py-2.5 text-sm">{n}</th>)}</tr></thead>
          <tbody>
            {papers.map((p) => (
              <tr key={p.subject} className="border-t border-line">
                <th className="px-5 py-1.5 font-medium">{p.subject}</th>
                {p.of.map(({ section, result }) => {
                  const [text, look] = LOOKS[result?.status ?? (p.later ? "later" : "none")];
                  return <td key={section} className="px-2 py-1.5"><Link href={`${home}/exams/marks${paperQuery({ exam: exam.id, className, section, subject: p.subject })}`} aria-label={`${p.subject}, শাখা ${section}: ${text}`} className={`inline-flex min-h-9 items-center rounded-md border px-2.5 text-sm font-medium whitespace-nowrap hover:border-brand hover:text-brand ${look}`}>{text}</Link></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-8 text-sm text-muted">যেকোনোটিতে চাপলে নম্বর দেখা যায়। শিক্ষক না দিলে আপনিও নম্বর দিতে পারেন।</p>
    </Card>
  );
}

function ResultList({ asked }: { asked: { exam: string; className: string; section: string } }) {
  const panel = usePanel();
  const { exams, sections, home } = panel;
  const [id, setId] = useState(asked.exam);
  const [chosenClass, setClass] = useState(asked.className);
  const [chosenSection, setSection] = useState(asked.section);
  const [open, setOpen] = useState("");
  const [printing, print] = usePrinting();
  const held = exams.filter((e) => e.shown && e.from <= TODAY);
  // Opens at the latest exam whose results are all out.
  const exam = held.find((e) => e.id === id) ?? held.find((e) => examProgress(panel, e).state === "published") ?? held[0];
  if (!exam) return <div className="dash"><PageHead title="পরীক্ষার ফল" /><Card><Empty>এখনো কোনো পরীক্ষা শুরু হয়নি।</Empty></Card></div>;

  const className = exam.classes.includes(chosenClass) ? chosenClass : exam.classes[0] ?? "";
  const names = sections.filter((s) => s.className === className).map((s) => s.name);
  const section = names.includes(chosenSection) ? chosenSection : "";
  const books = names.filter((n) => !section || n === section).map((n) => sectionBook(panel, exam, className, n));
  const inPlace = books.length > 1 ? rank(books.flat()) : books.flat(); // one order of merit for all that is shown
  const rows = [...inPlace].sort((a, b) => (a.exam.position ?? 1e6) - (b.exam.position ?? 1e6) || Number(b.exam.gpa !== null) - Number(a.exam.gpa !== null) || b.exam.total - a.exam.total || a.s.roll - b.s.roll);
  // A marksheet always carries the place within the student's own section.
  const sheets = books.flat();
  const done = rows.filter((r) => r.exam.gpa !== null);
  const passed = done.filter((r) => r.exam.gpa);
  const subjects = examSubjects(panel, exam, className);
  const outOf = subjects.length * exam.full;
  const title = `${exam.name}, ${classLabel(className)}${section && ` (${section})`}`;
  const status = (r: (typeof rows)[number]) => (r.exam.gpa === null ? `${num(r.exam.published)} / ${num(subjects.length)} বিষয়` : r.exam.gpa ? "পাস" : "ফেল");
  const markText = (m: (typeof rows)[number]["exam"]["rows"][number]) => (m.mark === null ? "" : m.absent ? "অনু." : num(m.mark));

  const paper = (
    <table className={printTable}>
      <thead><tr><th>ক্রম</th><th>রোল</th><th>নাম</th>{!section && <th>শাখা</th>}{subjects.map((x) => <th key={x} className="num">{x}</th>)}<th className="num">মোট</th><th className="num">জিপিএ</th><th>ফল</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.s.id}><td>{r.exam.position ? num(r.exam.position) : "-"}</td><td>{num(r.s.roll)}</td><td className="font-semibold">{r.s.name}</td>{!section && <td>{r.s.section}</td>}{r.exam.rows.map((m) => <td key={m.subject} className="num">{markText(m)}</td>)}<td className="num">{num(r.exam.total)}</td><td className="num">{gpaText(r.exam)}</td><td>{status(r)}</td></tr>)}</tbody>
    </table>
  );
  const one = sheets.find((r) => r.s.id === open);
  if (one)
    return (
      <div className="dash">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button type="button" onClick={() => setOpen("")} className="btn-sm btn-line"><ArrowLeft size={17} aria-hidden /> ফলের তালিকা</button>
          <h1 className="sr-only">{one.s.name}, মার্কশিট</h1>
          <button type="button" onClick={() => window.print()} className="btn-sm btn-brand"><Printer size={17} aria-hidden /> মার্কশিট প্রিন্ট করুন</button>
        </div>
        <Marksheet s={one.s} exam={one.exam} />
      </div>
    );

  const stats = [["ফল হয়েছে", `${num(done.length)} জন`], ["পাস", `${num(passed.length)} জন`], ["ফেল", `${num(done.length - passed.length)} জন`], ["পাসের হার", done.length ? `${num(Math.round((passed.length / done.length) * 100))}%` : "-"], ["এ প্লাস", `${num(done.filter((r) => r.exam.gpa === 5).length)} জন`], ["গড় জিপিএ", done.length ? digits((done.reduce((n, r) => n + r.exam.gpa!, 0) / done.length).toFixed(2)) : "-"]];
  return (
    <>
      <SetupList
        title="পরীক্ষার ফল" text={title} heading={title} file="exam-results" wide paper={paper}
        sheet={[["ক্রম", "আইডি", "নাম", "শাখা", "রোল", ...subjects, "মোট", "জিপিএ", "ফল"], ...rows.map((r) => [r.exam.position ? String(r.exam.position) : "", r.s.id, r.s.name, r.s.section, String(r.s.roll), ...r.exam.rows.map((m) => (m.mark === null ? "" : m.absent ? "অনুপস্থিত" : String(m.mark))), String(r.exam.total), r.exam.gpa === null ? "" : r.exam.gpa.toFixed(2), status(r)])]}
        add={done.length > 0 && <button type="button" onClick={print} className="btn-sm btn-brand"><Printer size={18} aria-hidden /> সবার মার্কশিট প্রিন্ট</button>}
        lead={<>
          <section className="mb-5 flex flex-wrap gap-3 rounded-md border border-line bg-white p-4">
            <select value={exam.id} onChange={(e) => setId(e.target.value)} aria-label="পরীক্ষা" className="field mt-0 min-h-11 w-auto max-w-full">{held.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
            <select value={className} onChange={(e) => { setClass(e.target.value); setSection(""); }} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto">{exam.classes.map((c) => <option key={c}>{c}</option>)}</select>
            <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="শাখা" className="field mt-0 min-h-11 w-auto"><option value="">সব শাখা</option>{names.map((n) => <option key={n}>{n}</option>)}</select>
          </section>
          {!exam.past && <PaperStates exam={exam} className={className} names={names.filter((n) => !section || n === section)} />}
          {done.length > 0 && <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{stats.map(([k, v]) => <div key={k} className="rounded-md bg-white p-4 shadow-sm"><dt className="text-muted">{k}</dt><dd className="font-display text-2xl font-bold">{v}</dd></div>)}</dl>}
        </>}
        said="" empty="এই শ্রেণির কেউ পরীক্ষা দেয়নি।"
        note={section ? "মেধাক্রম এই শাখার মধ্যে। যারা ফেল করেছে তাদের ক্রম নেই।" : "মেধাক্রম পুরো শ্রেণির মধ্যে। যারা ফেল করেছে তাদের ক্রম নেই।"}
        rows={rows} keyOf={(r) => r.s.id}
        columns={[
          { label: "মেধাক্রম", cell: (r) => <span className="font-display text-lg font-bold text-brand">{r.exam.position ? num(r.exam.position) : "-"}</span>, text: (r) => num(r.exam.position ?? 0) },
          { label: "নাম", cell: (r) => <Link href={`${home}/students/${r.s.id}`} className="inline-flex min-h-9 items-center font-semibold hover:text-brand hover:underline">{r.s.name}</Link>, text: (r) => r.s.name },
          { label: "শাখা ও রোল", cell: (r) => `${r.s.section}, ${num(r.s.roll)}`, text: (r) => `${r.s.section}, ${num(r.s.roll)}` },
          { label: "মোট নম্বর", cell: (r) => (r.exam.published ? `${num(r.exam.total)} / ${num(outOf)}` : "-"), text: (r) => num(r.exam.total) },
          { label: "জিপিএ", cell: (r) => <span className="font-semibold">{gpaText(r.exam)}</span>, text: (r) => gpaText(r.exam) },
          { label: "গ্রেড", cell: (r) => (r.exam.gpa === null ? "-" : gradeOfPoint(r.exam.gpa)), text: (r) => (r.exam.gpa === null ? "-" : gradeOfPoint(r.exam.gpa)) },
          { label: "ফল", cell: (r) => <span className={`inline-block rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap ${LOOKS[r.exam.gpa === null ? "none" : r.exam.gpa ? "approved" : "rejected"][1]}`}>{status(r)}</span>, text: status },
        ]}
        actions={(r) => <button type="button" onClick={() => { setOpen(r.s.id); window.scrollTo(0, 0); }} aria-label={`${r.s.name} এর মার্কশিট`} title="মার্কশিট" className={rowIconBrand}><Eye size={18} /></button>}
      />
      {printing && <div className="hidden print:block">{sheets.filter((r) => r.exam.gpa !== null).map((r) => <div key={r.s.id} className="break-after-page last:break-after-auto"><Marksheet s={r.s} exam={r.exam} /></div>)}</div>}
    </>
  );
}

function FromLink() {
  const params = useSearchParams();
  const { sections } = usePanel();
  const at = sections.find((s) => sectionKey(s) === params.get("class"));
  return <ResultList key={params.toString()} asked={{ exam: params.get("exam") ?? "", className: at?.className ?? "", section: at?.name ?? "" }} />;
}
export default function ExamResults() {
  return <Suspense><FromLink /></Suspense>;
}
