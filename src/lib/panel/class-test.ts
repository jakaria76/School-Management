import { ME, spread, subjectsFor, teacherGroups, TODAY, type PanelData, type Student } from "./data";

/** A short test a teacher takes in one section. Its result needs nobody's approval. */
export type ClassTest = {
  id: string;
  title: string;
  className: string;
  section: string;
  subject: string;
  date: string;
  full: number;
  topics: string;
  teacherId: string; // who takes it and gives the marks
  byHead?: boolean; // set by the head, so the teacher cannot change or remove it
  marks: Record<string, string>; // by student, as typed; ABSENT for those who did not sit
  published?: boolean;
};
export const ABSENT = "absent";

export type TestState = "marks" | "coming" | "published";
export const testState = (t: ClassTest): TestState => (t.published ? "published" : t.date > TODAY ? "coming" : "marks");

export const validMark = (v: string, full: number) => /^\d{1,3}(\.\d)?$/.test(v) && Number(v) <= full;
const tenth = (n: number) => Math.round(n * 10) / 10;

/** Those who were in the section on that day, and anyone who already has a mark. */
export const testRoster = (students: Student[], t: ClassTest) =>
  students.filter((s) => s.id in t.marks || (s.className === t.className && s.section === t.section && (s.since ?? s.joined) <= t.date)).sort((a, b) => a.roll - b.roll);

export function testStats(t: ClassTest) {
  const marks = Object.values(t.marks).filter((v) => validMark(v, t.full)).map(Number);
  return {
    sat: marks.length,
    absent: Object.values(t.marks).filter((v) => v === ABSENT).length,
    average: marks.length ? tenth(marks.reduce((a, b) => a + b, 0) / marks.length) : null,
    high: marks.length ? Math.max(...marks) : null,
    low: marks.length ? Math.min(...marks) : null,
  };
}

/** What one student may see: results once published, and tests still to come or to be marked. */
export function studentTests(tests: ClassTest[], s: Student) {
  const own = tests.filter((t) => (t.published ? s.id in t.marks : t.className === s.className && t.section === s.section && (t.date >= TODAY || (s.since ?? s.joined) <= t.date)));
  const results = own.filter((t) => t.published).sort((a, b) => b.date.localeCompare(a.date)).map((t) => ({ test: t, mark: t.marks[s.id] === ABSENT ? null : Number(t.marks[s.id]), ...testStats(t) }));
  const sat = results.flatMap((r) => (r.mark === null ? [] : [(r.mark / r.test.full) * 100]));
  return {
    results,
    coming: own.filter((t) => !t.published && t.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date)),
    waiting: own.filter((t) => !t.published && t.date < TODAY).sort((a, b) => b.date.localeCompare(a.date)),
    average: sat.length ? Math.round(sat.reduce((a, b) => a + b, 0) / sat.length) : null,
    best: sat.length ? Math.round(Math.max(...sat)) : null,
    sat: sat.length,
  };
}

export const testSubjects = (type: PanelData["type"], className: string, classes: string[]) => (type === "kindergarten" ? ["বাংলা", "ইংরেজি", "গণিত", ...subjectsFor(type, className, classes)] : subjectsFor(type, className, classes));

/** A few tests in the demo teacher's own classes. */
export function demoTests({ opened, teachers, students, type, classes }: PanelData): ClassTest[] {
  if (opened) return [];
  const small = type === "kindergarten";
  const me = teachers[ME];
  const full = small ? 10 : 20;
  return teacherGroups(me, students, type).flatMap(({ key, className, section, students: group }, g) => {
    const subjects = testSubjects(type, className, classes);
    const mine = small ? subjects[0] : me.subject;
    const teacherOf = (subject: string) => (small ? me : (teachers.find((t) => t.subject === subject && t.classes.includes(className)) ?? me)).id;
    const make = (n: number, title: string, subject: string, date: string, topics: string, published: boolean): ClassTest => ({
      id: `CT-${key}-${n}`, title, className, section, subject, date, full, topics, teacherId: teacherOf(subject), published,
      marks: !published ? {} : Object.fromEntries(group.filter((s) => s.joined <= date).map((s) => {
        const seed = Number(s.id) * 7 + n * 131 + g * 17;
        const share = Math.min(1, Math.max(0.25, ((s.marks ?? 72) + (spread(seed) - 0.45) * 30) / 100));
        return [s.id, spread(seed + 5) < 0.04 ? ABSENT : String(Math.round(share * full * 2) / 2)];
      })),
    });
    const others = subjects.filter((x) => x !== mine);
    return [
      make(1, "ক্লাস টেস্ট ১", others[0], "2026-12-08", "", true),
      make(2, "ক্লাস টেস্ট ১", mine, "2026-12-14", "", true),
      make(3, "ক্লাস টেস্ট ১", others[1], "2026-12-21", "", true),
      ...(g === 0 ? [make(4, "ক্লাস টেস্ট ২", mine, "2026-12-29", "", false)] : []),
      make(5, "ক্লাস টেস্ট ৩", mine, "2027-01-06", small ? "শেষ সপ্তাহে যা শেখানো হয়েছে" : "শেষ দুই সপ্তাহের পড়া", false),
    ];
  });
}
