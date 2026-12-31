import { digits } from "@/lib/admin/data";
import { lesson, ME, periodsFor, spread, subjectsFor, teacherGroups, WEEKDAYS, type PanelData, type Teacher } from "./data";

/** One class of the weekly routine. day: 0 = Sunday; period: position in periodsFor(). */
export type Lesson = { day: number; period: number; className: string; section: string; subject: string; teacherId: string; room: string };

/** A section sits in one lesson at a time, so this names a lesson. */
export const lessonKey = (l: Pick<Lesson, "day" | "period" | "className" | "section">) => `${l.day}-${l.period}-${l.className}-${l.section}`;
export const groupOf = (l: Pick<Lesson, "className" | "section">) => `${l.className}-${l.section}`;
export const groupLabel = (l: Pick<Lesson, "className" | "section">) => `${l.className} (${l.section})`;
export const roomLabel = (room: string) => (/^[\d০-৯]/.test(room) ? `রুম ${digits(room)}` : room);

const tidy = (room: string) => digits(room.trim()).toLowerCase();

/** Why a lesson cannot be given at that time, or null. except: the key of the lesson it replaces. */
export function clash(lessons: Lesson[], wanted: Lesson, teachers: Teacher[], periods: string[], except?: string): string | null {
  const nameOf = (id: string) => teachers.find((t) => t.id === id)?.name ?? "";
  const same = lessons.filter((l) => l.day === wanted.day && l.period === wanted.period && lessonKey(l) !== except);
  const when = `${WEEKDAYS[wanted.day]} ${periods[wanted.period]}`;
  const sits = same.find((l) => groupOf(l) === groupOf(wanted));
  if (sits) return `${when}: ${groupLabel(wanted)} এ তখন ${sits.subject} ক্লাস আছে, ${nameOf(sits.teacherId)} নেন।`;
  const teaches = same.find((l) => l.teacherId === wanted.teacherId);
  if (teaches) return `${when}: ${nameOf(wanted.teacherId)} তখন ${groupLabel(teaches)} এ ক্লাস নেন।`;
  const inRoom = wanted.room && same.find((l) => tidy(l.room) === tidy(wanted.room));
  if (inRoom) return `${when}: ${roomLabel(wanted.room)} এ তখন ${groupLabel(inRoom)} এর ক্লাস আছে।`;
  return null;
}

/** The demo week of a campus: nobody is in two places at once, and a section without a free teacher has a gap. */
export function demoTimetable({ opened, students, teachers, type, classes, week }: PanelData): Lesson[] {
  if (opened) return [];
  const small = type === "kindergarten";
  const me = teachers[ME];
  const mine = teacherGroups(me, students, type);
  const sections = [...new Map(students.map((s) => [groupOf(s), { className: s.className, section: s.section }])).values()]
    .sort((a, b) => classes.indexOf(a.className) - classes.indexOf(b.className) || a.section.localeCompare(b.section))
    .map((s, i) => ({ ...s, key: groupOf(s), room: String((1 + Math.floor(i / 8)) * 100 + (i % 8) + 1), subjects: subjectsFor(type, s.className, classes) }));
  const lessons: Lesson[] = [];
  const usual = new Map<string, string>(); // section and subject -> the teacher who began with it
  const times = new Map<string, number>(); // section and subject -> lessons so far this week

  for (const day of week) {
    const load = new Map<string, number>();
    const today = new Set<string>();
    periodsFor(small).forEach((_, period) => {
      const busy = new Set([me.id]); // the demo teacher's own week is fixed by lesson()
      const own = lesson(mine, day, period);
      const turn = (day * 7 + period * 5) % sections.length;
      for (const s of [...sections.slice(turn), ...sections.slice(0, turn)]) {
        let best: { score: number; subject: string; teacherId: string } | null = null;
        if (own?.key === s.key) best = { score: 0, subject: small ? s.subjects[(day + period) % s.subjects.length] : me.subject, teacherId: me.id };
        else
          for (const subject of s.subjects) {
            if (!small && subject === me.subject && mine.some((g) => g.key === s.key)) continue;
            const slot = `${s.key}:${subject}`;
            const wanted = -(times.get(slot) ?? 0) * 3 - (today.has(slot) ? 9 : 0);
            for (const [i, t] of teachers.entries()) {
              if (busy.has(t.id) || (load.get(t.id) ?? 0) >= (i === 0 ? 2 : 5)) continue;
              // Everyone has one free period a day, not all at the same time.
              if (!small && (i + day) % 6 === period) continue;
              const knows = t.subject === subject || (subject === "বিজ্ঞান" && t.subject === "পদার্থবিজ্ঞান") || t.subject === s.className;
              const score = wanted + (knows ? 6 : 0) + (t.classes.includes(s.className) ? 4 : 0) + (usual.get(small ? s.key : slot) === t.id ? 6 : 0) - (load.get(t.id) ?? 0) + spread(i + day) / 2;
              if (!best || score > best.score) best = { score, subject, teacherId: t.id };
            }
          }
        if (!best) continue;
        const { subject, teacherId } = best;
        const slot = `${s.key}:${subject}`;
        busy.add(teacherId);
        today.add(slot);
        load.set(teacherId, (load.get(teacherId) ?? 0) + 1);
        times.set(slot, (times.get(slot) ?? 0) + 1);
        if (!usual.has(small ? s.key : slot)) usual.set(small ? s.key : slot, teacherId);
        lessons.push({ day, period, className: s.className, section: s.section, subject, teacherId, room: s.room });
      }
    });
  }
  return lessons;
}
