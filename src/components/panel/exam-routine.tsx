"use client";

import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { formatDate, num } from "@/lib/admin/data";
import { TODAY, WEEKDAYS, weekdayOf } from "@/lib/panel/data";
import { byTime, homeRoom, slotLength, slotTime, type MainExam } from "@/lib/panel/exams";
import { eventWhen } from "@/lib/panel/events";
import { usePanel } from "@/lib/panel/store";
import { roomLabel } from "@/lib/panel/timetable";

export const examDates = (e: MainExam) => (e.from === e.to ? formatDate(e.from) : `${formatDate(e.from)} থেকে ${formatDate(e.to)}`);

/** One exam's papers for a student's section, or for all the classes a teacher takes. */
export function ExamRoutine({ exam, classes, section }: { exam: MainExam; classes: string[]; section?: string }) {
  const { slots, sections } = usePanel();
  const own = slots.filter((s) => s.examId === exam.id && classes.includes(s.className)).sort((a, b) => byTime(a, b) || classes.indexOf(a.className) - classes.indexOf(b.className));
  const many = classes.length > 1;
  return (
    <Card title={exam.name} action={<span className="text-muted">{examDates(exam)}</span>}>
      {own.length === 0 ? <Empty>রুটিন এখনো তৈরি হয়নি।</Empty> : (
        <div className="-m-5">
          <table className="data-table">
            <thead><tr><th>তারিখ</th>{many && <th>শ্রেণি</th>}<th>বিষয়</th><th>সময়</th><th>রুম</th><th>কবে</th></tr></thead>
            <tbody>
              {own.map((s) => {
                const room = s.room ?? (section ? homeRoom(sections, s.className, section) : undefined);
                return (
                  <tr key={`${s.className}-${s.subject}`} className={s.date === TODAY ? "bg-brand-tint" : ""}>
                    <td className="font-semibold">{formatDate(s.date)}, {WEEKDAYS[weekdayOf(s.date)]}</td>
                    {many && <td data-label="শ্রেণি">{s.className}</td>}
                    <td data-label="বিষয়" className="font-semibold">{s.subject}</td>
                    <td data-label="সময়"><span>{slotTime(s)} <span className="text-muted">({slotLength(s)})</span></span></td>
                    <td data-label="রুম">{room ? roomLabel(room) : "নিজের শ্রেণিকক্ষ"}</td>
                    <td data-label="কবে" className={s.date < TODAY ? "text-muted" : "font-medium"}>{eventWhen({ date: s.date })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-10 text-sm text-muted">প্রতি বিষয়ে পূর্ণমান {num(exam.full)}, পাস নম্বর {num(exam.pass)}।</p>
    </Card>
  );
}

/** A reminder on the dashboard while an exam is coming or going on. */
export function NextExam({ classes, home }: { classes: string[]; home: string }) {
  const next = usePanel().exams.filter((e) => e.shown && e.to >= TODAY && e.classes.some((c) => classes.includes(c))).at(-1);
  if (!next) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-sky-300 bg-sky-50 p-4 text-sky-950">
      <p className="font-medium">{next.name}: {examDates(next)} ({eventWhen({ date: next.from, until: next.to })})</p>
      <Link href={`${home}/exams`} className="btn-sm btn-brand"><CalendarDays size={18} aria-hidden /> পরীক্ষার রুটিন</Link>
    </div>
  );
}
