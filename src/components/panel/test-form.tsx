"use client";

import { useState } from "react";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { Star, western } from "@/components/panel/form-parts";
import { formatDate, num } from "@/lib/admin/data";
import { addDays, closedDay } from "@/lib/panel/attendance";
import { testStats, type ClassTest } from "@/lib/panel/class-test";
import { TODAY, YEAR, type Group } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

const LAST = addDays(TODAY, 365);

/** For a new class test, or for changing one. The head also chooses who takes it. */
export function TestForm({ test, groups, head, start, onClose, onSaved }: { test?: ClassTest; groups: Group[]; head: boolean; start?: string; onClose: () => void; onSaved: (t: ClassTest) => void }) {
  const panel = usePanel();
  const { subjectsOf: taughtIn, small, me, teachers, lessons, saveTest } = panel;
  const subjectsOf = (group?: Group) => (group ? [...new Set([...taughtIn(group.className), ...(head || small ? [] : [me.subject]), ...(test ? [test.subject] : [])])] : []);
  const takes = (group: Group, subject: string) =>
    lessons.find((l) => l.className === group.className && l.section === group.section && l.subject === subject)?.teacherId
      ?? teachers.find((t) => t.classes.includes(group.className) && t.subject === (small ? group.className : subject))?.id ?? ""; // a kindergarten teacher has a class, not a subject
  const usual = (key: string) => {
    const group = groups.find((g) => g.key === key);
    const subject = !group ? "" : head || small ? "" : me.subject;
    return { group: key, subject, teacherId: head ? "" : me.id };
  };
  const [form, setForm] = useState(() => test
    ? { group: `${test.className}-${test.section}`, subject: test.subject, teacherId: test.teacherId, title: test.title, date: test.date, full: String(test.full), topics: test.topics }
    : { ...usual(start ?? (groups.length === 1 ? groups[0].key : "")), title: "", date: "", full: small ? "10" : "20", topics: "" });
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const group = groups.find((g) => g.key === form.group);
  const marked = !!test && Object.keys(test.marks).length > 0;
  const high = test ? (testStats(test).high ?? 0) : 0;

  const submit = () => {
    const full = Number(western(form.full));
    const closed = closedDay(panel, form.date);
    const wrong = !form.title.trim() ? "টেস্টের নাম লিখুন।"
      : closed ? `${formatDate(form.date)} ${closed.holiday ?? "সাপ্তাহিক ছুটি"}। অন্য দিন দিন।`
        : !Number.isInteger(full) || full < 1 || full > 100 ? "পূর্ণমান ১ থেকে ১০০ এর মধ্যে দিন।"
          : full < high ? `একজন ${num(high)} পেয়েছে। পূর্ণমান এর কম হতে পারে না।`
            : marked && form.date > TODAY ? "নম্বর দেওয়া হয়ে গেছে। সামনের তারিখ দেওয়া যাবে না।" : "";
    if (wrong || !group) { setError(wrong); return false; }
    const saved: ClassTest = {
      id: test?.id ?? crypto.randomUUID(), marks: test?.marks ?? {}, published: test?.published, byHead: test ? test.byHead : head || undefined,
      title: form.title.trim(), className: group.className, section: group.section, subject: form.subject, date: form.date, full, topics: form.topics.trim(), teacherId: form.teacherId,
    };
    saveTest(saved);
    onSaved(saved);
    return true;
  };
  // Those who teach the class come first.
  const choices = group ? [...teachers.filter((t) => t.classes.includes(group.className)), ...teachers.filter((t) => !t.classes.includes(group.className))] : teachers;

  return (
    <Drawer title={test ? "ক্লাস টেস্ট বদলান" : "নতুন ক্লাস টেস্ট"} label={test ? "বদল সেভ করুন" : "টেস্ট যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <label className="font-medium">শ্রেণি<Star />
        <select name="group" required disabled={marked} value={form.group} onChange={(e) => set(usual(e.target.value))} className="field disabled:bg-slate-100">
          <option value="" disabled>বাছাই করুন</option>
          {groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
        </select>
        {marked && <span className="mt-1 block text-sm font-normal text-muted">নম্বর দেওয়ার পর শ্রেণি বদলানো যায় না।</span>}
      </label>
      <label className="font-medium">বিষয়<Star />
        <select name="subject" required disabled={!group} value={form.subject} onChange={(e) => set({ subject: e.target.value, ...(head && group && { teacherId: takes(group, e.target.value) }) })} className="field disabled:bg-slate-100">
          <option value="" disabled>{group ? "বাছাই করুন" : "আগে শ্রেণি বাছাই করুন"}</option>
          {subjectsOf(group).map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      {head && (
        <label className="font-medium sm:col-span-2">কোন শিক্ষক নেবেন<Star />
          <select name="teacher" required value={form.teacherId} onChange={(e) => set({ teacherId: e.target.value })} className="field">
            <option value="" disabled>বাছাই করুন</option>
            {choices.map((t) => <option key={t.id} value={t.id}>{t.name}{t.subject && `, ${t.subject}`}</option>)}
          </select>
          <span className="mt-1 block text-sm font-normal text-muted">টেস্টটি এই শিক্ষকের প্যানেলে যাবে। নম্বর আপনিও দিতে পারবেন।</span>
        </label>
      )}
      <label className="font-medium sm:col-span-2">টেস্টের নাম<Star /><input name="title" required maxLength={80} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="যেমন: ক্লাস টেস্ট ১" className="field" /></label>
      <label className="font-medium">তারিখ<Star /><input name="date" type="date" required min={`${YEAR[0]}-01`} max={LAST} value={form.date} onChange={(e) => set({ date: e.target.value })} className="field" /></label>
      <label className="font-medium">পূর্ণমান<Star /><input name="full" required inputMode="numeric" maxLength={3} value={form.full} onChange={(e) => set({ full: e.target.value })} className="field" /></label>
      <label className="font-medium sm:col-span-2">কী কী থেকে আসবে<textarea name="topics" rows={4} maxLength={600} value={form.topics} onChange={(e) => set({ topics: e.target.value })} className="field py-3" /><span className="mt-1 block text-sm font-normal text-muted">শিক্ষার্থীরা টেস্টের আগেই এটি দেখতে পাবে।</span></label>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}
