"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { ExamSheet, LinkTabs, paperQuery } from "@/components/panel/exam-sheet";
import { num } from "@/lib/admin/data";
import { sectionKey, sectionLabel } from "@/lib/panel/classes";
import { examSubjects } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";

/** The head looks at one sheet of marks, or fills in one nobody has sent. */
function Page() {
  const panel = usePanel();
  const { exams, sections, home } = panel;
  const path = usePathname();
  const asked = useSearchParams();
  const exam = exams.find((e) => e.id === asked.get("exam") && !e.past);
  const at = sections.find((s) => sectionKey(s) === asked.get("class") && exam?.classes.includes(s.className));
  const subject = exam && at && examSubjects(panel, exam, at.className).find((x) => x === asked.get("subject"));
  if (!exam || !at || !subject) return <><PageHead title="পরীক্ষার নম্বর" back={{ href: `${home}/exams/results`, label: "পরীক্ষার ফল" }} /><Card><Empty>এই নম্বরপত্র পাওয়া যায়নি।</Empty></Card></>;
  return (
    <>
      <PageHead title={`${subject}, ${sectionLabel(at)}`} text={`${exam.name}, পূর্ণমান ${num(exam.full)}`} back={{ href: `${home}/exams/results${paperQuery({ exam: exam.id, className: at.className, section: at.name })}`, label: "পরীক্ষার ফল" }} />
      <LinkTabs label="শাখা বাছাই" items={sections.filter((s) => s.className === at.className).map((s) => ({ text: sectionLabel(s), href: path + paperQuery({ exam: exam.id, className: s.className, section: s.name, subject }), on: s === at }))} />
      <ExamSheet key={`${exam.id}-${sectionKey(at)}-${subject}`} head exam={exam} className={at.className} section={at.name} subject={subject} />
    </>
  );
}
export default function HeadMarks() {
  return <Suspense><Page /></Suspense>;
}
