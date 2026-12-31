"use client";

import { BookOpen, Clock, DoorOpen, Pencil, Plus, UserRound } from "lucide-react";
import { digits } from "@/lib/admin/data";
import { TODAY, WEEKDAYS, WEEKDAY_SHORT, weekdayOf } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { groupLabel, type Lesson } from "@/lib/panel/timetable";

const COLORS = ["#d9541e", "#0b7fc7", "#0e8f4f", "#c22f3d", "#7a4fd0", "#a86a10", "#0f8b8d", "#c2418c"];

type Props = {
  lessons: Lesson[]; // of one teacher or one section
  by: "teacher" | "class";
  onEdit?: (l: Lesson) => void;
  onAdd?: (day: number, period: number) => void;
};

/** A week, one column a day, with the same period level across the days. */
export function TimetableGrid({ lessons, by, onEdit, onAdd }: Props) {
  const { week, periods, classes, teachers } = usePanel();
  const today = weekdayOf(TODAY);
  const subjects = [...new Set(lessons.map((l) => l.subject))].sort();
  const off = WEEKDAY_SHORT.filter((_, i) => !week.includes(i));
  const long = week.length === 6;
  const row = "flex items-center gap-2";
  return (
    <div className={`grid gap-x-3 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3 ${long ? "2xl:grid-cols-[repeat(6,minmax(0,1fr))_5rem]" : "xl:grid-cols-[repeat(5,minmax(0,1fr))_5rem]"}`}>
      {week.map((day) => (
        <section key={day} aria-label={WEEKDAYS[day]} className="grid min-w-0 grid-rows-subgrid rounded-none! shadow-none! max-sm:not-first:mt-4" style={{ gridRow: `span ${periods.length + 1}` }}>
          <h3 className={`self-end pt-2 text-lg font-semibold ${day === today ? "text-brand" : ""}`}>{WEEKDAYS[day]}{day === today && <span className="font-sans text-sm font-normal"> (আজ)</span>}</h3>
          {periods.map((time, period) => {
            const l = lessons.find((x) => x.day === day && x.period === period);
            if (!l) return onAdd ? (
              <button key={time} type="button" onClick={() => onAdd(day, period)} aria-label={`${WEEKDAYS[day]} ${time}: ক্লাস যোগ করুন`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-md border border-dashed border-slate-400 px-2 text-sm text-muted transition-colors hover:border-brand hover:bg-brand-tint hover:text-brand sm:flex-col sm:gap-0.5"><Plus size={18} aria-hidden /> <span className="tabular-nums">{time}</span></button>
            ) : (
              <p key={time} className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-tint px-2 text-sm text-muted sm:flex-col sm:gap-0"><span>ফাঁকা</span><span className="tabular-nums">{time}</span></p>
            );
            const color = COLORS[(by === "teacher" ? classes.indexOf(l.className) : subjects.indexOf(l.subject)) % COLORS.length];
            const title = by === "teacher" ? groupLabel(l) : l.subject;
            const body = (
              <>
                <span className="flex min-h-11 items-center justify-center gap-1.5 px-2 py-1.5 text-center leading-snug font-semibold" style={{ background: `color-mix(in oklab, ${color} 14%, white)`, color: `color-mix(in oklab, ${color} 72%, black)` }}>{title}{onEdit && <Pencil size={14} aria-hidden className="shrink-0" />}</span>
                <span className="grid flex-1 content-center gap-1.5 px-3 py-2.5 text-left text-sm leading-snug">
                  {by === "teacher" ? <span className={row}><BookOpen size={16} aria-hidden className="shrink-0 text-muted" /> {l.subject}</span> : <span className={row}><UserRound size={16} aria-hidden className="shrink-0 text-muted" /> {teachers.find((t) => t.id === l.teacherId)?.name}</span>}
                  <span className={row}><DoorOpen size={16} aria-hidden className="shrink-0 text-muted" /> {l.room ? <>রুম {digits(l.room)}</> : "রুম লেখা নেই"}</span>
                  <span className={`${row} whitespace-nowrap tabular-nums`}><Clock size={16} aria-hidden className="shrink-0 text-muted" /> {time}</span>
                </span>
              </>
            );
            const look = "flex min-w-0 flex-col overflow-hidden rounded-md border border-line bg-white";
            return onEdit
              ? <button key={time} type="button" onClick={() => onEdit(l)} aria-label={`${WEEKDAYS[day]} ${time}, ${title}: বদলান`} className={`${look} transition-colors hover:border-brand`}>{body}</button>
              : <div key={time} className={look}>{body}</div>;
          })}
        </section>
      ))}
      <div className={`hidden ${long ? "2xl:block" : "xl:block"}`} style={{ gridRow: `span ${periods.length + 1}` }}>
        <h3 className="pt-2 text-lg font-semibold">{off.join(", ")}</h3>
        <p className="mt-2.5 rounded-md bg-red-50 py-2.5 text-center font-semibold text-red-900">ছুটি</p>
      </div>
    </div>
  );
}

/** The same week as a table for paper. */
export function TimetablePaper({ lessons, by }: Pick<Props, "lessons" | "by">) {
  const { week, periods, teachers } = usePanel();
  return (
    <table className="w-full table-fixed border-collapse text-center text-xs leading-snug [&_td]:border [&_td]:border-slate-400 [&_td]:p-1.5 [&_th]:border [&_th]:border-slate-400 [&_th]:p-1.5">
      <thead><tr><th className="w-14">সময়</th>{week.map((d) => <th key={d}>{WEEKDAYS[d]}</th>)}</tr></thead>
      <tbody>
        {periods.map((time, period) => (
          <tr key={time}>
            <th className="font-medium tabular-nums">{time}</th>
            {week.map((day) => {
              const l = lessons.find((x) => x.day === day && x.period === period);
              return <td key={day}>{l ? <><span className="block font-semibold">{by === "teacher" ? groupLabel(l) : l.subject}</span><span className="block">{by === "teacher" ? l.subject : teachers.find((t) => t.id === l.teacherId)?.name}</span>{l.room && <span className="block">রুম {digits(l.room)}</span>}</> : "-"}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
