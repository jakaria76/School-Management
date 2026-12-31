import { CalendarMinus, Check, Clock, Minus, X } from "lucide-react";
import { digits, num } from "@/lib/admin/data";
import { ATTENDANCE, QUALITY, type Attendance, type HifzEntry } from "@/lib/panel/data";
import { gradeOf, type Exam } from "@/lib/panel/exams";
import { LEVELS } from "@/lib/panel/student";

export const STATUS_ICON: Record<Attendance, typeof Check> = { present: Check, late: Clock, leave: CalendarMinus, absent: X };

export function StatusMark({ status }: { status: Attendance }) {
  const Icon = STATUS_ICON[status];
  return <span className="inline-flex items-center gap-2"><span aria-hidden className="grid size-6 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${ATTENDANCE[status].color} 28%, white)` }}><Icon size={14} strokeWidth={3} /></span>{ATTENDANCE[status].label}</span>;
}

export const gpaText = (exam: Exam) => (exam.gpa === null ? "-" : digits(exam.gpa.toFixed(2)));

export function ExamTable({ exam }: { exam: Exam }) {
  return (
    <table className="marks-table">
      <thead><tr><th>বিষয়</th><th className="num">নম্বর</th><th className="num">গ্রেড</th><th className="num max-sm:hidden print:table-cell">পয়েন্ট</th><th className="num">শ্রেণির গড়</th></tr></thead>
      <tbody>
        {exam.rows.map((r) => {
          const grade = r.mark === null ? null : r.absent ? { letter: "F", point: 0 } : gradeOf(r.mark, exam);
          return (
            <tr key={r.subject}>
              <td className="font-semibold">{r.subject}</td>
              {r.mark === null || !grade ? (
                <td colSpan={4} className="text-right text-muted"><span className="inline-flex items-center gap-1.5"><Clock size={15} aria-hidden /> প্রকাশের অপেক্ষায়</span></td>
              ) : (
                <>
                  <td className="num font-semibold">{r.absent ? "অনুপস্থিত" : num(r.mark)}</td>
                  <td className={`num font-semibold ${grade.point === 0 ? "text-red-800" : ""}`}>{grade.letter}</td>
                  <td className="num max-sm:hidden print:table-cell">{digits(grade.point.toFixed(2))}</td>
                  <td className="num text-muted">{num(r.average ?? 0)}</td>
                </>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function LevelBar({ level }: { level: number }) {
  return (
    <span className="block w-36 shrink-0">
      <span className="block text-sm font-semibold">{LEVELS[level]}</span>
      <span aria-hidden className="mt-1 flex gap-1">{LEVELS.map((l, i) => <span key={l} className={`h-2 flex-1 rounded-full ${i <= level ? "bg-brand" : "bg-line"}`} />)}</span>
    </span>
  );
}

/** Thirty boxes, one per para finished; the box being worked on fills up by page. */
export function ParaGrid({ pages }: { pages: number }) {
  return (
    <div aria-hidden className="grid grid-cols-10 gap-1.5">
      {Array.from({ length: 30 }, (_, i) => {
        const part = Math.min(1, Math.max(0, (pages - i * 20) / 20)) * 100;
        return <span key={i} className="grid aspect-square place-items-center rounded-sm border border-line" style={{ background: `linear-gradient(to top, var(--brand) ${part}%, white ${part}%)` }}>{part === 100 ? <Check size={14} className="text-white" strokeWidth={3} /> : part === 0 ? <Minus size={10} className="text-slate-300" /> : null}</span>;
      })}
    </div>
  );
}

export function HifzToday({ entry }: { entry: HifzEntry }) {
  const items = [["সবক", entry.sabak ? `${num(entry.sabak)} পৃষ্ঠা` : "নতুন নেই"], ["সবকী", QUALITY[entry.sabki]], ["আমুখতা", QUALITY[entry.amukhta]]];
  return <dl className="grid grid-cols-3 gap-2 text-center">{items.map(([k, v]) => <div key={k} className="rounded-md bg-brand-tint px-2 py-3"><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>;
}
