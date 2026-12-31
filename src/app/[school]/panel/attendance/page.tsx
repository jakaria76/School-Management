"use client";

import { useRef, useState } from "react";
import { ArrowLeft, CircleCheck, Clock } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { AttendanceFrame, ClosedCard, countDays, DayStats, dayTitle, Register, registerSheet, type RegisterRow, type View } from "@/components/panel/attendance-parts";
import { Legend } from "@/components/panel/charts";
import { download, printTable, usePrinting } from "@/components/panel/list-parts";
import { MarkSheet } from "@/components/panel/mark-sheet";
import { PrintHead } from "@/components/panel/record-parts";
import { StudentAvatar } from "@/components/student-avatar";
import { digits, formatMonth, num } from "@/lib/admin/data";
import { closedDay, datesOf, isSchoolDay, onLeave, studentDay } from "@/lib/panel/attendance";
import { ATTENDANCE, tally, THIS_MONTH, TODAY } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

export default function StudentAttendance() {
  const panel = usePanel();
  const { students, classes, madrasa, studentLeaves, saveAttendance, saveRollCall, school, campus } = panel;
  const [view, setView] = useState<View>("day");
  const [date, setDate] = useState(TODAY);
  const [month, setMonth] = useState(THIS_MONTH);
  const [chosen, setChosen] = useState("");
  const [printing, print] = usePrinting();
  const dirty = useRef(false);
  // Moving away from a half-filled sheet would lose it.
  const move = (go: () => void) => {
    if (dirty.current && !ask("হাজিরা এখনো জমা দেননি। এই পাতা ছাড়লে বদল মুছে যাবে। ছাড়বেন?")) return;
    dirty.current = false;
    go();
  };

  const groups = [...new Map(students.map((s) => [`${s.className}-${s.section}`, { key: `${s.className}-${s.section}`, className: s.className, section: s.section, label: `${s.className} (${s.section})` }])).values()]
    .sort((a, b) => classes.indexOf(a.className) - classes.indexOf(b.className) || a.section.localeCompare(b.section))
    .map((g) => ({ ...g, students: students.filter((s) => s.className === g.className && s.section === g.section).sort((a, b) => a.roll - b.roll) }));
  // The register is one section at a time.
  const group = groups.find((g) => g.key === chosen) ?? (view === "month" ? groups[0] : undefined);
  const closed = closedDay(panel, date);
  const dayOf = (s: (typeof students)[number]) => studentDay(panel, s, date);
  const sheet = group?.students.flatMap((s) => { const day = dayOf(s); return day ? [{ s, day }] : []; }) ?? [];
  const taken = sheet.length > 0 && sheet.every(({ day }) => day.status !== "waiting");
  const overview = view === "day" && !group && !closed ? groups.map((g) => ({ g, ...countDays(g.students.map(dayOf)) })).filter((r) => r.total > 0).sort((a, b) => Number(b.waiting > 0) - Number(a.waiting > 0)) : []; // those still to be taken come first
  const register: RegisterRow[] = view === "month" && group ? group.students.map((s) => ({ id: s.id, name: s.name, note: `রোল ${num(s.roll)}`, days: datesOf(month).map((d) => studentDay(panel, s, d)) })).filter((r) => r.days.some(Boolean)) : [];

  const heads = tally([]).map((t) => t.label);
  const table = view === "month" ? registerSheet(register, month)
    : group ? [["রোল", "আইডি", "নাম", "হাজিরা"], ...sheet.map(({ s, day }) => [num(s.roll), digits(s.id), s.name, isSchoolDay(day) ? ATTENDANCE[day.status].label : "নেওয়া হয়নি"])]
      : [["শ্রেণি", ...heads, "নেওয়া হয়নি", "মোট"], ...overview.map((r) => [r.g.label, ...r.counts.map((c) => num(c.count)), num(r.waiting), num(r.total)])];
  const has = table.length > 1 && !(view === "day" && closed);
  const title = `${group ? `${group.label}, ` : ""}${view === "month" ? formatMonth(month) : dayTitle(date)}`;

  return (
    <div className="dash">
      <AttendanceFrame
        title="শিক্ষার্থীর হাজিরা"
        text={title}
        view={view} onView={(v) => v !== view && move(() => setView(v))}
        date={date} onDate={(d) => move(() => setDate(d))}
        month={month} onMonth={setMonth}
        onExport={has ? () => download(`attendance-${school.slug}-${campus.id}-${view === "month" ? month : date}.csv`, table) : undefined}
        onPrint={print}
        filter={groups.length > 0 && (
          <select value={group?.key ?? ""} onChange={(e) => { const key = e.target.value; move(() => setChosen(key)); }} aria-label="শ্রেণি ও শাখা" className="field mt-0 min-h-11 w-auto max-sm:w-full">
            {view === "day" && <option value="">সব শ্রেণি</option>}
            {groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
          </select>
        )}
      >
        {students.length === 0 ? <Card><Empty>এখনো কোনো শিক্ষার্থী যোগ করা হয়নি।</Empty></Card>
          : view === "month" ? <Register rows={register} month={month} calendar={panel} />
            : closed ? <ClosedCard day={closed} />
              : group ? (
                <>
                  <button type="button" onClick={() => move(() => setChosen(""))} className="mb-3 inline-flex min-h-10 items-center gap-1.5 font-medium text-brand hover:underline"><ArrowLeft size={17} aria-hidden /> সব শ্রেণি</button>
                  {sheet.length === 0 ? <Card><Empty>এদিন এই শাখায় কেউ ভর্তি ছিল না।</Empty></Card> : (
                    <MarkSheet
                      key={`${group.key}-${date}`}
                      taken={taken}
                      onDirty={(d) => { dirty.current = d; }}
                      onSave={(marks) => (date === TODAY ? saveAttendance(group.key, marks) : saveRollCall(date, marks))}
                      people={sheet.map(({ s, day }) => {
                        const leave = onLeave(studentLeaves.filter((l) => l.studentId === s.id), date);
                        return { id: s.id, name: s.name, note: `রোল ${num(s.roll)}${leave ? ", ছুটি অনুমোদিত আছে" : ""}`, sign: <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-11 shrink-0" />, status: isSchoolDay(day) ? day.status : leave ? "leave" : "present" };
                      })}
                    />
                  )}
                </>
              ) : (
                <>
                  <DayStats days={students.map(dayOf)} />
                  <section className="rounded-md border border-line bg-white">
                    <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line px-5 py-2"><h2 className="text-lg font-semibold">শ্রেণি অনুযায়ী</h2><Legend items={tally([]).map((t) => ({ name: t.label, color: t.color }))} /></div>
                    <div className="overflow-x-auto">
                      <table className="data-table [&_td]:px-2.5 [&_td]:align-middle [&_td:first-child]:pl-5 [&_th]:px-2.5 [&_th:first-child]:pl-5">
                        <thead><tr><th>শ্রেণি</th><th className="w-1/4 max-xl:hidden">চিত্র</th>{heads.map((h) => <th key={h} className="num">{h}</th>)}<th className="num">মোট</th><th>অবস্থা</th><th className="text-right">কাজ</th></tr></thead>
                        <tbody>
                          {overview.map(({ g, counts, waiting, total }) => (
                            <tr key={g.key} className="hover:bg-brand-tint/60">
                              <td className="font-semibold whitespace-nowrap">{g.label}</td>
                              <td className="max-xl:hidden!"><span aria-hidden className="flex h-4 gap-0.5">{counts.map((t) => t.count > 0 && <span key={t.key} className="rounded-sm" style={{ flexGrow: t.count, background: t.color }} />)}{waiting > 0 && <span className="rounded-sm bg-line" style={{ flexGrow: waiting }} />}</span></td>
                              {counts.map((t) => <td key={t.key} data-label={t.label} className="num">{num(t.count)}</td>)}
                              <td data-label="মোট" className="num font-semibold">{num(total)}</td>
                              <td data-label="অবস্থা"><span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap ${waiting ? "border-amber-400 bg-amber-50 text-amber-900" : "border-green-300 bg-green-50 text-green-900"}`}>{waiting ? <Clock size={14} aria-hidden /> : <CircleCheck size={14} aria-hidden />}{waiting === 0 ? "নেওয়া হয়েছে" : waiting === total ? "নেওয়া হয়নি" : `${num(waiting)} জন বাকি`}</span></td>
                              <td className="text-right"><button type="button" onClick={() => { setChosen(g.key); window.scrollTo({ top: 0 }); }} aria-label={`${g.label}: ${waiting ? "হাজিরা নিন" : "দেখুন ও বদলান"}`} className={`btn-sm min-h-10 whitespace-nowrap ${waiting ? "btn-brand" : "btn-line"}`}>{waiting ? "হাজিরা নিন" : "দেখুন"}</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
      </AttendanceFrame>
      {printing && (
        <div className={`hidden print:block ${view === "month" ? "wide-paper" : ""}`}>
          <PrintHead title={`শিক্ষার্থীর হাজিরা, ${title}`} />
          {view === "month" ? <Register paper rows={register} month={month} calendar={panel} /> : <table className={printTable}><thead><tr>{table[0].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{table.slice(1).map((r) => <tr key={r.join()}>{r.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table>}
        </div>
      )}
    </div>
  );
}
