import { spread, THIS_MONTH, TODAY, weekdayOf, type Attendance, type Student, type Teacher } from "./data";
import type { usePanel } from "./store";

// Fixed-date public holidays. Those that follow the moon are left out of the demo.
const HOLIDAYS: Record<string, string> = { "02-21": "শহীদ দিবস", "03-26": "স্বাধীনতা দিবস", "04-14": "পহেলা বৈশাখ", "05-01": "মে দিবস", "12-16": "বিজয় দিবস", "12-25": "বড়দিন" };

/** waiting = a school day whose attendance has not been taken. */
export type Day = { date: string; status: Attendance | "waiting" | "off" | "holiday"; holiday?: string };
type Panel = ReturnType<typeof usePanel>;

export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export function datesOf(month: string) {
  const [y, m] = month.split("-").map(Number);
  return Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

/** holidays: those the head has put in the calendar, by date. */
export type OpenDays = { week: number[]; holidays: Record<string, string> };

/** The day itself when nobody comes, or null on a school day. */
export function closedDay({ week, holidays }: OpenDays, date: string): Day | null {
  const holiday = holidays[date] ?? HOLIDAYS[date.slice(5)];
  if (!week.includes(weekdayOf(date))) return { date, status: "off" };
  return holiday ? { date, status: "holiday", holiday } : null;
}
export const onLeave = (leaves: { status: string; from: string; days: number }[], date: string) => leaves.some((l) => l.status === "approved" && date >= l.from && date < addDays(l.from, l.days));

/** One student on one day; null before they joined and after today. */
export function studentDay(panel: Pick<Panel, "week" | "holidays" | "studentLeaves" | "isTaken" | "rollCall">, s: Student, date: string): Day | null {
  if (date > TODAY || date.slice(0, 7) < s.joined || (s.since && date < s.since)) return null;
  const closed = closedDay(panel, date);
  if (closed) return closed;
  if (date === TODAY) return { date, status: (panel.isTaken(`${s.className}-${s.section}`) && s.today) || "waiting" };
  const marked = panel.rollCall[date]?.[s.id];
  if (marked) return { date, status: marked };
  if (onLeave(panel.studentLeaves.filter((l) => l.studentId === s.id), date)) return { date, status: "leave" };
  const r = spread((Number(s.id) - 260001) * 41 + Number(date.slice(5, 7)) * 97 + (Number(date.slice(8)) - 1) * 7);
  return { date, status: r < 0.91 ? "present" : r < 0.95 ? "late" : "absent" };
}

/** Records of a teacher begin with the day they joined; for those added here, with this month. */
const hasPast = (panel: Pick<Panel, "opened">, t: Teacher) => !panel.opened && !t.added;
export const teacherSince = (panel: Pick<Panel, "opened">, t: Teacher) => (hasPast(panel, t) ? (t.info?.joined ?? "") : t.info?.joined && t.info.joined > `${THIS_MONTH}-01` ? t.info.joined : `${THIS_MONTH}-01`);

export function teacherDay(panel: Pick<Panel, "week" | "holidays" | "leaves" | "rollCall" | "opened">, t: Teacher, date: string): Day | null {
  if (date > TODAY || date < teacherSince(panel, t)) return null;
  const closed = closedDay(panel, date);
  if (closed) return closed;
  if (date === TODAY) return { date, status: t.today ?? "waiting" };
  const marked = panel.rollCall[date]?.[t.id];
  if (marked) return { date, status: marked };
  if (!hasPast(panel, t)) return { date, status: "waiting" };
  if (onLeave(panel.leaves.filter((l) => l.teacherId === t.id), date)) return { date, status: "leave" };
  const r = spread(Number(t.id.slice(1)) * 53 + Number(date.slice(5, 7)) * 89 + Number(date.slice(8)) * 11);
  return { date, status: r < 0.94 ? "present" : r < 0.97 ? "late" : "absent" };
}

export const isSchoolDay = (d: Day): d is Day & { status: Attendance } => !["waiting", "off", "holiday"].includes(d.status);
/** Share of school days a person came, late included; null before any. */
export function attendanceRate(days: Day[]) {
  const counted = days.filter(isSchoolDay);
  return counted.length ? Math.round((counted.filter((d) => d.status === "present" || d.status === "late").length / counted.length) * 100) : null;
}
