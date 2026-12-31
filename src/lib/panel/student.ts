"use client";

import { spread, THIS_MONTH, TODAY, YEAR, type HifzEntry, type Quality, type Student } from "./data";
import { datesOf, studentDay } from "./attendance";
import { studentExams } from "./exams";
import { usePanel } from "./store";

const number = (s: Student) => Number(s.id) - 260001;

/* ---------- Kindergarten: remarks in place of marks ---------- */

export const LEVELS = ["শিখছে", "ভালো পারে", "খুব ভালো পারে"];
const AREAS = [
  ["কথা বলা ও শোনা", "নিজের কথা গুছিয়ে বলা, অন্যের কথা শোনা"],
  ["অক্ষর ও সংখ্যা চেনা", "অক্ষর, সংখ্যা ও আকার চিনতে পারা"],
  ["আঁকা ও হাতের কাজ", "রং করা, কাগজ ভাঁজ করা, পেনসিল ধরা"],
  ["মিলেমিশে থাকা", "ভাগাভাগি করা, পালা আসার অপেক্ষা করা"],
  ["নিজের কাজ নিজে করা", "জুতা পরা, ব্যাগ গোছানো, হাত ধোয়া"],
];

// Until teachers can write remarks, only demo students have any.
export const evaluationOf = (s: Student) => (s.marks === null ? [] : AREAS.map(([area, text], i) => ({ area, text, level: Math.min(2, Math.floor(spread(number(s) * 3 + i * 5) * 2.6)) })));

/** Whether a period like "১২:১৫ - ১:০০" is over, going on or still to come at this moment. */
export function periodState(time: string, now: Date): "done" | "now" | "later" {
  const minutes = (clock: string) => {
    const [h, m] = clock.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).split(":").map(Number);
    return (h < 7 ? h + 12 : h) * 60 + m; // no class starts before seven
  };
  const [from, to] = time.split(" - ").map(minutes);
  const at = now.getHours() * 60 + now.getMinutes();
  return at >= to ? "done" : at >= from ? "now" : "later";
}

/* ---------- One student's records ---------- */

export type StudentRecord = ReturnType<typeof studentRecord>;
/** Everything the signed-in student sees. */
export function useStudent() {
  const panel = usePanel();
  return studentRecord(panel, panel.viewer);
}

export function studentRecord(panel: ReturnType<typeof usePanel>, s: Student) {
  const { teachers, small, hifzEntries } = panel;
  const key = `${s.className}-${s.section}`;
  const leaves = panel.studentLeaves.filter((l) => l.studentId === s.id);
  const subjects = panel.subjectsOf(s.className);
  const classTeacher = teachers.find((t) => t.id === panel.sections.find((x) => x.className === s.className && x.name === s.section)?.teacherId);
  const daysIn = (month: string) => datesOf(month).map((date) => studentDay(panel, s, date)).filter((d) => d !== null);
  const teacherOf = (subject: string) => (small ? (classTeacher ?? teachers.find((t) => t.subject === s.className) ?? teachers.slice(1).find((t) => t.classes.includes(s.className))) : (teachers.find((t) => t.subject === subject && t.classes.includes(s.className)) ?? teachers.find((t) => t.subject === subject)));

  const own = panel.lessons.filter((l) => l.className === s.className && l.section === s.section);
  /** Every period of a weekday, without a subject when nothing is taught; empty until the class has a routine. */
  const lessonsOn = (day: number) => own.length === 0 ? [] : panel.periods.map((time, period) => {
    const l = own.find((x) => x.day === day && x.period === period);
    return { time, subject: l?.subject, room: l?.room, teacher: teachers.find((t) => t.id === l?.teacherId)?.name };
  });

  const exams = studentExams(panel, s);

  /** Latest school days first, each with the position reached that day. */
  const hifzDays = () => {
    if (s.hifz === null) return [];
    let reached = s.hifz;
    return [...daysIn(YEAR[YEAR.length - 2]), ...daysIn(THIS_MONTH)].reverse().filter((d) => d.status !== "off" && d.status !== "holiday").slice(0, 12).map((d) => {
      const n = number(s) * 5 + Number(d.date.slice(8)) * 3;
      const quality = (r: number): Quality => (r < 0.65 ? "good" : r < 0.9 ? "fair" : "weak");
      const away = d.status === "absent" || d.status === "leave";
      const entry: HifzEntry | undefined = d.date === TODAY ? hifzEntries[s.id] : away ? undefined : { sabak: [1, 0.5, 1, 1.5][n % 4], sabki: quality(spread(n)), amukhta: quality(spread(n + 50)) };
      const day = { date: d.date, away, entry, reached };
      reached = Math.max(0, reached - (entry?.sabak ?? 0));
      return day;
    });
  };

  return {
    ...panel, s, key, leaves, subjects, classTeacher, daysIn, teacherOf, lessonsOn, exams, mainExams: panel.exams, hifzDays,
    tasks: panel.homework.filter((h) => h.group === key).sort((a, b) => a.due.localeCompare(b.due)),
    evaluation: evaluationOf(s),
  };
}
