"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { ExamSheet, LinkTabs, paperQuery } from "@/components/panel/exam-sheet";
import { num } from "@/lib/admin/data";
import { TODAY } from "@/lib/panel/data";
import { teacherPapers } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";

function Page() {
  const panel = usePanel();
  const { exams, groups, me } = panel;
  const path = usePathname();
  const asked = useSearchParams();
  // Only what this teacher has to mark: exam, then section, then subject.
  const own = exams.filter((e) => e.shown && !e.past).map((exam) => ({ exam, groups: groups.map((g) => ({ g, subjects: teacherPapers(panel, me, exam, g.className, g.section) })).filter((x) => x.subjects.length > 0) })).filter((x) => x.groups.length > 0);
  const chosen = own.find((x) => x.exam.id === asked.get("exam")) ?? own.find((x) => x.exam.from <= TODAY) ?? own[0];
  if (!chosen) return <><PageHead title="নম্বর দিন" /><Card><Empty>নম্বর দেওয়ার মতো কোনো পরীক্ষা নেই।</Empty></Card></>;
  const { exam } = chosen;
  const { g, subjects } = chosen.groups.find((x) => x.g.key === asked.get("class")) ?? chosen.groups[0];
  const subject = subjects.find((x) => x === asked.get("subject")) ?? (subjects.includes(me.subject) ? me.subject : subjects[0]);
  const to = (examId: string, group: typeof g, x?: string) => path + paperQuery({ exam: examId, className: group.className, section: group.section, subject: x });
  return (
    <>
      <PageHead title="নম্বর দিন" text={`${exam.name}, ${subject}, ${g.label}, পূর্ণমান ${num(exam.full)}`} />
      <LinkTabs label="পরীক্ষা বাছাই" items={own.map((x) => ({ text: x.exam.name, href: to(x.exam.id, g), on: x.exam.id === exam.id }))} />
      <LinkTabs label="শ্রেণি বাছাই" items={chosen.groups.map((x) => ({ text: x.g.label, href: to(exam.id, x.g, subject), on: x.g.key === g.key }))} />
      <LinkTabs label="বিষয় বাছাই" items={subjects.map((x) => ({ text: x, href: to(exam.id, g, x), on: x === subject }))} />
      <ExamSheet key={`${exam.id}-${g.key}-${subject}`} exam={exam} className={g.className} section={g.section} subject={subject} />
    </>
  );
}
export default function Marks() {
  return <Suspense><Page /></Suspense>;
}
