"use client";

import { useRef, useState } from "react";
import { Card, Empty } from "@/components/admin/ui";
import { AttendanceFrame, ClosedCard, DayStats, dayTitle, Register, registerSheet, type RegisterRow, type View } from "@/components/panel/attendance-parts";
import { download, printTable, usePrinting } from "@/components/panel/list-parts";
import { MarkSheet } from "@/components/panel/mark-sheet";
import { PrintHead } from "@/components/panel/record-parts";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { formatMonth, num } from "@/lib/admin/data";
import { closedDay, datesOf, isSchoolDay, onLeave, teacherDay } from "@/lib/panel/attendance";
import { ATTENDANCE, THIS_MONTH, TODAY } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

export default function TeacherAttendance() {
  const panel = usePanel();
  const { teachers, leaves, madrasa, saveRollCall, school, campus } = panel;
  const [view, setView] = useState<View>("day");
  const [date, setDate] = useState(TODAY);
  const [month, setMonth] = useState(THIS_MONTH);
  const [printing, print] = usePrinting();
  const dirty = useRef(false);
  const move = (go: () => void) => {
    if (dirty.current && !ask("হাজিরা এখনো জমা দেননি। এই পাতা ছাড়লে বদল মুছে যাবে। ছাড়বেন?")) return;
    dirty.current = false;
    go();
  };

  const closed = closedDay(panel, date);
  const sheet = teachers.flatMap((t) => { const day = teacherDay(panel, t, date); return day ? [{ t, day }] : []; });
  const taken = sheet.every(({ day }) => day.status !== "waiting");
  const register: RegisterRow[] = view === "month" ? teachers.map((t) => ({ id: t.id, name: t.name, note: t.role, days: datesOf(month).map((d) => teacherDay(panel, t, d)) })).filter((r) => r.days.some(Boolean)) : [];
  const table = view === "month" ? registerSheet(register, month) : [["ক্রম", "নাম", "পদ", "বিষয়", "হাজিরা"], ...sheet.map(({ t, day }, i) => [num(i + 1), t.name, t.role, t.subject, isSchoolDay(day) ? ATTENDANCE[day.status].label : "নেওয়া হয়নি"])];
  const has = table.length > 1 && !(view === "day" && closed);
  const title = view === "month" ? formatMonth(month) : dayTitle(date);

  return (
    <div className="dash">
      <AttendanceFrame
        title="শিক্ষকের হাজিরা"
        text={title}
        view={view} onView={(v) => v !== view && move(() => setView(v))}
        date={date} onDate={(d) => move(() => setDate(d))}
        month={month} onMonth={setMonth}
        onExport={has ? () => download(`teacher-attendance-${school.slug}-${campus.id}-${view === "month" ? month : date}.csv`, table) : undefined}
        onPrint={print}
      >
        {view === "month" ? <Register rows={register} month={month} calendar={panel} /> : closed ? <ClosedCard day={closed} /> : sheet.length === 0 ? <Card><Empty>এদিন কোনো শিক্ষক ছিলেন না।</Empty></Card> : (
          <>
            <DayStats days={sheet.map((x) => x.day)} />
            <MarkSheet
              key={date}
              taken={taken}
              onDirty={(d) => { dirty.current = d; }}
              onSave={(marks) => saveRollCall(date, marks)}
              people={sheet.map(({ t, day }) => {
                const leave = onLeave(leaves.filter((l) => l.teacherId === t.id), date);
                return { id: t.id, name: t.name, note: [t.role, t.subject, leave && "ছুটি অনুমোদিত আছে"].filter(Boolean).join(", "), sign: <TeacherAvatar islamic={madrasa} gender={t.gender} photo={t.info?.photo} className="size-11 shrink-0" />, status: isSchoolDay(day) ? day.status : leave ? "leave" : "present" };
              })}
            />
          </>
        )}
      </AttendanceFrame>
      {printing && (
        <div className={`hidden print:block ${view === "month" ? "wide-paper" : ""}`}>
          <PrintHead title={`শিক্ষকের হাজিরা, ${title}`} />
          {view === "month" ? <Register paper rows={register} month={month} calendar={panel} /> : <table className={printTable}><thead><tr>{table[0].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{table.slice(1).map((r) => <tr key={r[0]}>{r.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table>}
        </div>
      )}
    </div>
  );
}
