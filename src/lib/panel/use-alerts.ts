import { useMemo } from "react";
import { alertsFor, type Role } from "./alerts";
import { usePanel } from "./store";

/** The notifications of whoever the panel is open as, and which of them they have seen. */
export function useAlerts(role: Role) {
  const panel = usePanel();
  const { at, ready, me, viewer, readBy, closedToday, students, teachers, leaves, studentLeaves, results, exams, slots, sections, tests, homework, notices, events, marks, groups } = panel;
  const who = role === "head" ? "head" : (role === "teacher" ? me : viewer)?.id ?? "";
  // Only these lists matter; the panel object itself is new on every render.
  const alerts = useMemo(() => (ready && who ? alertsFor(role, panel, at) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, who, role, at, closedToday, students, teachers, leaves, studentLeaves, results, exams, slots, sections, tests, homework, notices, events, marks, groups]);
  return { who, alerts, read: readBy(who), markRead: (ids: string[]) => panel.markRead(who, ids), home: { head: panel.home, teacher: panel.teacherHome, student: panel.studentHome }[role] };
}
