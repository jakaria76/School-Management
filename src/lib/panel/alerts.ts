import { formatDate, num, THIS_MONTH, type AdminData, monthsDue } from "@/lib/admin/data";
import { addDays } from "./attendance";
import { ABSENT, studentTests, testState } from "./class-test";
import { classLabel, resultLabel, TODAY } from "./data";
import { eventDates, isOn } from "./events";
import { ANNUAL, examProgress } from "./exams";
import { leaveSpan } from "./leave";
import type { usePanel } from "./store";

// Notifications. They are worked out from the records themselves, so one can never disagree
// with the page it opens. `at` is when something was done in the panel; the demo records
// only have a day.
export type AlertKind = "leave" | "result" | "notice" | "event" | "exam" | "test" | "homework" | "fee" | "attendance" | "support";
export type Alert = { id: string; kind: AlertKind; title: string; text?: string; to: string; date: string; at?: number };

type Panel = Omit<ReturnType<typeof usePanel>, "alerts">;
export type Role = "head" | "teacher" | "student";

const KEPT_DAYS = 45;
/** Newest first; what was done in the panel stands above the demo's own records of that day. */
const inOrder = (list: Alert[]) =>
  list.filter((a) => a.date >= addDays(TODAY, -KEPT_DAYS)).sort((a, b) => b.date.localeCompare(a.date) || (b.at ?? 0) - (a.at ?? 0));

/** done: when each thing was last done, by the id used below. Doing it again makes a new notification. */
export function alertsFor(role: Role, panel: Panel, done: Record<string, number>): Alert[] {
  const list: Alert[] = [];
  const add = (id: string, kind: AlertKind, to: string, date: string, title: string, text?: string) => {
    const at = done[id];
    list.push({ id: at ? `${id}:${at}` : id, kind, to, title, text, at, date: at ? TODAY : date > TODAY ? TODAY : date });
  };
  const { notices, events, exams, me, viewer, school } = panel;

  for (const e of events) {
    if (role !== "head" && done[`event:${e.id}`]) add(`event:${e.id}`, "event", "/events", TODAY, `নতুন অনুষ্ঠান: ${e.title}`, eventDates(e));
    const before = addDays(e.date, -1);
    if (before === TODAY) add(`soon:${e.id}`, "event", "/events", TODAY, `আগামীকাল: ${e.title}`, e.place);
    else if (isOn(e, TODAY)) add(`today:${e.id}`, "event", "/events", TODAY, `আজ: ${e.title}`, e.place);
  }
  if (role !== "head") for (const n of notices) add(`notice:${n.id}`, "notice", "/notices", n.date, n.title, n.text);

  if (role === "head") {
    for (const l of panel.leaves) {
      const person = panel.teachers.find((t) => t.id === l.teacherId);
      if (person) add(`leave:${l.id}`, "leave", "/leaves", l.applied, `${person.name} ছুটির আবেদন করেছেন`, leaveSpan(l));
    }
    for (const l of panel.studentLeaves) {
      const s = panel.students.find((x) => x.id === l.studentId);
      if (s) add(`leave:${l.id}`, "leave", "/leaves", l.applied, `${s.name} ছুটির আবেদন করেছে`, `${classLabel(s.className)} (${s.section}), ${leaveSpan(l)}`);
    }
    for (const r of panel.results) {
      const exam = exams.find((e) => e.id === (r.examId ?? ANNUAL));
      if (r.status === "pending" || done[`result:${r.id}`]) add(`result:${r.id}`, "result", "/results", exam?.to ?? TODAY, `${r.teacher} নম্বর জমা দিয়েছেন`, `${r.exam}, ${resultLabel(r)}, ${r.subject}`);
    }
    for (const e of exams.filter((x) => x.shown && !x.past && x.to < TODAY)) {
      const { papers, done: published, waiting } = examProgress(panel as ReturnType<typeof usePanel>, e);
      const missing = papers - published - waiting;
      if (missing > 0) add(`missing:${e.id}`, "exam", `/exams/results?exam=${encodeURIComponent(e.id)}`, e.to, `${num(missing)}টি নম্বরপত্র এখনো আসেনি`, e.name);
    }
    const owing = panel.students.filter((s) => s.due > 0).length;
    if (owing) add(`due:${THIS_MONTH}`, "fee", "/fees", `${THIS_MONTH}-01`, `${num(owing)} জন শিক্ষার্থীর ফি বাকি`);
    return inOrder(list);
  }

  const routine = (e: (typeof exams)[number]) => { if (e.shown && !e.past && e.to >= TODAY) add(`exam:${e.id}`, "exam", "/exams", addDays(e.from, -14), `${e.name} এর রুটিন দেওয়া হয়েছে`, eventDates({ date: e.from, until: e.to === e.from ? undefined : e.to })); };

  if (role === "teacher" && me) {
    for (const l of panel.leaves.filter((x) => x.teacherId === me.id && x.status !== "pending"))
      add(`decided:${l.id}`, "leave", "/leaves", l.applied, l.status === "approved" ? "আপনার ছুটি মঞ্জুর হয়েছে" : "আপনার ছুটি মঞ্জুর হয়নি", leaveSpan(l));
    for (const r of panel.results.filter((x) => x.teacher === me.name && x.status !== "pending"))
      add(`checked:${r.id}`, "result", `/marks?exam=${encodeURIComponent(r.examId ?? ANNUAL)}`, exams.find((e) => e.id === (r.examId ?? ANNUAL))?.to ?? TODAY, r.status === "approved" ? "আপনার দেওয়া নম্বর অনুমোদন হয়েছে" : "আপনার দেওয়া নম্বর ফেরত এসেছে", `${r.exam}, ${resultLabel(r)}, ${r.subject}`);
    exams.forEach(routine);
    for (const t of panel.tests.filter((x) => x.teacherId === me.id)) {
      if (testState(t) === "marks") add(`marks:${t.id}`, "test", "/tests", t.date, `${t.title} এর নম্বর দেওয়া বাকি`, `${t.className} (${t.section}), ${t.subject}`);
      else if (t.byHead && done[`test:${t.id}`]) add(`test:${t.id}`, "test", "/tests", TODAY, `${school.terms.head} আপনার ক্লাস টেস্ট দিয়েছেন`, `${t.className} (${t.section}), ${t.subject}, ${formatDate(t.date)}`);
    }
    if (!panel.closedToday) for (const g of panel.groups.filter((x) => !panel.isTaken(x.key))) add(`roll:${TODAY}:${g.key}`, "attendance", "/attendance", TODAY, `${g.className} (${g.section}) এর আজকের হাজিরা বাকি`);
  }

  if (role === "student" && viewer) {
    const group = `${viewer.className}-${viewer.section}`;
    for (const h of panel.homework.filter((x) => x.group === group && x.given >= (viewer.since ?? ""))) add(`homework:${h.id}`, "homework", "/homework", h.given, `নতুন হোমওয়ার্ক: ${h.title}`, `জমা ${formatDate(h.due)}`);
    const tests = studentTests(panel.tests, viewer);
    for (const { test, mark } of tests.results) add(`test:${test.id}`, "test", "/tests", test.date, `${test.title} এর ফল প্রকাশিত হয়েছে`, test.marks[viewer.id] === ABSENT || mark === null ? `${test.subject}, অনুপস্থিত` : `${test.subject}, ${num(test.full)} এর মধ্যে ${num(mark)}`);
    for (const t of tests.coming) add(`coming:${t.id}`, "test", "/tests", addDays(t.date, -3), `ক্লাস টেস্ট: ${t.title}`, `${t.subject}, ${formatDate(t.date)}`);
    for (const r of panel.results.filter((x) => x.status === "approved" && x.className === viewer.className && (!x.section || x.section === viewer.section))) {
      const exam = exams.find((e) => e.id === (r.examId ?? ANNUAL));
      if (exam && (viewer.since ?? "") <= exam.to) add(`checked:${r.id}`, "result", "/results", exam.to, `${r.subject} বিষয়ের ফল প্রকাশিত হয়েছে`, r.exam);
    }
    exams.filter((e) => e.classes.includes(viewer.className)).forEach(routine);
    for (const l of panel.studentLeaves.filter((x) => x.studentId === viewer.id && x.status !== "pending"))
      add(`decided:${l.id}`, "leave", "/leaves", l.applied, l.status === "approved" ? "তোমার ছুটি মঞ্জুর হয়েছে" : "তোমার ছুটি মঞ্জুর হয়নি", leaveSpan(l));
    if (done[`paid:${viewer.id}`]) add(`paid:${viewer.id}`, "fee", "/fees", TODAY, "ফি জমা হয়েছে", viewer.due ? `আরও ${num(viewer.due)} মাসের ফি বাকি` : "আর কোনো ফি বাকি নেই");
    else if (viewer.due > 0) add(`due:${THIS_MONTH}`, "fee", "/fees", `${THIS_MONTH}-01`, `${num(viewer.due)} মাসের ফি বাকি`);
    if (viewer.today === "absent" || viewer.today === "late") add(`roll:${TODAY}`, "attendance", "/attendance", TODAY, viewer.today === "absent" ? "আজ অনুপস্থিত দেখানো হয়েছে" : "আজ দেরিতে উপস্থিত");
  }
  return inOrder(list);
}

