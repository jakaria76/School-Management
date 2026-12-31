"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Campus, School } from "@/lib/schools";
import { demoData } from "@/lib/admin/data";
import { ADMIN_KEY, newCampus, readAdmin, writeAdmin, type CampusInput } from "@/lib/admin/store";
import { demoTimetable, lessonKey, type Lesson } from "./timetable";
import { demoTests, testSubjects, type ClassTest } from "./class-test";
import { closedDay } from "./attendance";
import { closedBy } from "./events";
import { demoExams, slotKey, teacherPapers, type MainExam, type Slot } from "./exams";
import { allRooms, allSections, demoRooms, demoSections, moveSection, sameKey, sectionKey, type Room, type Section } from "./classes";
import { buildPanel, HIFZ_PAGES, ME, periodsFor, teacherGroups, THIS_MONTH, TODAY, type Attendance, type Decision, type FundEntry, type HifzEntry, type Homework, type Leave, type LeaveInput, type PanelData, type PanelEvent, type PanelNotice, type Result, type Student, type StudentLeave, type Teacher } from "./data";

// The head, teacher and student panels of one campus share this store, so work done in one shows up
// in the other. Only what was changed is kept, in this browser. These become server
// actions that check the user's role and school once the database exists.
export type Changes = { leaves: Record<string, Decision>; results: Record<string, Decision>; paid: Record<string, number>; notices: PanelNotice[];
  attendance: Record<string, Attendance>;
  tests: Record<string, ClassTest | null>; // the same for class tests
  events: Record<string, PanelEvent | null>; // added or changed, by id; null = taken out
  rollCall: Record<string, Record<string, Attendance>>; // date -> person: teachers on any day, students on earlier days
  taken: string[]; // groups whose attendance was submitted
  marks: Record<string, Record<string, string>>; // group -> student -> typed mark
  submitted: Result[];
  homework: Homework[];
  removedHomework: string[];
  applied: Leave[];
  hifz: Record<string, HifzEntry>;
  ledger: FundEntry[];
  asked: StudentLeave[];
  done: string[]; // "student:homework" ticked off by the student
  viewer: string;
  as: string; // teacher the teacher panel is open as
  students: Student[]; // added in the panel
  edited: Record<string, Partial<Student>>; // what was changed about a student, by id
  teachers: Teacher[];
  editedTeachers: Record<string, Partial<Teacher>>;
  lessons: Record<string, Lesson | null>; // routine as changed, by lessonKey; null = taken out
  classList: string[] | null; // every class in order, once the head has changed them
  classSubjects: Record<string, string[]>; // by class, where the head has changed them
  sections: Record<string, Section | null>; // by sectionKey; null = taken out
  rooms: Record<string, Room | null>; // by sameKey
  exams: Record<string, MainExam | null>; // by id; null = taken out
  slots: Record<string, Slot | null>; // exam papers, by slotKey
  at: Record<string, number>; // when things were done, for the notifications
  read: Record<string, string[]>; // notifications already seen, by person
  lastTeacher: number; // highest number given to an added teacher, so that none is given twice
};
const NOTHING: string[] = [];
export const none: Changes = { at: {}, read: {}, leaves: {}, results: {}, paid: {}, notices: [], attendance: {}, taken: [], marks: {}, submitted: [], homework: [], removedHomework: [], applied: [], hifz: {}, ledger: [], asked: [], done: [], viewer: "", as: "", students: [], edited: {}, teachers: [], editedTeachers: {}, rollCall: {}, events: {}, tests: {}, lessons: {}, classList: null, classSubjects: {}, sections: {}, rooms: {}, exams: {}, slots: {}, lastTeacher: 0 };

// Every branch has a store of its own. The main one keeps the key from before branches.
export const storageKey = (school: School, campus: Campus) => `panel-demo-v1-${school.slug}${campus === school.campuses[0] ? "" : `-${campus.id}`}`;

