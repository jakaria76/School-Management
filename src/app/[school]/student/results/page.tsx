"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { chooseExam, EvaluationCard, ExamRecord } from "@/components/panel/student-records";
import { Marksheet } from "@/components/panel/exam-papers";
import { num } from "@/lib/admin/data";
import { useStudent } from "@/lib/panel/student";

export default function MyResults() {
  const { s, school, small, exams, evaluation, teacherOf } = useStudent();
  const [name, setName] = useState("");
  const exam = chooseExam(exams, name);
  const printer = exam && <button type="button" onClick={() => window.print()} disabled={exam.gpa === null} className="btn-sm btn-line disabled:opacity-50"><Printer size={18} aria-hidden /> মার্কশিট প্রিন্ট করুন</button>;
  if (small)
    return (
      <>
        <div className="print:hidden">
        <PageHead title="ফলাফল" text="শিশু কোন কাজ কতটা পারছে, আর পরীক্ষায় কেমন করেছে।">{printer}</PageHead>
        <EvaluationCard items={evaluation} />
        {teacherOf("") && <p className="mt-4 text-muted">শ্রেণি শিক্ষক: {teacherOf("")?.name}</p>}
        {exam && <div className="mt-8"><ExamRecord exams={exams} exam={exam} onPick={setName} /></div>}
        </div>
        {exam && <div className="hidden print:block"><Marksheet s={s} exam={exam} /></div>}
      </>
    );
  if (!exam) return <><PageHead title="ফলাফল" /><Card><Empty>এখনো কোনো পরীক্ষা হয়নি।</Empty></Card></>;
  return (
    <>
      <div className="print:hidden">
        <PageHead title="ফলাফল">{printer}</PageHead>
        <ExamRecord exams={exams} exam={exam} onPick={setName} />
        <p className="mt-4 text-sm text-muted">প্রতি বিষয়ে পূর্ণমান {num(exam.full)}, পাস নম্বর {num(exam.pass)}। {school.terms.head} অনুমোদন দিলে একটি বিষয়ের ফল এখানে আসে।</p>
      </div>
      <div className="hidden print:block"><Marksheet s={s} exam={exam} /></div>
    </>
  );
}
