"use client";

import { ChevronLeft, ChevronRight, CircleDashed, FileSpreadsheet, Printer } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { Legend } from "@/components/panel/charts";
import { Round } from "@/components/panel/parts";
import { STATUS_ICON } from "@/components/panel/student-parts";
import { formatDate, formatMonth, num } from "@/lib/admin/data";
import { addDays, attendanceRate, closedDay, datesOf, isSchoolDay, type Day, type OpenDays } from "@/lib/panel/attendance";
import { ATTENDANCE, tally, TODAY, WEEKDAY_SHORT, WEEKDAYS, weekdayOf, YEAR, type Attendance } from "@/lib/panel/data";

// Shared by the head's attendance pages for students and for teachers.

export type View = "day" | "month";
const FIRST = `${YEAR[0]}-01`;
const LETTER: Record<Attendance, string> = { present: "উ", late: "দে", leave: "ছু", absent: "অ" };

type FrameProps = {
  title: string;
  text: string;
  view: View;
  onView: (v: View) => void;
  date: string;
  onDate: (d: string) => void;
  month: string;
  onMonth: (m: string) => void;
  filter?: React.ReactNode;
  onExport?: () => void; // missing = nothing to take out
  onPrint: () => void;
  children: React.ReactNode;
};

/** Heading and the bar that chooses what is shown. */
export function AttendanceFrame({ title, text, view, onView, date, onDate, month, onMonth, filter, onExport, onPrint, children }: FrameProps) {
  const arrow = "grid size-11 shrink-0 place-items-center rounded-md border border-slate-400 hover:border-brand hover:text-brand disabled:opacity-40";
  return (
    <div className="print:hidden">
      <PageHead title={title} text={text} />
      <section className="mb-5 flex flex-wrap items-center gap-3 rounded-md border border-line bg-white p-4 sm:px-5">
        <div role="group" aria-label="কীভাবে দেখবেন" className="flex rounded-md border border-slate-400 p-0.5 max-sm:w-full">
          {([["day", "দিনের হাজিরা"], ["month", "মাসের খাতা"]] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={view === key} onClick={() => onView(key)} className={`min-h-10 rounded-[calc(var(--radius-md)-3px)] px-3.5 font-medium transition-colors max-sm:flex-1 ${view === key ? "bg-brand text-white" : "hover:bg-brand-tint"}`}>{label}</button>)}
        </div>
        {view === "day" ? (
          <div className="flex gap-1.5 max-sm:w-full">
            <button type="button" disabled={date <= FIRST} onClick={() => onDate(addDays(date, -1))} aria-label="আগের দিন" className={arrow}><ChevronLeft size={19} /></button>
            <input type="date" value={date} min={FIRST} max={TODAY} onChange={(e) => e.target.value >= FIRST && e.target.value <= TODAY && onDate(e.target.value)} aria-label="তারিখ" className="field mt-0 min-h-11 w-auto min-w-0 flex-1" />
            <button type="button" disabled={date >= TODAY} onClick={() => onDate(addDays(date, 1))} aria-label="পরের দিন" className={arrow}><ChevronRight size={19} /></button>
          </div>
        ) : (
          <select value={month} onChange={(e) => onMonth(e.target.value)} aria-label="মাস" className="field mt-0 min-h-11 w-auto max-sm:w-full">{[...YEAR].reverse().map((m) => <option key={m} value={m}>{formatMonth(m)}</option>)}</select>
        )}
        {filter}
        <span className="flex flex-wrap gap-3 lg:ml-auto">
          <button type="button" disabled={!onExport} onClick={onExport} className="btn-sm btn-line disabled:opacity-40"><FileSpreadsheet size={17} aria-hidden /> এক্সেল</button>
          <button type="button" disabled={!onExport} onClick={onPrint} className="btn-sm btn-line disabled:opacity-40"><Printer size={17} aria-hidden /> প্রিন্ট</button>
        </span>
      </section>
      {children}
    </div>
  );
}

export const dayTitle = (date: string) => `${WEEKDAYS[weekdayOf(date)]}, ${formatDate(date)}`;

export const ClosedCard = ({ day }: { day: Day }) => <Card><Empty>{dayTitle(day.date)} {day.status === "holiday" ? day.holiday : "সাপ্তাহিক ছুটি"}। হাজিরা নেই।</Empty></Card>;

export const countDays = (days: (Day | null)[]) => ({
  counts: tally(days.flatMap((d) => (d && isSchoolDay(d) ? [{ today: d.status }] : []))),
  waiting: days.filter((d) => d?.status === "waiting").length,
  total: days.filter((d) => d !== null).length,
});

/** How many came, were late, on leave or away. */
export function DayStats({ days }: { days: (Day | null)[] }) {
  const { counts, waiting, total } = countDays(days);
  const taken = total - waiting;
  const cards = [
    ...counts.map((c) => ({ label: c.label, count: c.count, color: c.color, Icon: STATUS_ICON[c.key], note: taken ? `${num(Math.round((c.count / taken) * 100))}%` : "-" })),
    { label: "নেওয়া হয়নি", count: waiting, color: "#64748b", Icon: CircleDashed, note: `মোট ${num(total)} জন` },
  ];
  return (
    <dl className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ label, count, color, Icon, note }) => (
        <div key={label} className="stat flex items-center gap-3 rounded-md border border-line bg-white p-4 max-md:last:col-span-2" style={{ background: `linear-gradient(100deg, white 45%, color-mix(in oklab, ${color} 16%, white))` }}>
          <Round color={color}><Icon size={20} strokeWidth={2.5} aria-hidden /></Round>
          <div className="leading-snug"><dt className="text-muted">{label}</dt><dd><span className="font-display text-2xl font-bold">{num(count)}</span> <span className="text-sm text-muted">{note}</span></dd></div>
        </div>
      ))}
    </dl>
  );
}