export function readChanges(key: string): Changes {
  try {
    return { ...none, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
  } catch {
    return none; // Storage blocked or unreadable: carry on with the demo records.
  }
}
export function writeChanges(key: string, changes: Changes) {
  try {
    localStorage.setItem(key, JSON.stringify(changes));
  } catch {
    // Changes still work until the page is closed.
  }
}

/** A campus's demo records with the changes made on top. */
export function mergePanel(base: PanelData, changes: Changes) {
  const hifzEntries = { ...base.hifzEntries, ...changes.hifz };
  const classes = changes.classList ?? base.classes;
  const teachers = [...base.teachers, ...changes.teachers].map((t) => ({ ...t, ...changes.editedTeachers[t.id] })).map((t): Teacher => ({ ...t, classes: classes.filter((c) => t.classes.includes(c)), today: changes.rollCall[TODAY]?.[t.id] ?? (t.added ? null : t.today) }));
  const events = [...base.events.filter((e) => !(e.id in changes.events)), ...Object.values(changes.events).filter((e) => e !== null)].sort((a, b) => `${a.date}${a.start ?? ""}`.localeCompare(`${b.date}${b.start ?? ""}`));
  return {
    ...base,
    classes,
    events,
    holidays: closedBy(events),
    hifzEntries,
    ledger: [...changes.ledger, ...base.ledger],
    teachers,
    students: [...base.students, ...changes.students].map((s) => ({ ...s, ...changes.edited[s.id] })).map((s) => ({ ...s, due: Math.max(0, s.due - (changes.paid[s.id] ?? 0)), today: changes.attendance[s.id] ?? s.today, hifz: s.hifz === null ? null : Math.min(HIFZ_PAGES, s.hifz + (hifzEntries[s.id]?.sabak ?? 0)) })),
    leaves: [...changes.applied, ...base.leaves].map((l) => ({ ...l, status: changes.leaves[l.id] ?? l.status })),
    studentLeaves: [...changes.asked, ...base.studentLeaves].map((l) => ({ ...l, status: changes.leaves[l.id] ?? l.status })),
    results: [...changes.submitted, ...base.results].map((r) => ({ ...r, teacher: teachers.find((t) => t.id === r.teacherId)?.name ?? r.teacher, status: changes.results[r.id] ?? r.status })),
    homework: [...changes.homework, ...base.homework].filter((h) => !changes.removedHomework.includes(h.id)),
    notices: [...changes.notices, ...base.notices],
  };
}

const withoutPerson = (rollCall: Changes["rollCall"], id: string) => Object.fromEntries(Object.entries(rollCall).map(([date, day]) => [date, without(day, id)]));
/** Notes when something was done; see alerts.ts for the ids. */
const now = (c: Changes, ...ids: string[]) => ({ ...c.at, ...Object.fromEntries(ids.map((id) => [id, Date.now()])) });
const without = <T,>(record: Record<string, T>, id: string): Record<string, T> => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));

