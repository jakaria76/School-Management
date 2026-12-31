import type { School } from "@/lib/schools";
import { buildPanel, ME } from "./data";
import { branchesOf, mergePanel, openCampus, readChanges, storageKey, writeChanges } from "./store";

export type AccountRole = "head" | "teacher" | "student";

const western = (v: string) => v.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
const phoneOf = (v: string) => western(v).replace(/\D/g, "").replace(/^880/, "0");

/** Whoever has this ID or mobile number, in any branch. Brothers and sisters share a number, so students have only the ID. */
export function findAccount(record: School, role: AccountRole, typed: string) {
  const id = western(typed).trim().toUpperCase();
  const phone = phoneOf(typed);
  const school = { ...record, campuses: branchesOf(record) }; // buildPanel looks a branch up in this very list
  for (const campus of school.campuses) {
    const { teachers, students } = mergePanel(buildPanel(school, campus), readChanges(storageKey(school, campus)));
    const people: { id: string; phone: string }[] = role === "student" ? students : role === "head" ? teachers.slice(0, 1) : teachers.slice(1);
    const person = people.find((p) => p.id.toUpperCase() === id || (role !== "student" && phone.length === 11 && phoneOf(p.phone) === phone));
    if (person) return { id: person.id, campus, key: storageKey(school, campus) };
  }
  return null;
}

/** Points the panels at the person who signed in. */
export function openAs(school: School, role: AccountRole, { id, campus, key }: NonNullable<ReturnType<typeof findAccount>>) {
  openCampus(school.slug, { campus: campus.id });
  if (role === "head") return;
  writeChanges(key, { ...readChanges(key), [role === "teacher" ? "as" : "viewer"]: id });
}

/** Someone to try each panel as. */
export function demoAccount(school: School, role: AccountRole) {
  const { teachers, viewers } = buildPanel(school, school.campuses[0]);
  return role === "head" ? teachers[0].id : role === "teacher" ? teachers[ME].id : viewers[0];
}
