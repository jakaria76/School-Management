import { digits, num } from "@/lib/admin/data";
import type { ClassTest } from "./class-test";
import { ME, SECTIONS, teacherGroups, type PanelData, type Result, type Student, type Teacher } from "./data";
import { clash, groupOf, type Lesson } from "./timetable";

// What the head sets up under "শ্রেণি": classes, their sections and subjects, and the rooms.

/** room: where the section usually sits. */
export type Section = { className: string; name: string; teacherId?: string; room?: string };
export type RoomKind = "class" | "lab" | "library" | "hall" | "other";
export type Room = { name: string; kind: RoomKind; floor?: string; seats?: number };
export const ROOM_KINDS: Record<RoomKind, string> = { class: "শ্রেণিকক্ষ", lab: "ল্যাব", library: "লাইব্রেরি", hall: "হলরুম", other: "অন্যান্য" };

export const MADRASA_SECTIONS = ["বালক", "বালিকা"]; // follow the student's gender
export const tidyName = (v: string) => v.trim().replace(/\s+/g, " ");
/** The same name typed in English or Bangla digits is one name. */
export const sameKey = (v: string) => digits(tidyName(v)).toLowerCase();
export const sectionKey = (s: Pick<Section, "className" | "name">) => `${s.className}-${s.name}`;
export const sectionLabel = (s: Pick<Section, "className" | "name">) => `${s.className} (${s.name})`;

const FLOORS = ["নিচতলা", "দ্বিতীয় তলা", "তৃতীয় তলা", "চতুর্থ তলা", "পঞ্চম তলা", "ষষ্ঠ তলা"];
export const inSection = (students: Student[], s: Pick<Section, "className" | "name">) => students.filter((x) => x.className === s.className && x.section === s.name);

/** The sections of the demo records, each with a class teacher who already teaches it. */
export function demoSections({ opened, students, teachers, type }: PanelData, lessons: Lesson[]): Section[] {
  if (opened) return [];
  const mine = teacherGroups(teachers[ME], students, type)[0].key;
  const taken = new Set([teachers[ME].id]);
  return [...new Map(students.map((s) => [groupOf(s), { className: s.className, name: s.section }])).values()].map((s) => {
    const own = lessons.filter((l) => groupOf(l) === sectionKey(s));
    const room = own[0]?.room;
    if (sectionKey(s) === mine) return { ...s, room, teacherId: teachers[ME].id };
    let best: { id: string; score: number } | undefined;
    for (const t of teachers.slice(1)) {
      if (taken.has(t.id) || !t.classes.includes(s.className) || (type === "madrasa" && (t.gender === "female") !== (s.name === "বালিকা"))) continue;
      const score = own.filter((l) => l.teacherId === t.id).length + (t.subject === s.className ? 20 : 0);
      if (score > (best?.score ?? 0)) best = { id: t.id, score };
    }
    if (best) taken.add(best.id);
    return { ...s, room, teacherId: best?.id };
  });
}

export function demoRooms({ opened, students, type }: PanelData, sections: Section[]): Room[] {
  if (opened) return [];
  const rooms = sections.flatMap((s): Room[] => (s.room ? [{ name: s.room, kind: "class", floor: FLOORS[Number(s.room[0]) - 1], seats: Math.ceil((inSection(students, s).length + 4) / 10) * 10 }] : []));
  const more: Record<string, Room[]> = {
    kindergarten: [{ name: "খেলার ঘর", kind: "other", floor: FLOORS[0], seats: 25 }, { name: "ছবি আঁকার ঘর", kind: "other", floor: FLOORS[0], seats: 20 }],
    madrasa: [{ name: "লাইব্রেরি", kind: "library", floor: FLOORS[1], seats: 40 }, { name: "হলরুম", kind: "hall", floor: FLOORS[0], seats: 200 }],
  };
  return [...rooms, ...(more[type] ?? [{ name: "বিজ্ঞান ল্যাব", kind: "lab", floor: FLOORS[1], seats: 30 }, { name: "কম্পিউটার ল্যাব", kind: "lab", floor: FLOORS[2], seats: 30 }, { name: "লাইব্রেরি", kind: "library", floor: FLOORS[1], seats: 40 }, { name: "হলরুম", kind: "hall", floor: FLOORS[0], seats: 200 }])];
}