function usePanelStore(institution: School, campus: Campus) {
  const key = storageKey(institution, campus);
  const base = useMemo(() => buildPanel(institution, campus), [institution, campus]);
  // Inside a campus, the address and phone shown are that campus's own.
  const multi = institution.campuses.length > 1;
  const school = useMemo(() => {
    const { name, address, phone, phoneHref, mapQuery } = campus;
    return { ...institution, contact: { ...institution.contact, address: multi ? `${name}, ${address}` : address, phone, phoneHref, mapQuery } };
  }, [institution, campus, multi]);
  const [changes, setChanges] = useState(none);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setChanges(readChanges(key));
    setReady(true);
    // Another tab may have the teacher's panel open: show what is done there, and never save over it.
    const sync = (e: StorageEvent) => e.key === key && setChanges(readChanges(key));
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  useEffect(() => {
    if (ready) writeChanges(key, changes);
  }, [changes, ready, key]);

  const data = useMemo(() => mergePanel(base, changes), [base, changes]);

  const demoLessons = useMemo(() => demoTimetable(base), [base]);
  const lessons = useMemo(() => [...demoLessons.filter((l) => !(lessonKey(l) in changes.lessons)), ...Object.values(changes.lessons).filter((l) => l !== null)], [demoLessons, changes.lessons]);

  const firstTests = useMemo(() => demoTests(base), [base]);
  const tests = useMemo(() => [...firstTests.filter((t) => !(t.id in changes.tests)), ...Object.values(changes.tests).filter((t) => t !== null)], [firstTests, changes.tests]);

  const firstSections = useMemo(() => demoSections(base, demoLessons), [base, demoLessons]);
  const sections = useMemo(() => {
    const known = [...firstSections.filter((s) => !(sectionKey(s) in changes.sections)), ...Object.values(changes.sections).filter((s) => s !== null)];
    return allSections(data, lessons, known).map((s) => (data.teachers.some((t) => t.id === s.teacherId) ? s : { ...s, teacherId: undefined }));
  }, [firstSections, changes.sections, data, lessons]);
  const firstRooms = useMemo(() => demoRooms(base, firstSections), [base, firstSections]);
  const rooms = useMemo(() => allRooms(lessons, sections, [...firstRooms.filter((r) => !(sameKey(r.name) in changes.rooms)), ...Object.values(changes.rooms).filter((r) => r !== null)]), [firstRooms, changes.rooms, lessons, sections]);

  const subjectsOf = useCallback((className: string) => changes.classSubjects[className] ?? testSubjects(base.type, className, base.classes), [changes.classSubjects, base]);
  /** The subjects the demo's past exams were in, whatever has been changed since. */
  const firstSubjects = useCallback((className: string) => testSubjects(base.type, className, base.classes), [base]);
  // Results sent before exams had records of their own still need theirs.
  const unnamed = changes.submitted.some((r) => !r.examId);
  const firstExams = useMemo(() => demoExams(base, firstSubjects, unnamed), [base, firstSubjects, unnamed]);
  const exams = useMemo(() => [...firstExams.exams.filter((e) => !(e.id in changes.exams)), ...Object.values(changes.exams).filter((e) => e !== null)]
    .map((e) => ({ ...e, classes: data.classes.filter((c) => e.classes.includes(c)) })).sort((a, b) => b.from.localeCompare(a.from)), [firstExams, changes.exams, data.classes]);
  const slots = useMemo(() => [...firstExams.slots.filter((s) => !(slotKey(s) in changes.slots)), ...Object.values(changes.slots).filter((s) => s !== null)]
    .filter((s) => exams.some((e) => e.id === s.examId && e.classes.includes(s.className) && (e.past || subjectsOf(s.className).includes(s.subject)))), [firstExams, changes.slots, exams, subjectsOf]);

  const small = data.type === "kindergarten";
  // A new branch has only its head at first, so there may be no teacher or student
  // to open these panels as; the shell shows a message then instead of the page.
  const demoTeacher = base.opened ? undefined : data.teachers[ME];
  const signedIn = data.teachers.slice(1).find((x) => x.id === changes.as);
  const teacherChoices = [...new Set([...(demoTeacher ? [demoTeacher] : []), ...(signedIn ? [signedIn] : []), ...data.teachers.slice(base.teachers.length)])];
  const me = (signedIn ?? teacherChoices[0])!;
  const groups = useMemo(() => (me ? teacherGroups(me, data.students, data.type,
    // A class teacher has the section whatever the subject; a section the head added goes to all who teach the class.
    sections.filter((s) => s.teacherId === me.id || (data.type !== "madrasa" && me.classes.includes(s.className) && !firstSections.some((f) => sectionKey(f) === sectionKey(s))))) : []), [me, data.students, data.type, sections, firstSections]);
  // The demo teacher's annual exam sheets, which come partly filled in.
  const firstSheet = useMemo(() => (base.opened ? null : { subject: base.teachers[ME].subject, groups: teacherGroups(base.teachers[ME], base.students, base.type).map((g) => g.key) }), [base]);
  const openKey = useMemo(() => (base.opened ? "" : teacherGroups(base.teachers[ME], base.students, base.type)[0].key), [base]);

  const viewer = data.students.find((s) => s.id === changes.viewer) ?? data.students.find((s) => s.id === data.viewers[0]) ?? data.students[0]!;

  const nextId = String(Math.max(260000 + institution.campuses.indexOf(campus) * 5000, ...data.students.map((s) => Number(s.id))) + 1);
  // Demo teachers are T101, T102...; a branch's head has an id of another kind.
  const nextTeacher = Math.max(100 + institution.campuses.indexOf(campus) * 500, changes.lastTeacher, ...data.teachers.map((t) => Number(t.id.slice(1)) || 0)) + 1;

  return {
    ...data,
    viewers: [...new Set([...base.viewers, ...(changes.viewer ? [changes.viewer] : []), ...changes.students.map((s) => s.id)])],
    teacherChoices,
    setTeacher: (id: string) => setChanges((c) => ({ ...c, as: id })),
    firstSheet,
    exams,
    slots,
    lessons,
    periods: periodsFor(small),
    sections,
    rooms,
    /** What a class is taught. */
    subjectsOf,
    firstSubjects,
    /** list: every class in its new order. */
    saveClasses: (list: string[], subjects: Record<string, string[]> = {}, added: Section[] = []) =>
      setChanges((c) => ({ ...c, classList: list, classSubjects: { ...c.classSubjects, ...subjects }, sections: { ...c.sections, ...Object.fromEntries(added.map((s) => [sectionKey(s), s])) } })),
    removeClass: (name: string) =>
      setChanges((c) => ({
        ...c,
        classList: data.classes.filter((x) => x !== name),
        classSubjects: without(c.classSubjects, name),
        sections: { ...c.sections, ...Object.fromEntries(sections.filter((s) => s.className === name).map((s) => [sectionKey(s), null])) },
        // Should a class of this name come back, it starts without teachers.
        editedTeachers: { ...c.editedTeachers, ...Object.fromEntries(data.teachers.filter((t) => t.classes.includes(name)).map((t) => [t.id, { ...c.editedTeachers[t.id], classes: t.classes.filter((x) => x !== name) }])) },
      })),
    saveSubjects: (subjects: Record<string, string[]>) => setChanges((c) => ({ ...c, classSubjects: { ...c.classSubjects, ...subjects } })),
    /** was: the section before the change. Its lessons follow it to a new room. */
    saveSection: (section: Section, was?: Section) => {
      const moved = was && sameKey(was.room ?? "") !== sameKey(section.room ?? "") ? moveSection(lessons, section, was.room, data.teachers, periodsFor(small)).moved : [];
      const teacher = data.teachers.find((t) => t.id === section.teacherId);
      setChanges((c) => ({
        ...c,
        sections: { ...c.sections, ...(was && { [sectionKey(was)]: null }), [sectionKey(section)]: section },
        lessons: { ...c.lessons, ...Object.fromEntries(moved.map((l) => [lessonKey(l), l])) },
        // A class teacher teaches the class.
        ...(teacher && !teacher.classes.includes(section.className) && { editedTeachers: { ...c.editedTeachers, [teacher.id]: { ...c.editedTeachers[teacher.id], classes: [...teacher.classes, section.className] } } }),
      }));
    },
    removeSection: (section: Section) => setChanges((c) => ({ ...c, sections: { ...c.sections, [sectionKey(section)]: null } })),
    /** A new name goes to the sections and lessons of the room as well. */
    saveRoom: (room: Room, was?: Room) => {
      const old = was && sameKey(was.name);
      const renamed = !!was && was.name !== room.name;
      const here = (x: { room?: string }) => renamed && !!x.room && sameKey(x.room) === old;
      setChanges((c) => ({
        ...c,
        rooms: { ...c.rooms, ...(old && { [old]: null }), [sameKey(room.name)]: room },
        sections: { ...c.sections, ...Object.fromEntries(sections.filter(here).map((s) => [sectionKey(s), { ...s, room: room.name }])) },
        lessons: { ...c.lessons, ...Object.fromEntries(lessons.filter(here).map((l) => [lessonKey(l), { ...l, room: room.name }])) },
      }));
    },
    removeRoom: (room: Room) => setChanges((c) => ({ ...c, rooms: { ...c.rooms, [sameKey(room.name)]: null } })),
    /** Puts lessons in the routine; replaced: the key of the one they stand in for. */
    saveLessons: (added: Lesson[], replaced?: string) => setChanges((c) => ({ ...c, lessons: { ...c.lessons, ...(replaced && { [replaced]: null }), ...Object.fromEntries(added.map((l) => [lessonKey(l), l])) } })),
    removeLesson: (key: string) => setChanges((c) => ({ ...c, lessons: { ...c.lessons, [key]: null } })),
    nextId,
    /** Returns the new student's id. */
    addStudent: (input: Omit<Student, "id" | "joined" | "since" | "today" | "marks" | "due">) => {
      const student: Student = { ...input, id: nextId, joined: THIS_MONTH, since: TODAY, today: null, marks: null, due: input.fee ? 1 : 0 };
      setChanges((c) => (c.students.some((s) => s.id === nextId) ? c : { ...c, students: [...c.students, student] }));
      return nextId;
    },
    updateStudent: (id: string, changed: Partial<Student>) => setChanges((c) => ({ ...c, edited: { ...c.edited, [id]: { ...c.edited[id], ...changed } } })),
    nextTeacherId: `T${nextTeacher}`,
    /** Returns the new teacher's id. */
    addTeacher: (input: Omit<Teacher, "id" | "today" | "added">) => {
      const id = `T${nextTeacher}`;
      setChanges((c) => (c.teachers.some((t) => t.id === id) ? c : { ...c, lastTeacher: nextTeacher, teachers: [...c.teachers, { ...input, id, today: null, added: true }] }));
      return id;
    },
    updateTeacher: (id: string, changed: Partial<Teacher>) => setChanges((c) => ({ ...c, editedTeachers: { ...c.editedTeachers, [id]: { ...c.editedTeachers[id], ...changed } } })),
    isAdded: (id: string) => changes.students.some((s) => s.id === id) || changes.teachers.some((x) => x.id === id),
    // The id may be given out again, so nothing recorded under it may stay behind.
    removeStudent: (id: string) =>
      setChanges((c) => ({
        ...c,
        students: c.students.filter((s) => s.id !== id),
        asked: c.asked.filter((l) => l.studentId !== id),
        done: c.done.filter((d) => !d.startsWith(`${id}:`)),
        attendance: without(c.attendance, id),
        rollCall: withoutPerson(c.rollCall, id),
        tests: Object.fromEntries(Object.entries(c.tests).map(([key, t]) => [key, t && { ...t, marks: without(t.marks, id) }])),
        paid: without(c.paid, id),
        hifz: without(c.hifz, id),
        edited: without(c.edited, id),
        marks: Object.fromEntries(Object.entries(c.marks).map(([key, sheet]) => [key, without(sheet, id)])),
      })),
    removeTeacher: (id: string) => setChanges((c) => ({ ...c, rollCall: withoutPerson(c.rollCall, id), editedTeachers: without(c.editedTeachers, id), lessons: Object.fromEntries(Object.entries(c.lessons).map(([key, l]) => [key, l?.teacherId === id ? null : l])), teachers: c.teachers.filter((x) => x.id !== id), applied: c.applied.filter((l) => l.teacherId !== id), homework: c.homework.filter((h) => h.teacherId !== id) })),
    campus,
    multi,
    small,
    viewer,
    setViewer: (id: string) => setChanges((c) => ({ ...c, viewer: id })),
    studentHome: `/${school.slug}/student`,
    isDone: (id: string) => changes.done.includes(`${viewer.id}:${id}`),
    toggleDone: (id: string) => {
      const key = `${viewer.id}:${id}`;
      setChanges((c) => ({ ...c, done: c.done.includes(key) ? c.done.filter((d) => d !== key) : [...c.done, key] }));
    },
    askLeave: (l: LeaveInput) => {
      const id = crypto.randomUUID();
      setChanges((c) => ({ ...c, at: now(c, `leave:${id}`), asked: [{ ...l, id, studentId: viewer.id, applied: TODAY, status: "pending" }, ...c.asked] }));
    },
    homeworkBy: (h: Homework) => data.teachers.find((x) => x.id === (h.teacherId ?? demoTeacher?.id)),
    madrasa: data.type === "madrasa",
    /** The teacher's sections with a paper to mark, in any exam. */
    gradedGroups: groups.filter((g) => exams.some((e) => e.shown && !e.past && teacherPapers({ slots, subjectsOf, firstSubjects, small, lessons }, me, e, g.className, g.section).length > 0)),
    hifzGroup: groups.find((g) => g.className === "হিফজ"),
    saveHifz: (entries: Record<string, HifzEntry>) => setChanges((c) => ({ ...c, hifz: { ...c.hifz, ...entries } })),
    addFundEntry: (entry: Omit<FundEntry, "id" | "date">) => setChanges((c) => ({ ...c, ledger: [{ ...entry, id: crypto.randomUUID(), date: TODAY }, ...c.ledger] })),
    me,
    groups,
    marks: changes.marks,
    teacherHome: `/${school.slug}/teacher`,
    // In the demo records every class but one has already been taken today.
    isTaken: (key: string) => changes.taken.includes(key) || (key !== openKey && base.students.some((s) => `${s.className}-${s.section}` === key)),
    rollCall: changes.rollCall,
    saveRollCall: (date: string, marks: Record<string, Attendance>) => setChanges((c) => ({ ...c, rollCall: { ...c.rollCall, [date]: { ...c.rollCall[date], ...marks } } })),
    saveAttendance: (key: string, statuses: Record<string, Attendance>) =>
      setChanges((c) => ({ ...c, attendance: { ...c.attendance, ...statuses }, taken: [...new Set([...c.taken, key])] })),
    setMark: (key: string, studentId: string, value: string) =>
      setChanges((c) => ({ ...c, marks: { ...c.marks, [key]: { ...c.marks[key], [studentId]: value } } })),
    // Sending again after a return replaces the earlier copy and waits for approval again.
    // marks: the whole sheet, so that nothing on it is lost with what was only suggested.
    submitResult: (key: string, result: Omit<Result, "status">, marks: Record<string, string>, status: Decision = "pending") =>
      setChanges((c) => ({
        ...c,
        at: now(c, `${status === "pending" ? "result" : "checked"}:${result.id}`),
        marks: { ...c.marks, [key]: { ...c.marks[key], ...marks } },
        submitted: [{ ...result, status: "pending" }, ...c.submitted.filter((r) => r.id !== result.id)],
        results: { ...c.results, [result.id]: status },
      })),
    addHomework: (h: Omit<Homework, "id" | "given">) => {
      const id = crypto.randomUUID();
      setChanges((c) => ({ ...c, at: now(c, `homework:${id}`), homework: [{ ...h, id, teacherId: me.id, given: TODAY }, ...c.homework] }));
    },
    removeHomework: (id: string) => setChanges((c) => ({ ...c, removedHomework: [...c.removedHomework, id] })),
    applyLeave: (l: LeaveInput) => {
      const id = crypto.randomUUID();
      setChanges((c) => ({ ...c, at: now(c, `leave:${id}`), applied: [{ ...l, id, teacherId: me.id, applied: TODAY, status: "pending" }, ...c.applied] }));
    },
    school,
    ready,
    home: `/${school.slug}/panel`,
    head: data.teachers[0],
    /** Takes back a request nobody has decided on. */
    withdrawLeave: (id: string) => setChanges((c) => ({ ...c, applied: c.applied.filter((l) => l.id !== id), asked: c.asked.filter((l) => l.id !== id) })),
    decideLeave: (id: string, status: Decision) => setChanges((c) => ({ ...c, at: now(c, `decided:${id}`), leaves: { ...c.leaves, [id]: status } })),
    decideResult: (id: string, status: Decision) => setChanges((c) => ({ ...c, at: now(c, `checked:${id}`), results: { ...c.results, [id]: status } })),
    approveResults: (ids: string[]) => setChanges((c) => ({ ...c, at: now(c, ...ids.map((id) => `checked:${id}`)), results: { ...c.results, ...Object.fromEntries(ids.map((id) => [id, "approved" as const])) } })),
    /** papers: put in the timetable; dropped: keys of those taken out. */
    saveExam: (exam: MainExam, papers: Slot[] = [], dropped: string[] = []) =>
      setChanges((c) => ({ ...c, at: exam.shown ? now(c, `exam:${exam.id}`) : c.at, exams: { ...c.exams, [exam.id]: exam }, slots: { ...c.slots, ...Object.fromEntries(dropped.map((k) => [k, null])), ...Object.fromEntries(papers.map((s) => [slotKey(s), s])) } })),
    removeExam: (id: string) => setChanges((c) => ({ ...c, exams: { ...c.exams, [id]: null }, slots: { ...c.slots, ...Object.fromEntries(slots.filter((s) => s.examId === id).map((s) => [slotKey(s), null])) }, marks: Object.fromEntries(Object.entries(c.marks).filter(([k]) => !k.startsWith(`${id}|`))) })),
    collectFee: (id: string, months: number) => setChanges((c) => ({ ...c, at: now(c, `paid:${id}`), paid: { ...c.paid, [id]: (c.paid[id] ?? 0) + months } })),
    at: changes.at,
    readBy: (person: string): string[] => changes.read[person] ?? NOTHING,
    markRead: (person: string, ids: string[]) => setChanges((c) => ({ ...c, read: { ...c.read, [person]: [...new Set([...(c.read[person] ?? []), ...ids])] } })),
    tests,
    saveTest: (t: ClassTest) => setChanges((c) => ({ ...c, at: now(c, `test:${t.id}`), tests: { ...c.tests, [t.id]: t } })),
    removeTest: (id: string) => setChanges((c) => ({ ...c, tests: { ...c.tests, [id]: null } })),
    saveEvent: (e: PanelEvent) => setChanges((c) => ({ ...c, at: now(c, `event:${e.id}`), events: { ...c.events, [e.id]: e } })),
    removeEvent: (id: string) => setChanges((c) => ({ ...c, events: { ...c.events, [id]: null } })),
    closedToday: closedDay(data, TODAY),
    addNotice: (title: string, text: string) => {
      const id = crypto.randomUUID();
      setChanges((c) => ({ ...c, at: now(c, `notice:${id}`), notices: [{ id, date: TODAY, title, text }, ...c.notices] }));
    },
    reset: () => setChanges(none),
  };
}

