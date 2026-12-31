"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Chips, FormNote, SetupList } from "@/components/panel/class-parts";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { chip, Star } from "@/components/panel/form-parts";
import { rowIconBrand, rowIconRed } from "@/components/panel/list-parts";
import { num } from "@/lib/admin/data";
import { sameKey, subjectInUse, tidyName } from "@/lib/panel/classes";
import { usePanel } from "@/lib/panel/store";
import { ask, tell } from "@/lib/i18n/lang";

function SubjectForm({ subject: was, every, onClose, onSaved }: { subject?: string; every: string[]; onClose: () => void; onSaved: (text: string) => void }) {
  const panel = usePanel();
  const { classes, teachers, subjectsOf, saveSubjects } = panel;
  const before = classes.filter((c) => !!was && subjectsOf(c).includes(was));
  const [name, setName] = useState(was ?? "");
  const [chosen, setChosen] = useState(before);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const touched = () => { setDirty(true); setError(""); };
  const fixed = !!was && (teachers.some((t) => t.subject === was) || before.some((c) => subjectInUse(panel, c, was) !== null));

  const fail = (text: string) => { setError(text); return false; };
  const submit = () => {
    const clean = tidyName(name);
    if (!clean) return fail("বিষয়ের নাম লিখুন।");
    if (every.some((x) => x !== was && sameKey(x) === sameKey(clean))) return fail(`${clean} বিষয়টি আগে থেকেই আছে। তালিকা থেকে সেটি বদলান।`);
    if (!chosen.length) return fail("অন্তত একটি শ্রেণি বাছাই করুন।");
    const dropped = before.filter((c) => !chosen.includes(c));
    for (const c of dropped) {
      const why = subjectInUse(panel, c, was!) ?? (subjectsOf(c).length === 1 ? `${c} শ্রেণিতে আর কোনো বিষয় নেই। আগে সেখানে অন্য বিষয় যোগ করুন।` : null);
      if (why) return fail(why);
    }
    // A renamed subject keeps its place in each class's list.
    saveSubjects(Object.fromEntries(classes.filter((c) => chosen.includes(c) || dropped.includes(c)).map((c) => {
      const list = subjectsOf(c);
      if (!chosen.includes(c)) return [c, list.filter((x) => x !== was)];
      return [c, before.includes(c) ? list.map((x) => (x === was ? clean : x)) : [...list, clean]];
    })));
    onSaved(was ? `${clean} বিষয়ের তথ্য বদলানো হয়েছে।` : `${clean} বিষয় যোগ হয়েছে।`);
    return true;
  };

  return (
    <Drawer title={was ? "বিষয় বদলান" : "নতুন বিষয়"} label={was ? "বদল সেভ করুন" : "বিষয় যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <label className="font-medium sm:col-span-2">বিষয়ের নাম<Star /><input name="name" required maxLength={50} disabled={fixed} value={name} onChange={(e) => { setName(e.target.value); touched(); }} className="field disabled:bg-slate-100" /></label>
      {fixed && <FormNote>এই বিষয়ের শিক্ষক, রুটিন বা পরীক্ষার ফল আছে, তাই নাম বদলানো যাবে না।</FormNote>}
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 flex w-full flex-wrap items-center justify-between gap-2 font-medium"><span>যেসব শ্রেণিতে পড়ানো হবে<Star /></span><button type="button" onClick={() => { setChosen([...classes]); touched(); }} className="min-h-9 text-sm text-brand hover:underline">সব শ্রেণি বাছাই করুন</button></legend>
        <div className="flex flex-wrap gap-2.5">{classes.map((c) => <label key={c} className={chip}><input type="checkbox" name="class" value={c} checked={chosen.includes(c)} onChange={(e) => { setChosen(e.target.checked ? [...chosen, c] : chosen.filter((x) => x !== c)); touched(); }} className="size-5 accent-brand" /> {c}</label>)}</div>
      </fieldset>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

export default function Subjects() {
  const panel = usePanel();
  const { classes, teachers, lessons, small, subjectsOf, saveSubjects } = panel;
  const [className, setClass] = useState("");
  const [form, setForm] = useState<{ subject?: string } | null>(null);
  const [said, setSaid] = useState("");
  const every = [...new Set(classes.flatMap(subjectsOf))];
  const rows = every.filter((x) => !className || subjectsOf(className).includes(x)).map((name) => ({
    name,
    classes: classes.filter((c) => subjectsOf(c).includes(name)),
    // Those whose own subject it is first, then the others who take it in the routine.
    teachers: [...teachers.filter((t) => t.subject === name), ...teachers.filter((t) => t.subject !== name && lessons.some((l) => l.teacherId === t.id && l.subject === name))].map((t) => t.name),
    weekly: lessons.filter((l) => l.subject === name && (!className || l.className === className)).length,
  }));
  const remove = (r: (typeof rows)[number]) => {
    const why = r.classes.map((c) => subjectInUse(panel, c, r.name) ?? (subjectsOf(c).length === 1 ? `${c} শ্রেণিতে এটিই একমাত্র বিষয়।` : null)).find((x) => x !== null);
    if (why) return tell(why);
    if (!ask(`${r.name} বিষয়টি ${num(r.classes.length)}টি শ্রেণি থেকে বাদ যাবে। মুছবেন?`)) return;
    saveSubjects(Object.fromEntries(r.classes.map((c) => [c, subjectsOf(c).filter((x) => x !== r.name)])));
    setSaid(`${r.name} বিষয় মোছা হয়েছে।`);
  };
  return (
    <>
      <SetupList
        title="বিষয়" text={`${num(rows.length)}টি বিষয়`} file="subjects"
        add={<button type="button" onClick={() => { setSaid(""); setForm({}); }} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন বিষয়</button>}
        filters={<select value={className} onChange={(e) => { setClass(e.target.value); setSaid(""); }} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto"><option value="">সব শ্রেণি</option>{classes.map((c) => <option key={c}>{c}</option>)}</select>}
        note={small ? "এখানের বিষয়গুলো রুটিন ও ক্লাস টেস্টে বাছাই করা যায়।" : "এখানের বিষয়গুলো রুটিন, ক্লাস টেস্ট, শিক্ষকের ফরম ও শিক্ষার্থীর ফলে আসে।"}
        said={said} empty="এখনো কোনো বিষয় নেই।"
        rows={rows} keyOf={(r) => r.name}
        columns={[
          { label: "বিষয়", cell: (r) => <span className="font-semibold">{r.name}</span>, text: (r) => r.name },
          { label: "যেসব শ্রেণিতে", cell: (r) => (r.classes.length === classes.length ? "সব শ্রেণি" : <Chips items={r.classes} />), text: (r) => r.classes.join(", ") },
          // A kindergarten teacher has a class, not a subject.
          ...(small ? [] : [{ label: "শিক্ষক", cell: (r: (typeof rows)[number]) => (r.teachers.length ? <>{r.teachers.slice(0, 2).join(", ")}{r.teachers.length > 2 && ` ও আরও ${num(r.teachers.length - 2)} জন`}</> : <span className="text-muted">কেউ নেই</span>), text: (r: (typeof rows)[number]) => r.teachers.join(", ") }]),
          { label: "সপ্তাহে ক্লাস", cell: (r) => `${num(r.weekly)}টি`, text: (r) => num(r.weekly) },
        ]}
        actions={(r) => (
          <>
            <button type="button" onClick={() => { setSaid(""); setForm({ subject: r.name }); }} aria-label={`${r.name} বদলান`} title="বদলান" className={rowIconBrand}><Pencil size={17} /></button>
            <button type="button" onClick={() => remove(r)} aria-label={`${r.name} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>
          </>
        )}
      />
      {form && <SubjectForm subject={form.subject} every={every} onClose={() => setForm(null)} onSaved={setSaid} />}
    </>
  );
}
