import { num } from "@/lib/admin/data";
import type { Role } from "@/lib/auth/roles";
import { mobile } from "@/lib/phone";
import type { School } from "@/lib/schools";
import { buildPanel, classLabel, ME } from "./data";

/** Everyone in a demo institution and the number they log in with; scripts/db.ts puts them in the database. */
export const demoPeople = (school: School) =>
  school.campuses.flatMap((campus) => {
    const { teachers, students } = buildPanel(school, campus);
    const at = school.campuses.length > 1 ? `, ${campus.name}` : "";
    return [
      ...teachers.map((t, i) => ({ ...t, role: (i === 0 ? "head" : "teacher") as Role, detail: t.role + at })),
      ...students.map((s) => ({ ...s, role: "student" as Role, detail: `${classLabel(s.className)} (${s.section}), রোল ${num(s.roll)}${at}` })),
    ].map(({ role, id, name, phone, detail }) => ({ role, campus: campus.id, person: id, name, phone: mobile(phone)!, detail }));
  });

/** The head, a teacher and a student of every branch, for the one number that opens them all. */
export function demoSample(school: School) {
  const ids = school.campuses.flatMap((campus) => {
    const { teachers, viewers } = buildPanel(school, campus);
    return [teachers[0].id, teachers[ME].id, viewers[0]];
  });
  return demoPeople(school).filter((p) => ids.includes(p.person));
}

/** One number to try each panel with. */
export function demoLogins(school: School) {
  const { teachers, students, viewers } = buildPanel(school, school.campuses[0]);
  const phoneOf = (p: { phone: string }) => mobile(p.phone)!;
  return { student: phoneOf(students.find((s) => s.id === viewers[0])!), teacher: phoneOf(teachers[ME]), head: phoneOf(teachers[0]) };
}
