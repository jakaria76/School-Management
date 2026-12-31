"use client";

import { CircleCheck, Clock } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { DecisionBadge } from "@/components/panel/parts";
import { ExamTable, gpaText, HifzToday, LevelBar, ParaGrid, STATUS_ICON, StatusMark } from "@/components/panel/student-parts";
import { formatDate, formatMonth, num, taka } from "@/lib/admin/data";
import { leaveSpan, OTHER_LEAVE } from "@/lib/panel/leave";
import { ATTENDANCE, HIFZ_PAGES, hifzPosition, QUALITY, tally, TODAY, unpaidFor, WEEKDAY_SHORT, YEAR, type Attendance, type Student, type StudentLeave } from "@/lib/panel/data";
import { attendanceRate, isSchoolDay, type Day } from "@/lib/panel/attendance";
import type { Exam } from "@/lib/panel/exams";
import { type StudentRecord } from "@/lib/panel/student";

// One student's records, shown both to the student and on the head's page about them.

const describe = (d: Day) => d.status === "waiting" ? "হাজিরা নেওয়া হয়নি" : d.status === "holiday" ? `ছুটি, ${d.holiday}` : d.status === "off" ? "সাপ্তাহিক ছুটি" : ATTENDANCE[d.status].label;
const monthsOf = (s: { joined: string }) => YEAR.filter((m) => m >= s.joined);

/** joined: the first month on record, YYYY-MM. */
type MonthProps = { record: { s: { joined: string }; daysIn: (month: string) => Day[] }; month: string; onMonth: (month: string) => void };

export function MonthPicker({ record, month, onMonth }: MonthProps) {
  return (
    <select value={month} onChange={(e) => onMonth(e.target.value)} aria-label="মাস" className="field mt-0 w-auto">
      {monthsOf(record.s).reverse().map((x) => <option key={x} value={x}>{formatMonth(x)}</option>)}
    </select>
  );
}

