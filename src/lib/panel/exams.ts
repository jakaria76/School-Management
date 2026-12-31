import { num } from "@/lib/admin/data";
import { addDays, closedDay, type OpenDays } from "./attendance";
import { ABSENT, validMark } from "./class-test";
import { inSection, sameKey, type Section } from "./classes";
import { isGraded, spread, TODAY, type PanelData, type Result, type Student, type Teacher } from "./data";
import { eventTime } from "./events";
import type { usePanel } from "./store";
import type { Lesson } from "./timetable";

// The school's own exams: which classes sit them, on what day, and what came of them.

/** full, pass: of every subject. shown: teachers and students can see it. */
export type MainExam = { id: string; name: string; from: string; to: string; classes: string[]; full: number; pass: number; shown: boolean; past?: boolean };
/** One paper of one class; without a room every section sits where it usually does. */
export type Slot = { examId: string; className: string; subject: string; date: string; start: string; end: string; room?: string };
type Panel = ReturnType<typeof usePanel>;
// Written out, because the store itself uses what takes it.
type Papers = { slots: Slot[]; subjectsOf: (className: string) => string[]; firstSubjects: (className: string) => string[] };

export const ANNUAL = "annual"; // results from before there were other exams carry no exam id
export const slotKey = (s: Pick<Slot, "examId" | "className" | "subject">) => `${s.examId}|${s.className}|${s.subject}`;
export const byTime = (a: Slot, b: Slot) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`);
export const slotTime = (s: Pick<Slot, "start" | "end">) => eventTime(s);
export function slotLength({ start, end }: Pick<Slot, "start" | "end">) {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const total = minutes(end) - minutes(start);
  const [h, m] = [Math.floor(total / 60), total % 60];
  return [h && `${num(h)} ঘণ্টা`, m && `${num(m)} মিনিট`].filter(Boolean).join(" ");
}

/* ---------- Timetable ---------- */

/** One paper a day for each class from `from` on; gap: days between two papers, closed days left out. */
export function planSlots({ exam, classes, subjectsOf, from, start, end, gap, calendar }: { exam: string; classes: string[]; subjectsOf: (c: string) => string[]; from: string; start: string; end: string; gap: number; calendar: OpenDays }): Slot[] {
  const dates: string[] = [];
  const most = Math.max(0, ...classes.map((c) => subjectsOf(c).length));
  for (let at = from, tries = 0; dates.length < most && tries < 400; tries++) {
    if (closedDay(calendar, at)) at = addDays(at, 1);
    else { dates.push(at); at = addDays(at, 1 + gap); }
  }
  return classes.flatMap((className) => subjectsOf(className).slice(0, dates.length).map((subject, i) => ({ examId: exam, className, subject, date: dates[i], start, end })));
}

/** Why a paper cannot be held then, or null. */
export function slotClash(slots: Slot[], wanted: Slot, calendar: OpenDays, except?: string): string | null {
  const closed = closedDay(calendar, wanted.date);
  if (closed) return closed.status === "holiday" ? `সেদিন ছুটি, ${closed.holiday}। অন্য দিন দিন।` : "সেদিন সাপ্তাহিক ছুটি। অন্য দিন দিন।";
  if (wanted.end <= wanted.start) return "শেষের সময় শুরুর পরে হতে হবে।";
  const same = slots.filter((s) => slotKey(s) !== except && s.date === wanted.date && s.start < wanted.end && wanted.start < s.end);
  const sits = same.find((s) => s.className === wanted.className);
  if (sits) return `${wanted.className} শ্রেণির তখন ${sits.subject} পরীক্ষা আছে।`;
  const room = wanted.room && same.find((s) => s.room && sameKey(s.room) === sameKey(wanted.room!));
  return room ? `এই রুমে তখন ${room.className} শ্রেণির ${room.subject} পরীক্ষা আছে।` : null;
}

/** What a class is examined in: the papers in the timetable, or every subject until there is one. */
export function examSubjects(panel: Papers, exam: MainExam, className: string): string[] {
  if (exam.past) return panel.firstSubjects(className);
  const all = panel.subjectsOf(className);
  const planned = new Set(panel.slots.filter((s) => s.examId === exam.id && s.className === className).map((s) => s.subject));
  return planned.size ? all.filter((x) => planned.has(x)) : all;
}
/** Marks can be given from this day on. */
export const paperDate = (panel: { slots: Slot[] }, exam: MainExam, className: string, subject: string) => panel.slots.find((s) => s.examId === exam.id && s.className === className && s.subject === subject)?.date ?? exam.from;

/** Whose marks a teacher gives. A kindergarten teacher has a class, not a subject. */
export const teacherPapers = (panel: Papers & { small: boolean; lessons: Lesson[] }, teacher: Teacher, exam: MainExam, className: string, section: string): string[] =>
  !exam.classes.includes(className) ? [] : examSubjects(panel, exam, className).filter((x) => (panel.small ? teacher.classes.includes(className) : x === teacher.subject || panel.lessons.some((l) => l.teacherId === teacher.id && l.className === className && l.section === section && l.subject === x)));

/* ---------- Marks ---------- */

/** Those who were here by the end of the exam, and anyone who has a mark all the same. */
const satBy = (s: Student, exam: MainExam) => (s.since ?? s.joined) <= exam.to;

/** One subject's marks for one section. value: as typed, ABSENT, or "" when missing. */
export function sheetOf(panel: Pick<Panel, "results" | "marks" | "students" | "firstSheet">, exam: MainExam, className: string, section: string, subject: string) {
  const group = `${className}-${section}`;
  const sent = panel.results.filter((r) => (r.examId ?? ANNUAL) === exam.id && r.className === className && r.subject === subject);
  // A result sent for the whole class covers each of its sections.
  const result: Result | undefined = sent.find((r) => r.section === section) ?? sent.find((r) => !r.section);
  const first = exam.id === ANNUAL && panel.firstSheet?.subject === subject && panel.firstSheet.groups.includes(group);
  const key = result?.section ? result.id.slice(2) : first ? group : `${exam.id}|${group}|${subject}`;
  const typed = panel.marks[key] ?? {};
  const students = inSection(panel.students, { className, name: section }).filter((s) => satBy(s, exam) || s.id in typed).sort((a, b) => a.roll - b.roll);
  // Demo: the marks behind the first results, and most of the demo teacher's own sheet.
  const filled = new Set((exam.id !== ANNUAL ? [] : result ? (first || !result.section ? students : []) : first ? students.slice(0, -4) : []).filter((s) => s.marks !== null).map((s) => s.id));
  return { key, id: `M-${key}`, result, students, value: (s: Student) => typed[s.id] ?? (filled.has(s.id) ? String(Math.round(s.marks!)) : "") };
}
export const goodMark = (v: string, full: number) => v === ABSENT || validMark(v, full);
/** An absent student counts as nought. */
export const sheetAverage = (values: string[], full: number) => {
  const marks = values.filter((v) => goodMark(v, full)).map((v) => (v === ABSENT ? 0 : Number(v)));
  return marks.length ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) : 0;
};

const GRADES = [[80, "A+", 5], [70, "A", 4], [60, "A-", 3.5], [50, "B", 3], [40, "C", 2], [0, "D", 1]] as const;
export function gradeOf(mark: number, { full, pass }: { full: number; pass: number } = { full: 100, pass: 33 }) {
  if (mark < pass) return { letter: "F", point: 0 };
  const [, letter, point] = GRADES.find(([from]) => (mark / full) * 100 >= from)!;
  return { letter, point };
}
export const gradeOfPoint = (gpa: number) => (gpa === 0 ? "F" : [...GRADES].find(([, , point]) => gpa >= point)?.[1] ?? "D");

/** mark: null = not published yet. */
export type MarkRow = { subject: string; mark: number | null; absent?: boolean; average: number | null; high: number | null };
export type Exam = { id: string; name: string; full: number; pass: number; rows: MarkRow[]; published: number; total: number; gpa: number | null; position?: number };

const number = (s: Student) => Number(s.id) - 260001;
export const halfYearly = (s: Student, i: number) => Math.min(98, Math.max(33, Math.round(s.marks! + (spread(number(s) * 13 + i * 29) - 0.5) * 22)));
export const satPast = (s: Student, exam: MainExam) => s.marks !== null && satBy(s, exam);

/** The published marks of one section, best first by position; past exams have theirs made up. */
export function sectionBook(panel: Panel, exam: MainExam, className: string, section: string): { s: Student; exam: Exam }[] {
  const subjects = examSubjects(panel, exam, className);
  const papers = subjects.map((subject, i) => {
    if (exam.past) {
      const people = inSection(panel.students, { className, name: section }).filter((s) => satPast(s, exam));
      return { subject, open: true, people, average: undefined, mark: (s: Student) => (satPast(s, exam) ? String(Math.round((halfYearly(s, i) * exam.full) / 100)) : "") };
    }
    const { result, students, value } = sheetOf(panel, exam, className, section, subject);
    return { subject, open: result?.status === "approved", people: students, average: result?.average, mark: value };
  });
  const people = [...new Map(papers.flatMap((p) => p.people).map((s) => [s.id, s])).values()].sort((a, b) => a.roll - b.roll);
  const columns = papers.map((p) => {
    const marks = p.open ? p.people.map(p.mark).filter((v) => goodMark(v, exam.full)).map((v) => (v === ABSENT ? 0 : Number(v))) : [];
    return { ...p, average: !marks.length ? null : p.average ?? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length), high: marks.length ? Math.max(...marks) : null };
  });
  const book = people.map((s) => {
    const rows = columns.map(({ subject, open, mark, average, high }): MarkRow => {
      const v = open ? mark(s) : "";
      return !goodMark(v, exam.full) ? { subject, mark: null, average: null, high: null } : { subject, mark: v === ABSENT ? 0 : Number(v), absent: v === ABSENT, average, high };
    });
    const points = rows.flatMap((r) => (r.mark === null ? [] : [r.absent ? 0 : (gradeOf(r.mark, exam).point as number)]));
    const gpa = !rows.length || points.length < rows.length ? null : points.includes(0) ? 0 : points.reduce((a, b) => a + b, 0) / points.length;
    return { s, exam: { id: exam.id, name: exam.name, full: exam.full, pass: exam.pass, rows, published: points.length, total: rows.reduce((n, r) => n + (r.mark ?? 0), 0), gpa } as Exam };
  });
  return rank(book);
}
/** Gives everyone who passed a place, by GPA and then by total; equals share it. */
export function rank<T extends { exam: Exam }>(book: T[]): T[] {
  const passed = book.map((b) => b.exam).filter((e) => e.gpa);
  return book.map((b) => ({ ...b, exam: { ...b.exam, position: b.exam.gpa ? 1 + passed.filter((e) => e.gpa! > b.exam.gpa! || (e.gpa === b.exam.gpa && e.total > b.exam.total)).length : undefined } }));
}

/** Every exam one student sat or is sitting, latest first. */
export const studentExams = (panel: Panel, s: Student): Exam[] =>
  panel.exams.filter((e) => e.shown && e.from <= TODAY && e.classes.includes(s.className) && (e.past ? satPast(s, e) : true))
    .flatMap((e) => sectionBook(panel, e, s.className, s.section).find((b) => b.s.id === s.id)?.exam ?? []);

/* ---------- Where an exam stands ---------- */

export type ExamState = "draft" | "coming" | "running" | "marks" | "published";
export const EXAM_STATES: Record<ExamState, [string, string]> = {
  draft: ["খসড়া", "border-slate-300 bg-slate-50 text-slate-800"],
  coming: ["আসছে", "border-sky-300 bg-sky-50 text-sky-900"],
  running: ["চলছে", "border-violet-300 bg-violet-50 text-violet-900"],
  marks: ["নম্বর নেওয়া হচ্ছে", "border-amber-400 bg-amber-50 text-amber-900"],
  published: ["ফল প্রকাশিত", "border-green-300 bg-green-50 text-green-900"],
};
/** Papers are counted section by section. */
export function examProgress(panel: Panel, exam: MainExam) {
  const groups = panel.sections.filter((g) => exam.classes.includes(g.className) && inSection(panel.students, g).some((s) => (exam.past ? satPast(s, exam) : satBy(s, exam))));
  let papers = 0, done = 0, waiting = 0;
  for (const g of groups)
    for (const subject of examSubjects(panel, exam, g.className)) {
      papers++;
      if (exam.past) { done++; continue; }
      const own = panel.results.filter((r) => (r.examId ?? ANNUAL) === exam.id && r.className === g.className && r.subject === subject);
      const status = (own.find((r) => r.section === g.name) ?? own.find((r) => !r.section))?.status;
      if (status === "approved") done++;
      else if (status === "pending") waiting++;
    }
  const state: ExamState = !exam.shown ? "draft" : papers && done === papers ? "published" : TODAY < exam.from ? "coming" : TODAY <= exam.to ? "running" : "marks";
  return { papers, done, waiting, state };
}
/** Anything recorded for the exam, or for one class or paper of it. */
export const hasMarks = (panel: Pick<Panel, "results" | "marks">, exam: MainExam, className?: string, subject?: string) =>
  !!exam.past
  || panel.results.some((r) => (r.examId ?? ANNUAL) === exam.id && (!className || r.className === className) && (!subject || r.subject === subject))
  || Object.entries(panel.marks).some(([key, sheet]) => key.startsWith(`${exam.id}|${className ? `${className}-` : ""}`) && (!subject || key.endsWith(`|${subject}`)) && Object.values(sheet).some(Boolean));

/* ---------- Demo ---------- */

export function demoExams({ opened, type, classes, week }: PanelData, subjectsOf: (c: string) => string[], unnamed: boolean): { exams: MainExam[]; slots: Slot[] } {
  const small = type === "kindergarten";
  const sitting = classes.filter((c) => small || isGraded(c));
  const calendar = { week, holidays: {} };
  const make = (exam: Omit<MainExam, "to" | "classes" | "shown">, start: string, end: string, gap: number) => {
    const slots = planSlots({ exam: exam.id, classes: sitting, subjectsOf, from: exam.from, start, end, gap, calendar });
    return { exam: { ...exam, to: slots.reduce((last, s) => (s.date > last ? s.date : last), exam.from), classes: sitting, shown: true }, slots };
  };
  const annual = () => make({ id: ANNUAL, name: "বার্ষিক পরীক্ষা", from: "2026-11-22", full: 100, pass: 33 }, "10:00", "13:00", 1);
  const made = opened ? (unnamed ? [annual()] : []) : small
    ? [make({ id: "monthly", name: "মাসিক মূল্যায়ন, জানুয়ারি", from: "2027-01-10", full: 20, pass: 7 }, "10:30", "11:00", 0), make({ id: "half", name: "অর্ধবার্ষিক মূল্যায়ন", from: "2026-06-07", full: 50, pass: 17, past: true }, "10:30", "11:30", 0)]
    : [make({ id: "monthly", name: "মাসিক পরীক্ষা, জানুয়ারি", from: "2027-01-10", full: 50, pass: 17 }, "10:00", "11:00", 0), annual(), make({ id: "half", name: "অর্ধবার্ষিক পরীক্ষা", from: "2026-06-07", full: 100, pass: 33, past: true }, "10:00", "13:00", 0)];
  return { exams: made.map((m) => m.exam), slots: made.flatMap((m) => m.slots) };
}
export const homeRoom = (sections: Section[], className: string, section: string) => sections.find((s) => s.className === className && s.name === section)?.room;
