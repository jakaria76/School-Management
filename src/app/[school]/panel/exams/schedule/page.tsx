"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarPlus, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { FormNote, SetupList } from "@/components/panel/class-parts";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { examDates } from "@/components/panel/exam-routine";
import { chip, Star } from "@/components/panel/form-parts";
import { rowIconBrand, rowIconRed } from "@/components/panel/list-parts";
import { formatDate, num } from "@/lib/admin/data";
import { TODAY, WEEKDAYS, weekdayOf } from "@/lib/panel/data";
import { byTime, hasMarks, planSlots, slotClash, slotKey, slotLength, slotTime, type MainExam, type Slot } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";
import { roomLabel } from "@/lib/panel/timetable";
import { ask, tell } from "@/lib/i18n/lang";

type FormProps = { exam: MainExam; onClose: () => void; onSaved: (text: string) => void };

/** One paper. */
function SlotForm({ exam, slot, start, onClose, onSaved }: FormProps & { slot?: Slot; start: string }) {
  const panel = usePanel();
  const { slots, subjectsOf, rooms, saveExam } = panel;
  const own = slots.filter((s) => s.examId === exam.id);
  const free = (c: string) => subjectsOf(c).filter((x) => !own.some((s) => s.className === c && s.subject === x) || (slot?.className === c && slot.subject === x));
  const usual = own[0];
  const [form, setForm] = useState({ className: slot?.className ?? start, subject: slot?.subject ?? "", date: slot?.date ?? "", start: slot?.start ?? usual?.start ?? "10:00", end: slot?.end ?? usual?.end ?? "13:00", room: slot?.room ?? "" });
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const fixed = !!slot && hasMarks(panel, exam, slot.className, slot.subject);
  const submit = () => {
    const saved: Slot = { examId: exam.id, ...form, room: form.room || undefined };
    const was = slot && slotKey(slot);
    const problem = slotClash(own, saved, panel, was);
    if (problem) { setError(problem); return false; }
    saveExam(exam, [saved], was && was !== slotKey(saved) ? [was] : []);
    onSaved(`${saved.className} শ্রেণির ${saved.subject} পরীক্ষা ${formatDate(saved.date)} তারিখে রাখা হয়েছে।`);
    return true;
  };
  return (
    <Drawer title={slot ? "পরীক্ষার সময় বদলান" : "রুটিনে বিষয় যোগ করুন"} label="রুটিনে রাখুন" dirty={dirty} onSubmit={submit} onClose={onClose}>
      <FormNote>{exam.name}, {examDates(exam)}</FormNote>
      <label className="font-medium">শ্রেণি<Star /><select name="class" required disabled={fixed} value={form.className} onChange={(e) => set({ className: e.target.value, subject: "" })} className="field disabled:bg-slate-100"><option value="" disabled>বাছাই করুন</option>{exam.classes.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="font-medium">বিষয়<Star /><select name="subject" required disabled={fixed} value={form.subject} onChange={(e) => set({ subject: e.target.value })} className="field disabled:bg-slate-100"><option value="" disabled>{form.className && !free(form.className).length ? "সব বিষয় রুটিনে আছে" : "বাছাই করুন"}</option>{free(form.className).map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="font-medium sm:col-span-2">তারিখ<Star /><input name="date" type="date" required min={exam.from} max={exam.to} value={form.date} onChange={(e) => set({ date: e.target.value })} className="field" /></label>
      <label className="font-medium">শুরু<Star /><input name="start" type="time" required value={form.start} onChange={(e) => set({ start: e.target.value })} className="field" /></label>
      <label className="font-medium">শেষ<Star /><input name="end" type="time" required value={form.end} onChange={(e) => set({ end: e.target.value })} className="field" /></label>
      <label className="font-medium sm:col-span-2">রুম<select name="room" value={form.room} onChange={(e) => set({ room: e.target.value })} className="field"><option value="">যার যার নিজের শ্রেণিকক্ষ</option>{rooms.map((r) => <option key={r.name} value={r.name}>{roomLabel(r.name)}{r.seats && `, ${num(r.seats)} সিট`}</option>)}</select></label>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

/** A whole timetable at once, a paper a day. */
function PlanForm({ exam, onClose, onSaved }: FormProps) {
  const { slots, subjectsOf, week, holidays, saveExam } = usePanel();
  const [form, setForm] = useState({ from: exam.from, start: "10:00", end: "13:00", gap: "0" });
  const [chosen, setChosen] = useState(exam.classes);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const plan = form.from ? planSlots({ exam: exam.id, classes: chosen, subjectsOf, from: form.from, start: form.start, end: form.end, gap: Number(form.gap), calendar: { week, holidays } }) : [];
  const last = plan.reduce((d, s) => (s.date > d ? s.date : d), "");
  const old = slots.filter((s) => s.examId === exam.id && chosen.includes(s.className));
  const fail = (text: string) => { setError(text); return false; };
  const submit = () => {
    if (!chosen.length) return fail("অন্তত একটি শ্রেণি বাছাই করুন।");
    if (form.end <= form.start) return fail("শেষের সময় শুরুর পরে হতে হবে।");
    if (old.length && !ask(`বাছাই করা শ্রেণিগুলোর আগের রুটিন বাদ যাবে, নতুনটি বসবে। করবেন?`)) return false;
    const kept = slots.filter((s) => s.examId === exam.id && !chosen.includes(s.className)).map((s) => s.date);
    const dates = [...plan.map((s) => s.date), ...kept].sort();
    // The exam runs from its first paper to its last.
    saveExam({ ...exam, from: dates[0], to: dates[dates.length - 1] }, plan, old.map(slotKey));
    onSaved(`${num(chosen.length)}টি শ্রেণির রুটিন তৈরি হয়েছে। শেষ পরীক্ষা ${formatDate(last)}।`);
    return true;
  };
  return (
    <Drawer title="রুটিন তৈরি করুন" label="রুটিন তৈরি করুন" dirty={dirty} onSubmit={submit} onClose={onClose}>
      <FormNote>প্রতিটি শ্রেণির সব বিষয় পরপর বসে যাবে, দিনে একটি করে। ছুটির দিন নিজে থেকে বাদ যাবে। পরে যেকোনোটি আলাদা করে বদলানো যাবে।</FormNote>
      <label className="font-medium sm:col-span-2">প্রথম পরীক্ষার তারিখ<Star /><input name="from" type="date" required value={form.from} onChange={(e) => set({ from: e.target.value })} className="field" /></label>
      <label className="font-medium">শুরু<Star /><input name="start" type="time" required value={form.start} onChange={(e) => set({ start: e.target.value })} className="field" /></label>
      <label className="font-medium">শেষ<Star /><input name="end" type="time" required value={form.end} onChange={(e) => set({ end: e.target.value })} className="field" /></label>
      <label className="font-medium sm:col-span-2">দুই পরীক্ষার মাঝে<select name="gap" value={form.gap} onChange={(e) => set({ gap: e.target.value })} className="field"><option value="0">ফাঁকা নেই, প্রতিদিন পরীক্ষা</option><option value="1">এক দিন ফাঁকা</option><option value="2">দুই দিন ফাঁকা</option></select></label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 font-medium">যেসব শ্রেণির রুটিন হবে<Star /></legend>
        <div className="flex flex-wrap gap-2.5">{exam.classes.map((c) => <label key={c} className={chip}><input type="checkbox" name="class" value={c} checked={chosen.includes(c)} onChange={(e) => { setChosen(e.target.checked ? [...chosen, c] : chosen.filter((x) => x !== c)); setError(""); setDirty(true); }} className="size-5 accent-brand" /> {c}</label>)}</div>
      </fieldset>
      {last && <p role="status" className="rounded-md bg-brand-tint p-4 font-medium sm:col-span-2">শেষ পরীক্ষা হবে {formatDate(last)}, {WEEKDAYS[weekdayOf(last)]}।{(form.from !== exam.from || last !== exam.to) && " পরীক্ষার শুরু ও শেষের তারিখও এই অনুযায়ী বসবে।"}</p>}
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

/** Days down, classes across. */
function Grid({ rows, classes, onPick }: { rows: Slot[]; classes: string[]; onPick?: (s: Slot) => void }) {
  const dates = [...new Set(rows.map((s) => s.date))];
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead><tr className="bg-brand-tint"><th className="border border-line px-3 py-2.5 whitespace-nowrap">তারিখ</th>{classes.map((c) => <th key={c} className="border border-line px-2 py-2.5 whitespace-nowrap">{c}</th>)}</tr></thead>
      <tbody>
        {dates.map((d) => (
          <tr key={d} className="break-inside-avoid">
            <th className="border border-line px-3 py-2 font-semibold whitespace-nowrap">{formatDate(d)}<span className="block font-normal text-muted">{WEEKDAYS[weekdayOf(d)]}</span></th>
            {classes.map((c) => <td key={c} className="border border-line p-1">{rows.filter((s) => s.date === d && s.className === c).map((s) => {
              const text = <><span className="block font-semibold">{s.subject}</span><span className="block text-xs text-muted">{slotTime(s)}</span></>;
              return onPick ? <button key={s.subject} type="button" onClick={() => onPick(s)} aria-label={`${c}, ${s.subject} বদলান`} className="block w-full min-w-24 rounded-sm p-1.5 text-left leading-snug hover:bg-brand-tint">{text}</button> : <span key={s.subject} className="block leading-snug">{text}</span>;
            })}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Schedule({ asked }: { asked: string }) {
  const panel = usePanel();
  const { exams, slots, saveExam } = panel;
  const [id, setId] = useState(asked);
  const [className, setClass] = useState("");
  const [form, setForm] = useState<{ slot?: Slot } | "plan" | null>(null);
  const [said, setSaid] = useState("");
  const exam = exams.find((e) => e.id === id) ?? exams.filter((e) => e.to >= TODAY).at(-1) ?? exams[0];
  if (!exam) return <div className="dash"><PageHead title="পরীক্ষার রুটিন" /><Card><Empty>আগে “পরীক্ষার তালিকা” থেকে একটি পরীক্ষা যোগ করুন।</Empty></Card></div>;
  const one = exam.classes.includes(className) ? className : "";
  const rows = slots.filter((s) => s.examId === exam.id && (!one || s.className === one)).sort((a, b) => byTime(a, b) || exam.classes.indexOf(a.className) - exam.classes.indexOf(b.className));
  const show = (next: typeof form) => { setSaid(""); setForm(next); };
  const remove = (s: Slot) => {
    if (hasMarks(panel, exam, s.className, s.subject)) return tell("এই বিষয়ের নম্বর জমা আছে, তাই মোছা যাবে না।");
    if (!ask(`রুটিন থেকে ${s.className} শ্রেণির ${s.subject} মুছবেন? এই পরীক্ষায় বিষয়টি আর থাকবে না।`)) return;
    saveExam(exam, [], [slotKey(s)]);
    setSaid(`${s.className} শ্রেণির ${s.subject} রুটিন থেকে মোছা হয়েছে।`);
  };
  return (
    <>
      <SetupList
        title="পরীক্ষার রুটিন" text={`${exam.name}, ${examDates(exam)}`} heading={`${exam.name}, রুটিন${one && `, ${one} শ্রেণি`}`} file="exam-routine"
        add={!exam.past && <>
          <button type="button" onClick={() => show({})} className="btn-sm btn-line"><Plus size={18} aria-hidden /> বিষয় যোগ করুন</button>
          <button type="button" onClick={() => show("plan")} className="btn-sm btn-brand"><CalendarPlus size={18} aria-hidden /> রুটিন তৈরি করুন</button>
        </>}
        lead={!exam.shown && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-400 bg-amber-50 p-4 text-amber-950">
            <p className="font-medium">এটি খসড়া। শিক্ষক ও শিক্ষার্থীরা এখনো দেখতে পাচ্ছেন না।</p>
            <button type="button" onClick={() => { saveExam({ ...exam, shown: true }); setSaid(`${exam.name} এখন সবাই দেখতে পাচ্ছেন।`); }} className="btn-sm btn-brand"><Eye size={18} aria-hidden /> সবাইকে দেখান</button>
          </div>
        )}
        filters={<>
          <select value={exam.id} onChange={(e) => { setId(e.target.value); setSaid(""); }} aria-label="পরীক্ষা" className="field mt-0 min-h-11 w-auto max-w-full">{exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          <select value={one} onChange={(e) => { setClass(e.target.value); setSaid(""); }} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto"><option value="">সব শ্রেণি একসাথে</option>{exam.classes.map((c) => <option key={c}>{c}</option>)}</select>
        </>}
        said={said} empty="এখনো রুটিন নেই। “রুটিন তৈরি করুন” চাপলে সব শ্রেণির রুটিন একবারে হয়ে যাবে।"
        rows={rows} keyOf={slotKey} wide={!one}
        view={one ? undefined : <div className="relative overflow-x-auto"><Grid rows={rows} classes={exam.classes} onPick={exam.past ? undefined : (slot) => show({ slot })} /></div>}
        paper={one ? undefined : <Grid rows={rows} classes={exam.classes} />}
        note={one || exam.past ? undefined : "কোনো ঘরে চাপলে সেই পরীক্ষার তারিখ, সময় ও রুম বদলানো যায়।"}
        columns={[
          { label: "তারিখ", cell: (s) => <span className="font-semibold">{formatDate(s.date)}, {WEEKDAYS[weekdayOf(s.date)]}</span>, text: (s) => `${formatDate(s.date)}, ${WEEKDAYS[weekdayOf(s.date)]}` },
          { label: "শ্রেণি", cell: (s) => s.className, text: (s) => s.className },
          { label: "বিষয়", cell: (s) => <span className="font-semibold">{s.subject}</span>, text: (s) => s.subject },
          { label: "সময়", cell: (s) => <>{slotTime(s)} <span className="text-muted">({slotLength(s)})</span></>, text: slotTime },
          { label: "রুম", cell: (s) => (s.room ? roomLabel(s.room) : "নিজের শ্রেণিকক্ষ"), text: (s) => (s.room ? roomLabel(s.room) : "নিজের শ্রেণিকক্ষ") },
        ]}
        actions={(s) => !exam.past && <>
          <button type="button" onClick={() => show({ slot: s })} aria-label={`${s.subject} বদলান`} title="বদলান" className={rowIconBrand}><Pencil size={17} /></button>
          <button type="button" onClick={() => remove(s)} aria-label={`${s.subject} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>
        </>}
      />
      {form === "plan" ? <PlanForm exam={exam} onClose={() => setForm(null)} onSaved={setSaid} /> : form && <SlotForm exam={exam} slot={form.slot} start={one} onClose={() => setForm(null)} onSaved={setSaid} />}
    </>
  );
}

function FromLink() {
  const asked = useSearchParams().get("exam") ?? "";
  return <Schedule key={asked} asked={asked} />;
}
export default function SchedulePage() {
  return <Suspense><FromLink /></Suspense>;
}
