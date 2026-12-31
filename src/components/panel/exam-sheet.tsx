"use client";

import Link from "next/link";
import { CircleCheck, Clock, Send, Undo2 } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { western } from "@/components/panel/form-parts";
import { DecisionButtons } from "@/components/panel/parts";
import { digits, formatDate, num } from "@/lib/admin/data";
import { ABSENT } from "@/lib/panel/class-test";
import { TODAY, type Result } from "@/lib/panel/data";
import { goodMark, paperDate, sheetAverage, sheetOf, type MainExam } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";

function Status({ status, head }: { status: Result["status"]; head: boolean }) {
  const { terms } = usePanel().school;
  const [Icon, text, look] = {
    pending: [Clock, head ? "আপনার অনুমোদনের অপেক্ষায়। অনুমোদন দিলে শিক্ষার্থীরা দেখতে পাবে।" : `${terms.headOf} অনুমোদনের অপেক্ষায়। এখন নম্বর বদলানো যাবে না।`, "border-sky-300 bg-sky-50 text-sky-900"],
    approved: [CircleCheck, "ফল প্রকাশিত হয়েছে।", "border-green-300 bg-green-50 text-green-900"],
    rejected: [Undo2, head ? "শিক্ষককে ফেরত দেওয়া হয়েছে। চাইলে নিজেও ঠিক করে প্রকাশ করতে পারেন।" : `${terms.head} ফেরত দিয়েছেন। দেখে আবার জমা দিন।`, "border-red-300 bg-red-50 text-red-900"],
  }[status] as [typeof Clock, string, string];
  return <p role="status" className={`mb-4 flex items-center gap-2 rounded-md border p-4 font-medium ${look}`}><Icon size={20} className="shrink-0" aria-hidden /> {text}</p>;
}

export type Paper = { exam: MainExam; className: string; section: string; subject: string };

/** One subject's marks for one section. A teacher sends them for approval; the head publishes at once. */
export function ExamSheet({ exam, className, section, subject, head = false }: Paper & { head?: boolean }) {
  const panel = usePanel();
  const { me, head: principal, setMark, submitResult, decideResult } = panel;
  const { key, id, result, students, value } = sheetOf(panel, exam, className, section, subject);
  const day = paperDate(panel, exam, className, subject);
  if (day > TODAY && !result) return <Card><Empty>পরীক্ষা {formatDate(day)}। সেদিন থেকে নম্বর দেওয়া যাবে।</Empty></Card>;
  if (students.length === 0) return <Card><Empty>এই পরীক্ষার সময় শাখায় কোনো শিক্ষার্থী ছিল না।</Empty></Card>;

  const locked = !!result && result.status !== "rejected";
  const values = students.map(value);
  const filled = values.filter((v) => goodMark(v, exam.full)).length;
  const left = values.length - filled;
  const by = head ? principal : me;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (left > 0 || locked) return;
        submitResult(key, { id, examId: exam.id, exam: exam.name, className, section, subject, teacher: by.name, teacherId: by.id, students: values.length, average: sheetAverage(values, exam.full) }, Object.fromEntries(students.map((s, i) => [s.id, values[i]])), head ? "approved" : "pending");
      }}
    >
      {result && <Status status={result.status} head={head} />}
      <ul className="grid gap-x-5 rounded-md border border-line bg-white p-2 sm:p-4 lg:grid-cols-2">
        {students.map((s, i) => {
          const v = values[i];
          const away = v === ABSENT;
          const wrong = v !== "" && !goodMark(v, exam.full);
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-x-3 border-b border-line p-2">
              <label className="flex min-w-0 flex-1 items-center gap-3">
                <span className="w-8 shrink-0 text-center font-semibold text-brand">{num(s.roll)}</span>
                <span className="min-w-0 flex-1 font-medium">{s.name}</span>
                <input value={away ? "" : digits(v)} placeholder={away ? "-" : ""} onFocus={(e) => e.target.select()} disabled={locked || away} onChange={(e) => setMark(key, s.id, western(e.target.value).trim())} inputMode="decimal" maxLength={5} aria-invalid={wrong} aria-label={`${s.name}, রোল ${num(s.roll)}, নম্বর`} className={`field mt-0 min-h-11 w-20 shrink-0 scroll-mb-40 text-center text-lg font-semibold disabled:border-transparent disabled:bg-brand-tint ${wrong ? "border-red-600" : ""}`} />
              </label>
              <label className="flex min-h-11 items-center gap-1.5 text-sm"><input type="checkbox" checked={away} disabled={locked} onChange={(e) => setMark(key, s.id, e.target.checked ? ABSENT : "")} aria-label={`${s.name} আসেনি`} className="size-5 accent-brand" /> আসেনি</label>
              {wrong && <span className="w-full text-right text-sm font-medium text-red-700">০ থেকে {num(exam.full)} এর মধ্যে দিন</span>}
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-t-md border border-line bg-white p-4 shadow-[0_-6px_20px_rgb(0_0_0/0.08)]">
        <p>{num(values.length)} জনের মধ্যে <strong>{num(filled)}</strong> জনের নম্বর দেওয়া, গড় <strong>{num(sheetAverage(values, exam.full))}</strong></p>
        {!locked && (
          <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
            {left > 0 && <span className="text-sm text-muted">আরও {num(left)} জনের নম্বর দিলে {head ? "প্রকাশ করা" : "জমা দেওয়া"} যাবে</span>}
            <button type="submit" disabled={left > 0} className="btn-sm btn-brand disabled:opacity-50 max-sm:w-full">{head ? <><CircleCheck size={17} aria-hidden /> ফল প্রকাশ করুন</> : <><Send size={17} aria-hidden /> অনুমোদনের জন্য পাঠান</>}</button>
          </div>
        )}
        {locked && head && <DecisionButtons status={result.status} subject={`${className} ${subject}`} approved="প্রকাশিত" rejected="ফেরত" onDecide={(d) => decideResult(result.id, d)} />}
      </div>
    </form>
  );
}

/** A row of links to choose between, or nothing when there is only one. */
export function LinkTabs({ label, items }: { label: string; items: { text: string; href: string; on: boolean }[] }) {
  if (items.length < 2) return null;
  return <nav aria-label={label} className="mb-4 flex flex-wrap gap-2">{items.map((i) => <Link key={i.href} href={i.href} aria-current={i.on ? "true" : undefined} className={`btn-sm ${i.on ? "btn-brand" : "btn-line"}`}>{i.text}</Link>)}</nav>;
}
export const paperQuery = (p: { exam: string; className: string; section: string; subject?: string }) => `?${new URLSearchParams({ exam: p.exam, class: `${p.className}-${p.section}`, ...(p.subject && { subject: p.subject }) })}`;
