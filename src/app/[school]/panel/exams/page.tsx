"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { Chips, FormNote, SetupList } from "@/components/panel/class-parts";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { examDates } from "@/components/panel/exam-routine";
import { chip, Star, western } from "@/components/panel/form-parts";
import { rowIconBrand, rowIconRed } from "@/components/panel/list-parts";
import { digits, formatDate, num } from "@/lib/admin/data";
import { addDays } from "@/lib/panel/attendance";
import { sameKey, tidyName } from "@/lib/panel/classes";
import { isGraded, TODAY, YEAR } from "@/lib/panel/data";
import { EXAM_STATES, examProgress, hasMarks, type MainExam } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";
import { ask, tell } from "@/lib/i18n/lang";

const NAMES = ["প্রথম সাময়িক পরীক্ষা", "দ্বিতীয় সাময়িক পরীক্ষা", "অর্ধবার্ষিক পরীক্ষা", "বার্ষিক পরীক্ষা", "নির্বাচনী পরীক্ষা", "মডেল টেস্ট", "মাসিক পরীক্ষা"];

function ExamForm({ exam, onClose, onSaved }: { exam?: MainExam; onClose: () => void; onSaved: (text: string) => void }) {
  const panel = usePanel();
  const { classes, small, exams, slots, saveExam } = panel;
  const open = classes.filter((c) => small || isGraded(c));
  const [form, setForm] = useState({ name: exam?.name ?? "", from: exam?.from ?? "", to: exam?.to ?? "", full: digits(String(exam?.full ?? (small ? 50 : 100))), pass: digits(String(exam?.pass ?? (small ? 17 : 33))), shown: exam?.shown ?? false });
  const [chosen, setChosen] = useState(exam?.classes ?? open);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const marked = !!exam && hasMarks(panel, exam);

  const fail = (text: string) => { setError(text); return false; };
  const submit = () => {
    const name = tidyName(form.name);
    const [full, pass] = [form.full, form.pass].map((v) => Number(western(v).trim()));
    if (!name) return fail("পরীক্ষার নাম লিখুন।");
    if (exams.some((e) => e.id !== exam?.id && sameKey(e.name) === sameKey(name))) return fail(`${name} নামে পরীক্ষা আগে থেকেই আছে। সাল বা মাস যোগ করে আলাদা নাম দিন।`);
    if (form.to < form.from) return fail("শেষের তারিখ শুরুর আগে হতে পারে না।");
    if (!Number.isInteger(full) || full < 5 || full > 200) return fail("পূর্ণমান ৫ থেকে ২০০ এর মধ্যে দিন।");
    if (!Number.isInteger(pass) || pass < 1 || pass > full) return fail("পাস নম্বর ১ থেকে পূর্ণমানের মধ্যে দিন।");
    if (!chosen.length) return fail("অন্তত একটি শ্রেণি বাছাই করুন।");
    const held = exam?.classes.find((c) => !chosen.includes(c) && hasMarks(panel, exam, c));
    if (held) return fail(`${held} শ্রেণির নম্বর জমা আছে, তাই বাদ দেওয়া যাবে না।`);
    const outside = slots.find((s) => s.examId === exam?.id && chosen.includes(s.className) && (s.date < form.from || s.date > form.to));
    if (outside) return fail(`রুটিনে ${formatDate(outside.date)} তারিখে ${outside.className} শ্রেণির ${outside.subject} পরীক্ষা আছে। আগে রুটিন বদলান।`);
    saveExam({ id: exam?.id ?? crypto.randomUUID(), name, from: form.from, to: form.to, full, pass, shown: form.shown, classes: classes.filter((c) => chosen.includes(c)) });
    onSaved(exam ? `${name} এর তথ্য বদলানো হয়েছে।` : `${name} যোগ হয়েছে। এবার ক্যালেন্ডার চিহ্নে চেপে রুটিন তৈরি করুন।`);
    return true;
  };

  return (
    <Drawer title={exam ? "পরীক্ষা বদলান" : "নতুন পরীক্ষা"} label={exam ? "বদল সেভ করুন" : "পরীক্ষা যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <label className="font-medium sm:col-span-2">পরীক্ষার নাম<Star /><input name="name" required maxLength={60} list="exam-names" autoComplete="off" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="যেমন প্রথম সাময়িক পরীক্ষা ২০২৭" className="field" /><datalist id="exam-names">{NAMES.map((n) => <option key={n} value={n} />)}</datalist></label>
      <label className="font-medium">শুরুর তারিখ<Star /><input name="from" type="date" required min={`${YEAR[0]}-01`} max={addDays(TODAY, 730)} value={form.from} onChange={(e) => set({ from: e.target.value, to: form.to < e.target.value ? e.target.value : form.to })} className="field" /></label>
      <label className="font-medium">শেষের তারিখ<Star /><input name="to" type="date" required min={form.from || `${YEAR[0]}-01`} max={addDays(TODAY, 730)} value={form.to} onChange={(e) => set({ to: e.target.value })} className="field" /></label>
      <label className="font-medium">প্রতি বিষয়ে পূর্ণমান<Star /><input name="full" required inputMode="numeric" maxLength={3} disabled={marked} value={form.full} onChange={(e) => set({ full: e.target.value })} className="field disabled:bg-slate-100" /></label>
      <label className="font-medium">পাস নম্বর<Star /><input name="pass" required inputMode="numeric" maxLength={3} disabled={marked} value={form.pass} onChange={(e) => set({ pass: e.target.value })} className="field disabled:bg-slate-100" /></label>
      {marked && <FormNote>নম্বর দেওয়া শুরু হয়েছে, তাই পূর্ণমান ও পাস নম্বর বদলানো যাবে না।</FormNote>}
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 font-medium">যেসব শ্রেণি পরীক্ষা দেবে<Star /></legend>
        <div className="flex flex-wrap gap-2.5">{open.map((c) => <label key={c} className={chip}><input type="checkbox" name="class" value={c} checked={chosen.includes(c)} onChange={(e) => { setChosen(e.target.checked ? [...chosen, c] : chosen.filter((x) => x !== c)); setError(""); setDirty(true); }} className="size-5 accent-brand" /> {c}</label>)}</div>
      </fieldset>
      <label className="flex items-start gap-3 rounded-md bg-brand-tint p-4 sm:col-span-2"><input type="checkbox" name="shown" checked={form.shown} onChange={(e) => set({ shown: e.target.checked })} className="mt-1 size-5 shrink-0 accent-brand" /><span><span className="block font-medium">শিক্ষক ও শিক্ষার্থীদের দেখান</span><span className="text-sm text-muted">টিক না দিলে খসড়া থাকবে, শুধু আপনি দেখবেন। রুটিন তৈরির পরেও দেখাতে পারবেন।</span></span></label>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

export default function Exams() {
  const panel = usePanel();
  const { exams, small, classes, removeExam, home } = panel;
  const [form, setForm] = useState<{ exam?: MainExam } | null>(null);
  const [said, setSaid] = useState("");
  const rows = exams.map((exam) => ({ exam, ...examProgress(panel, exam) }));
  const sitting = classes.filter((c) => small || isGraded(c)).length;
  return (
    <>
      <SetupList
        title="পরীক্ষার তালিকা" text={`${num(exams.length)}টি পরীক্ষা`} file="exams"
        add={<button type="button" onClick={() => { setSaid(""); setForm({}); }} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন পরীক্ষা</button>}
        said={said} empty="এখনো কোনো পরীক্ষা নেই। “নতুন পরীক্ষা” চেপে যোগ করুন।"
        rows={rows} keyOf={(r) => r.exam.id}
        columns={[
          { label: "পরীক্ষা", cell: ({ exam }) => <span className="font-semibold">{exam.name}</span>, text: ({ exam }) => exam.name },
          { label: "তারিখ", cell: ({ exam }) => examDates(exam), text: ({ exam }) => examDates(exam) },
          { label: "শ্রেণি", cell: ({ exam }) => (exam.classes.length === sitting ? "সব শ্রেণি" : <Chips items={exam.classes} />), text: ({ exam }) => exam.classes.join(", ") },
          { label: "পূর্ণমান", cell: ({ exam }) => <>{num(exam.full)} <span className="text-sm text-muted">(পাস {num(exam.pass)})</span></>, text: ({ exam }) => num(exam.full) },
          { label: "অবস্থা", cell: ({ state }) => <span className={`inline-block rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap ${EXAM_STATES[state][1]}`}>{EXAM_STATES[state][0]}</span>, text: ({ state }) => EXAM_STATES[state][0] },
          { label: "ফল প্রকাশ", cell: ({ papers, done, waiting }) => <span className="leading-snug">{num(papers)}টির মধ্যে {num(done)}টি{waiting > 0 && <span className="block text-sm text-amber-900">{num(waiting)}টি অনুমোদনের অপেক্ষায়</span>}</span>, text: ({ papers, done }) => `${num(done)} / ${num(papers)}` },
        ]}
        note="ফল প্রকাশের হিসাব প্রতিটি শাখার প্রতিটি বিষয় আলাদা ধরে।"
        actions={({ exam }) => (
          <>
            <Link href={`${home}/exams/schedule?exam=${exam.id}`} aria-label={`${exam.name} এর রুটিন`} title="রুটিন" className={rowIconBrand}><CalendarDays size={18} /></Link>
            <Link href={`${home}/exams/results?exam=${exam.id}`} aria-label={`${exam.name} এর ফল`} title="ফল" className={rowIconBrand}><Trophy size={18} /></Link>
            {!exam.past && <button type="button" onClick={() => { setSaid(""); setForm({ exam }); }} aria-label={`${exam.name} বদলান`} title="বদলান" className={rowIconBrand}><Pencil size={17} /></button>}
            <button type="button" onClick={() => { if (hasMarks(panel, exam)) return tell("এই পরীক্ষার নম্বর জমা আছে, তাই মোছা যাবে না।"); if (!ask(`${exam.name} ও এর রুটিন মুছে যাবে। মুছবেন?`)) return; removeExam(exam.id); setSaid(`${exam.name} মোছা হয়েছে।`); }} aria-label={`${exam.name} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>
          </>
        )}
      />
      {form && <ExamForm exam={form.exam} onClose={() => setForm(null)} onSaved={setSaid} />}
    </>
  );
}
