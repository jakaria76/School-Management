"use client";

import { Card, Empty, PageHead } from "@/components/admin/ui";
import { ExamRoutine } from "@/components/panel/exam-routine";
import { usePanel } from "@/lib/panel/store";

export default function TeacherExams() {
  const { exams, classes: all, me, groups } = usePanel();
  const classes = all.filter((c) => me.classes.includes(c) || groups.some((g) => g.className === c));
  const own = exams.filter((e) => e.shown && !e.past && e.classes.some((c) => classes.includes(c)));
  return (
    <div className="dash">
      <PageHead title="পরীক্ষার রুটিন" text="আপনার শ্রেণিগুলোর পরীক্ষা। পরীক্ষার দিন থেকে “নম্বর” পাতায় নম্বর দেওয়া যাবে।" />
      <div className="grid gap-5">{own.length ? own.map((e) => <ExamRoutine key={e.id} exam={e} classes={classes.filter((c) => e.classes.includes(c))} />) : <Card><Empty>এখন কোনো পরীক্ষা নেই।</Empty></Card>}</div>
    </div>
  );
}
