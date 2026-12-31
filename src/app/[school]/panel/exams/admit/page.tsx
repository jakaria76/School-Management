"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { AdmitCard } from "@/components/panel/exam-papers";
import { num } from "@/lib/admin/data";
import { inSection } from "@/lib/panel/classes";
import { TODAY } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

export default function AdmitCards() {
  const { exams, sections, students, slots } = usePanel();
  const [id, setId] = useState("");
  const [chosenClass, setClass] = useState("");
  const [chosenSection, setSection] = useState("");
  const [who, setWho] = useState("");
  const coming = exams.filter((e) => e.to >= TODAY);
  const exam = coming.find((e) => e.id === id) ?? coming.at(-1);
  if (!exam) return <div className="dash"><PageHead title="প্রবেশপত্র" /><Card><Empty>সামনে কোনো পরীক্ষা নেই। পরীক্ষা যোগ করলে এখান থেকে প্রবেশপত্র প্রিন্ট করা যাবে।</Empty></Card></div>;
  const className = exam.classes.includes(chosenClass) ? chosenClass : exam.classes[0] ?? "";
  const names = sections.filter((s) => s.className === className).map((s) => s.name);
  const section = names.includes(chosenSection) ? chosenSection : names[0] ?? "";
  const people = inSection(students, { className, name: section }).sort((a, b) => a.roll - b.roll);
  const shown = people.filter((s) => !who || s.id === who);
  const ready = slots.some((s) => s.examId === exam.id && s.className === className);
  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title="প্রবেশপত্র" text={`${exam.name}, ${className} (${section}), ${num(shown.length)}টি`}>
          <button type="button" disabled={!ready || !shown.length} onClick={() => window.print()} className="btn-sm btn-brand disabled:opacity-50"><Printer size={18} aria-hidden /> প্রিন্ট করুন</button>
        </PageHead>
        <section className="mb-5 flex flex-wrap gap-3 rounded-md border border-line bg-white p-4">
          <select value={exam.id} onChange={(e) => setId(e.target.value)} aria-label="পরীক্ষা" className="field mt-0 min-h-11 w-auto max-w-full">{coming.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          <select value={className} onChange={(e) => { setClass(e.target.value); setSection(""); setWho(""); }} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto">{exam.classes.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={section} onChange={(e) => { setSection(e.target.value); setWho(""); }} aria-label="শাখা" className="field mt-0 min-h-11 w-auto">{names.map((n) => <option key={n}>{n}</option>)}</select>
          <select value={who} onChange={(e) => setWho(e.target.value)} aria-label="শিক্ষার্থী" className="field mt-0 min-h-11 w-auto max-w-full"><option value="">সবাই</option>{people.map((s) => <option key={s.id} value={s.id}>{num(s.roll)}, {s.name}</option>)}</select>
        </section>
      </div>
      {!ready ? <Card><Empty>এই শ্রেণির পরীক্ষার রুটিন এখনো তৈরি হয়নি। আগে “পরীক্ষার রুটিন” পাতা থেকে তৈরি করুন।</Empty></Card>
        : !shown.length ? <Card><Empty>এই শাখায় কোনো শিক্ষার্থী নেই।</Empty></Card>
        : <div className="grid gap-5 xl:grid-cols-2 print:block print:space-y-6">{shown.map((s) => <AdmitCard key={s.id} s={s} exam={exam} />)}</div>}
    </div>
  );
}