/** Every section there is: those set up, and any that students or the routine already use. */
export function allSections(data: Pick<PanelData, "type" | "classes" | "students">, lessons: Lesson[], known: Section[]): Section[] {
  const list = new Map(known.filter((s) => data.classes.includes(s.className)).map((s) => [sectionKey(s), s]));
  const add = (className: string, name: string) => { if (data.classes.includes(className) && !list.has(`${className}-${name}`)) list.set(`${className}-${name}`, { className, name }); };
  for (const x of [...data.students, ...lessons]) add(x.className, x.section);
  if (data.type === "madrasa") for (const c of data.classes) for (const name of MADRASA_SECTIONS) add(c, name);
  return [...list.values()].sort((a, b) => data.classes.indexOf(a.className) - data.classes.indexOf(b.className) || a.name.localeCompare(b.name, "bn"));
}

export function allRooms(lessons: Lesson[], sections: Section[], known: Room[]): Room[] {
  const list = new Map(known.map((r) => [sameKey(r.name), r]));
  for (const name of [...sections, ...lessons].map((x) => x.room)) if (name && !list.has(sameKey(name))) list.set(sameKey(name), { name, kind: "class" });
  const kinds = Object.keys(ROOM_KINDS);
  return [...list.values()].sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || sameKey(a.name).localeCompare(sameKey(b.name), "bn", { numeric: true }));
}
export const roomOf = (rooms: Room[], name?: string) => (name ? rooms.find((r) => sameKey(r.name) === sameKey(name)) : undefined);

/** The section's names to choose from. A class nothing was set up for yet offers the usual four. */
export const sectionNames = (sections: Section[], className: string) => {
  const own = sections.filter((s) => s.className === className).map((s) => s.name);
  return own.length ? own : SECTIONS;
};

type Records = { students: Student[]; lessons: Lesson[]; tests: ClassTest[]; results: Result[]; teachers: Teacher[] };

/** Why a class, or one section of it, cannot be taken out; null when nothing hangs on it. */
export function inUse({ students, lessons, tests, results }: Records, className: string, section?: string): string | null {
  const here = (x: { className: string; section?: string }) => x.className === className && (section === undefined || x.section === section);
  const people = students.filter(here).length;
  if (people) return `এখানে ${num(people)} জন শিক্ষার্থী আছে। আগে তাদের অন্য ${section === undefined ? "শ্রেণিতে" : "শাখায়"} নিন।`;
  if (lessons.some(here)) return "এর ক্লাস রুটিনে আছে। আগে রুটিন থেকে সরান।";
  if (tests.some(here) || results.some(here)) return "এর পরীক্ষার ফল জমা আছে, তাই মোছা যাবে না।";
  return null;
}
/** The same for a subject of one class. */
export function subjectInUse({ lessons, tests, results }: Records, className: string, subject: string): string | null {
  const here = (x: { className: string; subject: string }) => x.className === className && x.subject === subject;
  if (lessons.some(here)) return `${className} এর রুটিনে ${subject} ক্লাস আছে। আগে রুটিন থেকে সরান।`;
  if (tests.some(here) || results.some(here)) return `${className} এ ${subject} পরীক্ষার ফল জমা আছে, তাই বাদ দেওয়া যাবে না।`;
  return null;
}

/** The section's lessons as they stand once it moves to another room, or why it cannot move. */
export function moveSection(lessons: Lesson[], section: Section, from: string | undefined, teachers: Teacher[], periods: string[]): { moved: Lesson[]; problem: string | null } {
  const own = lessons.filter((l) => groupOf(l) === sectionKey(section) && sameKey(l.room) === sameKey(from ?? ""));
  const others = lessons.filter((l) => groupOf(l) !== sectionKey(section));
  const moved = own.map((l) => ({ ...l, room: section.room ?? "" }));
  // Only the room can be new trouble: the teacher and the hour stay.
  const problem = moved.map((l) => clash(others.filter((o) => o.teacherId !== l.teacherId), l, teachers, periods)).find((x) => x !== null) ?? null;
  return { moved, problem };
}