type Visit = { campus: string; visiting?: boolean }; // visiting: the main branch's head is looking in
const visitKey = (slug: string) => `panel-campus-v1-${slug}`;

/** Until there is a login, this remembers which branch the panels open as. With a
 *  login the server decides it from the account, never from the browser. */
export function openCampus(slug: string, visit: Visit) {
  try {
    localStorage.setItem(visitKey(slug), JSON.stringify(visit));
  } catch {
    // Storage blocked: the panels open the main branch.
  }
}
function readVisit(slug: string): Visit {
  try {
    return JSON.parse(localStorage.getItem(visitKey(slug)) ?? "null") ?? { campus: "" };
  } catch {
    return { campus: "" };
  }
}

/** The branches as they stand in the super admin's records, which both sides change:
 *  the super admin from the admin panel, the main branch's head from the school's. */
export function branchesOf(school: School): Campus[] {
  const inst = readAdmin().institutions.find((i) => i.slug === school.slug);
  if (!inst) return school.campuses;
  const original = demoData.institutions.find((i) => i.slug === school.slug)?.campuses;
  return inst.campuses.map((c): Campus => {
    const known = school.campuses.find((x) => x.id === c.id);
    const closed = !!c.until || inst.status === "suspended";
    if (known) {
      // Demo branches come with details of their own; take over only what was edited.
      const was = original?.find((x) => x.id === c.id);
      const [head, ...staff] = known.teachers;
      return {
        ...known, closed,
        name: c.name !== was?.name ? c.name : known.name,
        address: c.address !== was?.address ? c.address : known.address,
        teachers: c.headName !== was?.headName ? [{ ...head, name: c.headName, gender: c.headGender ?? head.gender }, ...staff] : known.teachers,
      };
    }
    return {
      id: c.id, name: c.name, address: c.address, phone: c.headPhone, phoneHref: c.headPhone, mapQuery: c.address, opened: true, closed,
      teachers: [{ name: c.headName, gender: c.headGender ?? "male", role: school.terms.head, subject: "" }],
    };
  });
}

