import { formatDate } from "@/lib/admin/data";
import { addDays, closedDay, type OpenDays } from "./attendance";
import type { Leave, LeaveInput, Student, Teacher } from "./data";
import type { usePanel } from "./store";

export const TEACHER_LEAVES = ["নৈমিত্তিক ছুটি", "অসুস্থতার ছুটি", "মাতৃত্বকালীন ছুটি", "পিতৃত্বকালীন ছুটি", "হজ বা ওমরাহর ছুটি", "বিনা বেতনে ছুটি"];
export const STUDENT_LEAVES = ["অসুস্থতার ছুটি", "পারিবারিক ছুটি", "জরুরি ছুটি", "ধর্মীয় ছুটি"];
export const HOME_LEAVE = "বাড়ি যাওয়ার ছুটি"; // for students who live in
export const OTHER_LEAVE = "ছুটি"; // reads as plain leave in the letter
export const MOST_DAYS = { teacher: 180, student: 60 };

export const lastDay = (l: Pick<Leave, "from" | "days">) => addDays(l.from, l.days - 1);
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
export const leaveSpan = (l: Pick<Leave, "from" | "days">) => (l.days === 1 ? formatDate(l.from) : `${formatDate(l.from)} থেকে ${formatDate(lastDay(l))}`);

/** The days of a leave on which the institution is open. */
export const openDays = (calendar: OpenDays, l: Pick<Leave, "from" | "days">) => Array.from({ length: l.days }, (_, i) => addDays(l.from, i)).filter((d) => !closedDay(calendar, d));

/** Who asks. Letters differ between a teacher and a student. */
export type Applicant = { who: "teacher"; person: Teacher } | { who: "student"; person: Student };
export type LeaveRequest = Omit<Leave, "teacherId"> & Applicant;

/** Everyone's requests for the head: undecided first, then the latest. */
export function leaveRequests({ leaves, studentLeaves, teachers, students }: Pick<ReturnType<typeof usePanel>, "leaves" | "studentLeaves" | "teachers" | "students">): LeaveRequest[] {
  return [
    ...leaves.flatMap((l): LeaveRequest[] => { const person = teachers.find((t) => t.id === l.teacherId); return person ? [{ ...l, who: "teacher", person }] : []; }),
    ...studentLeaves.flatMap((l): LeaveRequest[] => { const person = students.find((s) => s.id === l.studentId); return person ? [{ ...l, who: "student", person }] : []; }),
  ].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending") || b.applied.localeCompare(a.applied));
}

export const overlaps = (leaves: Pick<Leave, "from" | "days" | "status">[], asked: Pick<LeaveInput, "from" | "days">) => leaves.find((l) => l.status !== "rejected" && l.from <= lastDay(asked) && asked.from <= lastDay(l));
