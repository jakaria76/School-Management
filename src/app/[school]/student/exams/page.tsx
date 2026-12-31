"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { AdmitCard } from "@/components/panel/exam-papers";
import { ExamRoutine } from "@/components/panel/exam-routine";
import { TODAY } from "@/lib/panel/data";
import { useStudent } from "@/lib/panel/student";

export default function MyExams() {
  const { s, exams: results, slots, ...record } = useStudent();
  const all = record.mainExams.filter((e) => e.shown && e.classes.includes(s.className) && (e.to >= TODAY || results.some((r) => r.id === e.id)));
  const [id, setId] = useState("");
  // The nearest exam still to finish, or else the last one held.
  const exam = all.find((e) => e.id === id) ?? all.filter((e) => e.to >= TODAY).at(-1) ?? all[0];
  if (!exam) return <><PageHead title="পরীক্ষার রুটিন" /><Card><Empty>এখন কোনো পরীক্ষা নেই।</Empty></Card></>;
  const card = exam.to >= TODAY && slots.some((x) => x.examId === exam.id && x.className === s.className);
  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title="পরীক্ষার রুটিন">{card && <button type="button" onClick={() => window.print()} className="btn-sm btn-brand"><Printer size={18} aria-hidden /> প্রবেশপত্র প্রিন্ট করুন</button>}</PageHead>
        {all.length > 1 && <div className="mb-5 flex flex-wrap gap-2">{all.map((e) => <button key={e.id} type="button" aria-pressed={e === exam} onClick={() => setId(e.id)} className={`btn-sm ${e === exam ? "btn-brand" : "btn-line"}`}>{e.name}</button>)}</div>}
        <ExamRoutine exam={exam} classes={[s.className]} section={s.section} />
      </div>
      {card && <div className="hidden print:block"><AdmitCard s={s} exam={exam} /></div>}
    </div>
  );
}
