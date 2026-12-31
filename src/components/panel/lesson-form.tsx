"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { chip, Star } from "@/components/panel/form-parts";
import { sectionNames } from "@/lib/panel/classes";
import { WEEKDAYS } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { clash, groupOf, lessonKey, type Lesson } from "@/lib/panel/timetable";
import { ask } from "@/lib/i18n/lang";

/** Adds lessons, or with `lesson` changes one. start: what is known from where it was opened. */
export function LessonForm({ lesson, start = {}, onClose, onSaved }: { lesson?: Lesson; start?: Partial<Lesson>; onClose: () => void; onSaved: (text: string) => void }) {
  const { teachers, classes, week, periods, type, lessons, sections, rooms, subjectsOf: taughtIn, saveLessons, removeLesson } = usePanel();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const first = { teacherId: "", className: "", section: "", ...start, ...lesson };
  const usualRoom = (className: string, section: string) => sections.find((s) => s.className === className && s.name === section)?.room ?? lessons.find((l) => groupOf(l) === `${className}-${section}`)?.room ?? "";
  const subjectsOf = (className: string, teacherId: string) => [...new Set([...(className ? taughtIn(className) : []), ...(type === "kindergarten" ? [] : [teachers.find((t) => t.id === teacherId)?.subject ?? ""]), lesson?.subject ?? ""])].filter(Boolean);
  const guess = (className: string, teacherId: string) => {
    const own = teachers.find((t) => t.id === teacherId)?.subject;
    return className && own && subjectsOf(className, teacherId).includes(own) ? own : "";
  };
  const [form, setForm] = useState({
    teacherId: first.teacherId, className: first.className, section: first.section,
    subject: lesson?.subject ?? guess(first.className, first.teacherId),
    room: lesson?.room ?? (first.section ? usualRoom(first.className, first.section) : ""),
    period: first.period === undefined ? "" : String(first.period),
  });
  const [days, setDays] = useState<number[]>(first.day === undefined ? [] : [first.day]);
  const [errors, setErrors] = useState<string[]>([]);
  const set = (change: Partial<typeof form>) => { setForm({ ...form, ...change }); setErrors([]); };

  const teacher = teachers.find((t) => t.id === form.teacherId);
  const subjects = subjectsOf(form.className, form.teacherId);
  const own = classes.filter((c) => teacher?.classes.includes(c));
  const other = classes.filter((c) => !own.includes(c));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!days.length) return setErrors(["অন্তত একটি দিন বাছাই করুন।"]);
    const wanted = days.map((day): Lesson => ({ day, period: Number(form.period), className: form.className, section: form.section, subject: form.subject, teacherId: form.teacherId, room: form.room.trim() }));
    const replaced = lesson && lessonKey(lesson);
    const found = wanted.map((w) => clash(lessons, w, teachers, periods, replaced)).filter((x) => x !== null);
    if (found.length) return setErrors(found);
    saveLessons(wanted, replaced);
    onSaved(lesson ? "রুটিন বদলানো হয়েছে।" : "রুটিনে ক্লাস যোগ হয়েছে।");
    dialog.current?.close();
  };
  const title = lesson ? "ক্লাস বদলান" : "রুটিনে ক্লাস যোগ করুন";

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={title} className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-white text-ink shadow-xl backdrop:bg-black/50">
      <form onSubmit={submit} className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex min-h-18 items-center justify-between gap-4 border-b border-line bg-white px-5 sm:px-6">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="বন্ধ করুন" className="grid size-11 place-items-center rounded-md hover:bg-red-50 hover:text-red-700"><X size={22} /></button>
        </div>
        <div className="grid flex-1 content-start gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <label className="font-medium sm:col-span-2">শিক্ষক<Star />
            <select name="teacher" required value={form.teacherId} onChange={(e) => set({ teacherId: e.target.value, subject: guess(form.className, e.target.value) || form.subject })} className="field">
              <option value="" disabled>বাছাই করুন</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}{t.subject && `, ${t.subject}`}</option>)}
            </select>
          </label>
          <label className="font-medium">শ্রেণি<Star />
            <select name="class" required value={form.className} onChange={(e) => { const c = e.target.value; const section = sectionNames(sections, c).includes(form.section) ? form.section : ""; set({ className: c, section, subject: guess(c, form.teacherId) || (subjectsOf(c, form.teacherId).includes(form.subject) ? form.subject : ""), room: section ? usualRoom(c, section) : form.room }); }} className="field">
              <option value="" disabled>বাছাই করুন</option>
              {own.length > 0 && <optgroup label="যেসব শ্রেণিতে পড়ান">{own.map((c) => <option key={c}>{c}</option>)}</optgroup>}
              <optgroup label={own.length ? "অন্য শ্রেণি" : "সব শ্রেণি"}>{other.map((c) => <option key={c}>{c}</option>)}</optgroup>
            </select>
          </label>
          <label className="font-medium">শাখা<Star />
            <select name="section" required value={form.section} onChange={(e) => set({ section: e.target.value, room: usualRoom(form.className, e.target.value) || form.room })} className="field">
              <option value="" disabled>বাছাই করুন</option>
              {sectionNames(sections, form.className).map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {teacher && form.className && !own.includes(form.className) && <p className="-mt-2 rounded-md bg-brand-tint px-3 py-2 text-sm sm:col-span-2">{form.className} শ্রেণিটি এই শিক্ষকের তথ্যে লেখা নেই। রুটিনে থাকবে, কিন্তু এই শ্রেণির হাজিরা ও নম্বর তাঁর প্যানেলে আসবে না।</p>}
          <label className="font-medium">বিষয়<Star />
            <select name="subject" required value={form.subject} onChange={(e) => set({ subject: e.target.value })} className="field"><option value="" disabled>{form.className ? "বাছাই করুন" : "আগে শ্রেণি বাছাই করুন"}</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="font-medium">রুম নম্বর
            <input name="room" value={form.room} onChange={(e) => set({ room: e.target.value })} maxLength={20} placeholder="যেমন ২০৩" list="lesson-rooms" autoComplete="off" className="field" />
            <datalist id="lesson-rooms">{rooms.map((r) => <option key={r.name} value={r.name} />)}</datalist>
          </label>
          <label className="font-medium sm:col-span-2">সময়<Star />
            <select name="period" required value={form.period} onChange={(e) => set({ period: e.target.value })} className="field"><option value="" disabled>বাছাই করুন</option>{periods.map((time, i) => <option key={time} value={i}>{time}</option>)}</select>
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="font-medium">{lesson ? "দিন" : "কোন কোন দিন"}<Star /></legend>
            <div className="mt-1.5 flex flex-wrap gap-2.5">
              {week.map((d) => <label key={d} className={chip}><input type={lesson ? "radio" : "checkbox"} name="day" value={d} checked={days.includes(d)} onChange={(e) => { setDays(lesson ? [d] : e.target.checked ? [...days, d].sort((a, b) => week.indexOf(a) - week.indexOf(b)) : days.filter((x) => x !== d)); setErrors([]); }} className="size-5 accent-brand" /> {WEEKDAYS[d]}</label>)}
            </div>
          </fieldset>
          {errors.length > 0 && <ul role="alert" className="space-y-1 rounded-md border border-red-300 bg-red-50 p-3 font-medium text-red-900 sm:col-span-2">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        </div>
        <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-line bg-white p-4 sm:px-6">
          {lesson && <button type="button" onClick={() => { if (!ask("এই ক্লাসটি রুটিন থেকে মুছবেন?")) return; removeLesson(lessonKey(lesson)); onSaved("ক্লাসটি রুটিন থেকে মোছা হয়েছে।"); dialog.current?.close(); }} className="btn-sm mr-auto border border-red-700 text-red-700 hover:bg-red-700 hover:text-white"><Trash2 size={17} aria-hidden /> মুছুন</button>}
          <button type="button" onClick={() => dialog.current?.close()} className="btn-sm btn-line">বাতিল</button>
          <button type="submit" className="btn-sm btn-brand"><Check size={18} aria-hidden /> জমা রাখুন</button>
        </div>
      </form>
    </dialog>
  );
}
