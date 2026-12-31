"use client";

import { Crest } from "@/components/crest";
import { gpaText } from "@/components/panel/student-parts";
import { StudentAvatar } from "@/components/student-avatar";
import { digits, formatDate, num } from "@/lib/admin/data";
import { classLabel, WEEKDAYS, weekdayOf, type Student } from "@/lib/panel/data";
import { byTime, gradeOf, gradeOfPoint, homeRoom, slotTime, type Exam, type MainExam } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";
import { roomLabel } from "@/lib/panel/timetable";

// The two papers of an exam: the admit card before it, the marksheet after.

function Head({ title, exam }: { title: string; exam: string }) {
  const { school, campus, multi, madrasa } = usePanel();
  return (
    <header className="flex items-center justify-center gap-4 border-b-2 border-brand pb-3 text-center">
      <Crest crescent={madrasa} className="h-12 shrink-0" />
      <div className="leading-snug">
        <p className="font-display text-xl font-bold text-brand">{school.name}</p>
        <p className="text-sm">{multi && `${campus.name}, `}{campus.address}</p>
        <p className="mt-1 font-semibold">{title}, {exam}</p>
      </div>
    </header>
  );
}
const Facts = ({ facts }: { facts: [string, string | undefined][] }) => (
  <dl className="grid flex-1 grid-cols-2 gap-x-5 gap-y-1">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-2 leading-snug"><dt className="shrink-0 text-muted">{k}:</dt><dd className="min-w-0 font-semibold">{v}</dd></div>)}</dl>
);
const Signs = ({ names }: { names: string[] }) => <div className="mt-12 flex justify-between gap-4 text-sm in-[.admit-card]:print:mt-8">{names.map((n) => <p key={n} className="border-t border-ink px-3 pt-1">{n}</p>)}</div>;
const cell = "border border-line px-2 py-1";

export function AdmitCard({ s, exam }: { s: Student; exam: MainExam }) {
  const { school, slots, sections, madrasa } = usePanel();
  const own = slots.filter((x) => x.examId === exam.id && x.className === s.className).sort(byTime);
  const home = homeRoom(sections, s.className, s.section);
  return (
    <article className="admit-card min-w-0 break-inside-avoid rounded-md border border-slate-400 bg-white p-4 sm:p-5 print:p-3 print:text-xs print:[&_table]:text-xs">
      <Head title="প্রবেশপত্র" exam={exam.name} />
      <div className="mt-3 flex items-start gap-4 print:mt-2">
        <Facts facts={[["নাম", s.name], ["আইডি", digits(s.id)], ["শ্রেণি", `${classLabel(s.className)} (${s.section})`], ["রোল", num(s.roll)], ["বাবা", s.info?.fatherName], ["মা", s.info?.motherName]]} />
        <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-16 shrink-0" />
      </div>
      {own.length === 0 ? <p className="mt-3 text-muted">রুটিন এখনো তৈরি হয়নি।</p> : (
        <table className="mt-3 w-full border-collapse text-left text-sm print:mt-2 print:[&_td]:py-0.5 print:[&_th]:py-0.5">
          <thead><tr className="bg-brand-tint"><th className={cell}>তারিখ</th><th className={cell}>বিষয়</th><th className={cell}>সময়</th><th className={cell}>রুম</th></tr></thead>
          <tbody>{own.map((x) => { const room = x.room ?? home; return <tr key={x.subject}><td className={cell}>{formatDate(x.date)}, {WEEKDAYS[weekdayOf(x.date)]}</td><td className={`${cell} font-semibold`}>{x.subject}</td><td className={cell}>{slotTime(x)}</td><td className={cell}>{room ? roomLabel(room) : "-"}</td></tr>; })}</tbody>
        </table>
      )}
      <p className="mt-3 text-sm print:mt-1.5 print:text-xs">পরীক্ষার দিন এই কার্ড সঙ্গে আনতে হবে এবং ১৫ মিনিট আগে নিজের আসনে বসতে হবে।</p>
      <Signs names={["শ্রেণি শিক্ষক", school.terms.head]} />
    </article>
  );
}

export function Marksheet({ s, exam }: { s: Student; exam: Exam }) {
  const { school } = usePanel();
  const done = exam.gpa !== null;
  const summary: [string, string][] = [
    ["মোট নম্বর", `${num(exam.total)} / ${num(exam.rows.length * exam.full)}`],
    ["জিপিএ", gpaText(exam)],
    ["গ্রেড", done ? gradeOfPoint(exam.gpa!) : "-"],
    ["ফল", !done ? "অসম্পূর্ণ" : exam.gpa ? "উত্তীর্ণ" : "অকৃতকার্য"],
    ["মেধাক্রম", exam.position ? num(exam.position) : "-"],
  ];
  return (
    <article className="marksheet mx-auto w-full max-w-3xl break-inside-avoid rounded-md border border-slate-400 bg-white p-4 sm:p-7">
      <Head title="মার্কশিট" exam={exam.name} />
      <div className="mt-4 flex"><Facts facts={[["নাম", s.name], ["আইডি", digits(s.id)], ["শ্রেণি", `${classLabel(s.className)} (${s.section})`], ["রোল", num(s.roll)], ["বাবা", s.info?.fatherName], ["মা", s.info?.motherName]]} /></div>
      <table className="mt-4 w-full border-collapse text-left max-sm:text-sm">
        <thead><tr className="bg-brand-tint"><th className={cell}>বিষয়</th><th className={`${cell} text-right`}>পূর্ণমান</th><th className={`${cell} text-right`}>নম্বর</th><th className={`${cell} text-right`}>সর্বোচ্চ</th><th className={`${cell} text-right`}>গ্রেড</th><th className={`${cell} text-right`}>পয়েন্ট</th></tr></thead>
        <tbody>
          {exam.rows.map((r) => {
            const grade = r.mark === null ? null : r.absent ? { letter: "F", point: 0 } : gradeOf(r.mark, exam);
            return (
              <tr key={r.subject}>
                <td className={`${cell} font-semibold`}>{r.subject}</td><td className={`${cell} text-right`}>{num(exam.full)}</td>
                {grade ? <><td className={`${cell} text-right font-semibold`}>{r.absent ? "অনুপস্থিত" : num(r.mark!)}</td><td className={`${cell} text-right`}>{num(r.high ?? 0)}</td><td className={`${cell} text-right font-semibold ${grade.point ? "" : "text-red-800"}`}>{grade.letter}</td><td className={`${cell} text-right`}>{digits(grade.point.toFixed(2))}</td></> : <td colSpan={4} className={`${cell} text-right text-muted`}>প্রকাশের অপেক্ষায়</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-5 print:grid-cols-5">{summary.map(([k, v]) => <div key={k} className="bg-white p-2.5 text-center"><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-lg font-bold">{v}</dd></div>)}</dl>
      <p className="mt-3 text-sm text-muted">প্রতি বিষয়ে পাস নম্বর {num(exam.pass)}। মেধাক্রম নিজের শাখার মধ্যে।</p>
      <Signs names={["অভিভাবক", "শ্রেণি শিক্ষক", school.terms.head]} />
    </article>
  );
}