export function AttendanceRecord({ record, month, onMonth }: MonthProps) {
  const { s, daysIn } = record;
  const days = daysIn(month);
  const counts = tally(days.filter(isSchoolDay).map((d) => ({ today: d.status })));
  const waiting = days.some((d) => d.status === "waiting" && d.date === TODAY);
  const [y, m] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  return (
    <>
      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {counts.map((c) => (
          <div key={c.key} className="flex flex-col-reverse rounded-md border border-line bg-white p-4"><dt><StatusMark status={c.key} /></dt><dd className="font-display text-2xl font-bold">{num(c.count)} দিন</dd></div>
        ))}
      </dl>
      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card title={formatMonth(month)}>
          {waiting && <p className="mb-4 rounded-md bg-brand-tint p-3">আজকের হাজিরা এখনো নেওয়া হয়নি।</p>}
          <ol className="grid grid-cols-7 gap-1 sm:gap-2">
            {WEEKDAY_SHORT.map((d) => <li key={d} aria-hidden className="pb-1 text-center text-sm font-semibold text-muted">{d}</li>)}
            {Array.from({ length: blanks }, (_, i) => <li key={`b${i}`} aria-hidden />)}
            {days.map((d, i) => {
              const status = isSchoolDay(d) ? (d.status as Attendance) : null;
              const Icon = status && STATUS_ICON[status];
              return (
                <li key={d.date} title={describe(d)} className={`flex min-h-14 flex-col items-center justify-center rounded-md border sm:min-h-16 ${d.date === TODAY ? "border-2 border-brand" : "border-line"} ${status ? "" : "border-transparent bg-brand-tint text-muted"}`} style={status ? { background: `color-mix(in oklab, ${ATTENDANCE[status].color} 18%, white)` } : undefined}>
                  <span className="leading-tight font-semibold">{num(i + 1)}</span>
                  {Icon ? <Icon size={15} strokeWidth={2.5} aria-hidden /> : <span aria-hidden className="text-xs">{d.status === "waiting" ? "বাকি" : "ছুটি"}</span>}
                  <span className="sr-only">{formatDate(d.date)}: {describe(d)}</span>
                </li>
              );
            })}
          </ol>
        </Card>
        <Card title="মাস অনুযায়ী উপস্থিতি">
          <ul className="space-y-1">
            {monthsOf(s).map((x) => {
              const r = attendanceRate(daysIn(x)) ?? 0;
              return (
                <li key={x}>
                  <button type="button" onClick={() => onMonth(x)} aria-pressed={x === month} className={`grid min-h-10 w-full grid-cols-[5.5rem_1fr_3rem] items-center gap-3 rounded-md px-2 text-left hover:bg-brand-tint ${x === month ? "bg-brand-tint font-semibold" : ""}`}>
                    <span>{formatMonth(x).split(" ")[0]}</span>
                    <span aria-hidden className="h-3 rounded bg-line"><span className="block h-full rounded" style={{ width: `${r}%`, background: ATTENDANCE.present.color }} /></span>
                    <span className="text-right tabular-nums">{num(r)}%</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}

export function FeeMonths({ s }: { s: Student }) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-white">
      <table className="data-table">
        <thead><tr><th>মাস</th><th className="num">ফি</th><th>অবস্থা</th></tr></thead>
        <tbody>
          {monthsOf(s).reverse().map((m) => {
            const unpaid = unpaidFor(s, m);
            const Icon = unpaid ? Clock : CircleCheck;
            return (
              <tr key={m}>
                <td className="font-semibold">{formatMonth(m)}</td>
                <td data-label="ফি" className="num">{taka(s.fee)}</td>
                <td data-label="অবস্থা"><span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium ${unpaid ? "border-amber-400 bg-amber-50 text-amber-900" : "border-green-300 bg-green-50 text-green-900"}`}><Icon size={14} aria-hidden /> {unpaid ? "বাকি" : "পরিশোধ"}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function LeaveItems({ leaves }: { leaves: Omit<StudentLeave, "studentId">[] }) {
  return leaves.length === 0 ? <Empty>কোনো আবেদন নেই।</Empty> : (
    <ul className="-my-4 divide-y divide-line">
      {leaves.map((l) => (
        <li key={l.id} className="flex items-start justify-between gap-4 py-4">
          <span className="min-w-0"><span className="block font-semibold break-words">{l.reason}</span><span className="text-sm text-muted">{l.kind && l.kind !== OTHER_LEAVE && `${l.kind}, `}{leaveSpan(l)}, {num(l.days)} দিন</span></span>
          <DecisionBadge status={l.status} />
        </li>
      ))}
    </ul>
  );
}

/** The exam asked for by name, or else the latest one with anything published. */
export const chooseExam = (exams: Exam[], name: string): Exam | undefined => exams.find((e) => e.name === name) ?? exams.find((e) => e.published > 0) ?? exams[0];

export function ExamRecord({ exams, exam, onPick }: { exams: Exam[]; exam: Exam; onPick: (name: string) => void }) {
  const summary = [
    ["জিপিএ", gpaText(exam)],
    ["মোট নম্বর", exam.gpa === null ? "-" : `${num(exam.total)} / ${num(exam.rows.length * exam.full)}`],
    ["প্রকাশিত বিষয়", `${num(exam.rows.length)}টির মধ্যে ${num(exam.published)}টি`],
    ["ফল", exam.gpa === null ? "সব বিষয় প্রকাশের পর" : exam.gpa > 0 ? `উত্তীর্ণ${exam.position ? `, শাখায় ${num(exam.position)} নম্বর` : ""}` : "অকৃতকার্য"],
  ];
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2 print:hidden">
        {exams.map((e) => <button key={e.name} type="button" aria-pressed={e === exam} onClick={() => onPick(e.name)} className={`btn-sm ${e === exam ? "btn-brand" : "btn-line"}`}>{e.name}</button>)}
      </div>
      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
        {summary.map(([k, v]) => <div key={k} className="rounded-md border border-line bg-white p-4"><dt className="text-muted">{k}</dt><dd className="font-display text-xl font-bold sm:text-2xl">{v}</dd></div>)}
      </dl>
      <div className="overflow-hidden rounded-md border border-line bg-white"><ExamTable exam={exam} /></div>
    </>
  );
}

export function EvaluationCard({ items }: { items: StudentRecord["evaluation"] }) {
  return (
    <Card title="শিশু কেমন করছে" className="max-w-4xl">
      {items.length === 0 && <Empty>এখনো মূল্যায়ন লেখা হয়নি।</Empty>}
      <ul className="-my-4 divide-y divide-line">
        {items.map((e) => <li key={e.area} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4"><span><span className="block text-lg font-semibold">{e.area}</span><span className="text-muted">{e.text}</span></span><LevelBar level={e.level} /></li>)}
      </ul>
    </Card>
  );
}

export function HifzRecord({ record }: { record: StudentRecord }) {
  const { s, hifzDays, hifzEntries } = record;
  if (s.hifz === null) return <Card><Empty>এই শিক্ষার্থী হিফজ বিভাগে নেই।</Empty></Card>;
  const days = hifzDays();
  const pages = days.reduce((sum, d) => sum + (d.entry?.sabak ?? 0), 0);
  const today = hifzEntries[s.id];
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.5fr]">
      <div className="grid gap-5 md:max-xl:grid-cols-2">
        <Card title="৩০ পারার হিসাব">
          <p className="font-display text-3xl font-bold text-brand">{hifzPosition(s.hifz)}</p>
          <p className="mb-5 text-muted">{s.hifz >= HIFZ_PAGES ? "আলহামদুলিল্লাহ, হিফজ সম্পন্ন" : `বাকি ${hifzPosition(HIFZ_PAGES - s.hifz)}`}</p>
          <ParaGrid pages={s.hifz} />
          <p className="mt-3 text-sm text-muted">প্রতিটি ঘর এক পারা, ২০ পৃষ্ঠা ধরে।</p>
        </Card>
        <Card title="আজকের পড়া">{today ? <HifzToday entry={today} /> : <Empty>আজকের সবক এখনো লেখা হয়নি।</Empty>}</Card>
      </div>
      <Card title="সাম্প্রতিক দিন" action={<span className="text-sm text-muted">নতুন সবক মোট {num(pages)} পৃষ্ঠা</span>}>
        <div className="-m-5">
          <table className="data-table">
            <thead><tr><th>তারিখ</th><th>সবক</th><th>সবকী</th><th>আমুখতা</th><th>সেদিন পর্যন্ত</th></tr></thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date}>
                  <td className="font-semibold whitespace-nowrap">{formatDate(d.date)}</td>
                  {d.entry ? (
                    <>
                      <td data-label="সবক">{d.entry.sabak ? `${num(d.entry.sabak)} পৃষ্ঠা` : "নতুন নেই"}</td>
                      <td data-label="সবকী" className={d.entry.sabki === "weak" ? "font-semibold text-red-800" : ""}>{QUALITY[d.entry.sabki]}</td>
                      <td data-label="আমুখতা" className={d.entry.amukhta === "weak" ? "font-semibold text-red-800" : ""}>{QUALITY[d.entry.amukhta]}</td>
                      <td data-label="সেদিন পর্যন্ত" className="whitespace-nowrap">{hifzPosition(d.reached)}</td>
                    </>
                  ) : <td colSpan={4} className="text-muted">{d.date === TODAY && !d.away ? "এখনো লেখা হয়নি" : "সেদিন আসেনি"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