type Extra = { visiting: boolean; switchCampus: (id: string, visiting?: boolean) => void; addBranch: (input: CampusInput) => void; branchPrice: number };
const Context = createContext<(ReturnType<typeof usePanelStore> & Extra) | null>(null);

function CampusStore({ school, campus, extra, children }: { school: School; campus: Campus; extra: Extra; children: React.ReactNode }) {
  const store = usePanelStore(school, campus);
  const { ready } = store;
  const students = store.students.length;
  const teachers = store.teachers.length;
  // Keep the head counts the super admin sees in step with the branch.
  useEffect(() => {
    if (!ready) return;
    const admin = readAdmin();
    const now = admin.institutions.find((i) => i.slug === school.slug)?.campuses.find((c) => c.id === campus.id);
    if (!now || (now.students === students && now.teachers === teachers)) return;
    writeAdmin({ ...admin, institutions: admin.institutions.map((i) => (i.slug === school.slug ? { ...i, campuses: i.campuses.map((c) => (c.id === campus.id ? { ...c, students, teachers } : c)) } : i)) });
  }, [ready, students, teachers, school.slug, campus.id]);
  return <Context value={{ ...store, ...extra }}>{children}</Context>;
}

export function PanelProvider({ school: record, children }: { school: School; children: React.ReactNode }) {
  const [visit, setVisit] = useState<Visit | null>(null);
  const [campuses, setCampuses] = useState(record.campuses);
  useEffect(() => {
    const load = () => setCampuses(branchesOf(record));
    load();
    setVisit(readVisit(record.slug));
    const sync = (e: StorageEvent) => e.key === ADMIN_KEY && load();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [record]);
  const school = useMemo(() => ({ ...record, campuses }), [record, campuses]);
  if (!visit) return <p role="status" className="py-24 text-center text-muted">লোড হচ্ছে...</p>;

  const campus = campuses.find((c) => c.id === visit.campus) ?? campuses[0];
  const admin = readAdmin();
  const inst = admin.institutions.find((i) => i.slug === record.slug);
  const extra: Extra = {
    visiting: !!visit.visiting && campus !== campuses[0],
    switchCampus(id, visiting = false) {
      const next = { campus: id, visiting };
      openCampus(record.slug, next);
      setVisit(next);
    },
    branchPrice: admin.plans.find((p) => p.id === inst?.planId)?.price ?? 0,
    addBranch(input) {
      const latest = readAdmin();
      writeAdmin({ ...latest, institutions: latest.institutions.map((i) => (i.slug === record.slug ? { ...i, campuses: [...i.campuses, newCampus(input)] } : i)) });
      setCampuses(branchesOf(record));
    },
  };
  // The key drops everything held for one branch before another opens.
  return <CampusStore key={campus.id} school={school} campus={campus} extra={extra}>{children}</CampusStore>;
}
/** Head counts of every branch, for the main branch's list. */
export const branchCounts = (school: School) =>
  school.campuses.map((campus) => {
    const data = mergePanel(buildPanel(school, campus), readChanges(storageKey(school, campus)));
    return { campus, students: data.students.length, teachers: data.teachers.length };
  });

export function usePanel() {
  const store = useContext(Context);
  if (!store) throw new Error("usePanel needs PanelProvider");
  return store;
}