export type RegisterRow = { id: string; name: string; note: string; days: (Day | null)[] };

const summary = (row: RegisterRow) => {
  const days = row.days.filter((d) => d !== null);
  const came = days.filter((d) => d.status === "present" || d.status === "late").length;
  const rate = attendanceRate(days);
  return { came, leave: days.filter((d) => d.status === "leave").length, away: days.filter((d) => d.status === "absent").length, rate: rate === null ? "-" : `${num(rate)}%` };
};
const describe = (d: Day | null) => (!d ? "" : isSchoolDay(d) ? ATTENDANCE[d.status].label : d.status === "waiting" ? "নেওয়া হয়নি" : (d.holiday ?? "ছুটির দিন"));

/** A month like the paper register: people down, days across. paper: for printing, with letters. */
export function Register({ rows, month, calendar, paper = false }: { rows: RegisterRow[]; month: string; calendar: OpenDays; paper?: boolean }) {
  const dates = datesOf(month);
  if (rows.length === 0) return <Card><Empty>এই মাসে কেউ ছিল না।</Empty></Card>;
  if (paper)
    return (
      <>
        <table className="w-full table-fixed border-collapse text-center text-[8pt] leading-tight [&_td]:border [&_td]:border-slate-400 [&_td]:py-1 [&_th]:border [&_th]:border-slate-400 [&_th]:py-1 [&_tr]:break-inside-avoid">
          <thead><tr><th className="w-36 px-1 text-left">নাম</th>{dates.map((d, i) => <th key={d}>{num(i + 1)}</th>)}<th className="w-9">এসেছে</th><th className="w-9">আসেনি</th><th className="w-9">হার</th></tr></thead>
          <tbody>{rows.map((r) => { const t = summary(r); return <tr key={r.id}><td className="px-1 text-left"><strong className="font-semibold">{r.name}</strong><span className="block">{r.note}</span></td>{r.days.map((d, i) => <td key={dates[i]} className={closedDay(calendar, dates[i]) ? "bg-slate-200" : ""}>{d && isSchoolDay(d) ? LETTER[d.status] : ""}</td>)}<td>{num(t.came)}</td><td>{num(t.away)}</td><td>{t.rate}</td></tr>; })}</tbody>
        </table>
        <p className="mt-2 text-[8pt]">{(Object.keys(LETTER) as Attendance[]).map((k) => `${LETTER[k]} = ${ATTENDANCE[k].label}`).join(", ")}। ছাই রঙের ঘর ছুটির দিন।</p>
      </>
    );
  return (
    <section className="rounded-md border border-line bg-white">
      <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={`${formatMonth(month)} মাসের হাজিরা খাতা`}>
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="[&_th]:border-b [&_th]:border-line [&_th]:bg-brand-tint">
              <th className="sticky left-0 z-10 min-w-36 px-3 py-2.5 text-left sm:min-w-48 sm:px-5">নাম</th>
              {dates.map((d, i) => <th key={d} className={`min-w-8 py-2 text-center leading-tight font-semibold ${d === TODAY ? "text-brand underline underline-offset-4" : closedDay(calendar, d) ? "text-red-700" : ""}`}>{num(i + 1)}<span className="block text-[0.65rem] font-normal">{WEEKDAY_SHORT[weekdayOf(d)]}</span></th>)}
              {["এসেছে", "ছুটি", "আসেনি", "হার"].map((x) => <th key={x} className="px-2.5 text-right whitespace-nowrap last:pr-5">{x}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const t = summary(r);
              return (
                <tr key={r.id} className="[&_td]:border-b [&_td]:border-line [&_th]:border-b [&_th]:border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-white px-3 py-2 text-left leading-snug sm:px-5"><span className="block font-semibold">{r.name}</span><span className="font-normal text-muted">{r.note}</span></th>
                  {r.days.map((d, i) => {
                    const status = d && isSchoolDay(d) ? d.status : null;
                    const Icon = status && STATUS_ICON[status];
                    return (
                      <td key={dates[i]} title={d ? `${formatDate(dates[i])}: ${describe(d)}` : undefined} className={`p-0.5 text-center ${closedDay(calendar, dates[i]) ? "bg-brand-tint" : ""}`}>
                        {Icon ? <span className="mx-auto grid size-6 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${ATTENDANCE[status].color} ${status === "present" ? 14 : 36}%, white)` }}><Icon size={13} strokeWidth={3} aria-hidden /></span> : d?.status === "waiting" && <CircleDashed size={15} aria-hidden className="mx-auto text-slate-400" />}
                        <span className="sr-only">{describe(d)}</span>
                      </td>
                    );
                  })}
                  <td className="px-2.5 text-right tabular-nums">{num(t.came)}</td><td className="px-2.5 text-right tabular-nums">{num(t.leave)}</td><td className="px-2.5 text-right tabular-nums">{num(t.away)}</td><td className="pr-5 pl-2.5 text-right font-semibold tabular-nums">{t.rate}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-4"><Legend items={tally([]).map((t) => ({ name: t.label, color: t.color }))} /></div>
    </section>
  );
}

export const registerSheet = (rows: RegisterRow[], month: string) => [
  ["নাম", "পরিচয়", ...datesOf(month).map((d) => String(Number(d.slice(8)))), "এসেছে", "ছুটি", "আসেনি", "হার"],
  ...rows.map((r) => { const t = summary(r); return [r.name, r.note, ...r.days.map((d) => describe(d)), num(t.came), num(t.leave), num(t.away), t.rate]; }),
];