/** The super admin's: requests for help, unpaid months and new trials. */
export function adminAlerts({ tickets, institutions }: AdminData): Alert[] {
  return inOrder([
    ...tickets.filter((t) => !t.resolved).map((t): Alert => ({ id: `ticket:${t.id}`, kind: "support", to: "/support", date: t.date, title: t.subject, text: institutions.find((i) => i.id === t.institutionId)?.name })),
    ...institutions.flatMap((i): Alert[] => [
      ...(monthsDue(i) > 0 && i.status !== "suspended" ? [{ id: `due:${THIS_MONTH}:${i.id}`, kind: "fee" as const, to: `/institutions/${i.id}`, date: `${THIS_MONTH}-01`, title: `${i.name} এর ${num(monthsDue(i))} মাসের বিল বাকি` }] : []),
      ...(i.status === "trial" ? [{ id: `trial:${i.id}`, kind: "event" as const, to: `/institutions/${i.id}`, date: i.joined, title: `${i.name} ট্রায়াল শুরু করেছে` }] : []),
    ]),
  ]);
}

export function alertTime(a: Alert, now = Date.now()) {
  if (a.at && now - a.at < 864e5) {
    const minutes = Math.floor((now - a.at) / 6e4);
    return minutes < 1 ? "এইমাত্র" : minutes < 60 ? `${num(minutes)} মিনিট আগে` : `${num(Math.floor(minutes / 60))} ঘণ্টা আগে`;
  }
  return a.date === TODAY ? "আজ" : a.date === addDays(TODAY, -1) ? "গতকাল" : formatDate(a.date);
}
