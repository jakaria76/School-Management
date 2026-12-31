"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { Chips, FormNote, SetupList } from "@/components/panel/class-parts";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { chip, Star } from "@/components/panel/form-parts";
import { rowIconBrand, rowIconRed } from "@/components/panel/list-parts";
import { num } from "@/lib/admin/data";
import { inUse, sameKey, subjectInUse, tidyName } from "@/lib/panel/classes";
import { classLabel, SECTIONS } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask, tell } from "@/lib/i18n/lang";

function ClassForm({ name: was, onClose, onSaved }: { name?: string; onClose: () => void; onSaved: (text: string) => void }) {
  const panel = usePanel();
  const { classes, sections, teachers, madrasa, subjectsOf, saveClasses } = panel;
  const every = [...new Set(classes.flatMap(subjectsOf))];
  const at = was ? classes.indexOf(was) : classes.length;
  const [name, setName] = useState(was ?? "");
  const [after, setAfter] = useState(classes[at - 1] ?? "");
  const [chosen, setChosen] = useState(was ? subjectsOf(was) : []);
  const [count, setCount] = useState("1");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const touched = () => { setDirty(true); setError(""); };
  // Records are kept under the name, so it can change only while there are none.
  const fixed = !!was && (inUse(panel, was) !== null || teachers.some((t) => t.classes.includes(was)) || sections.some((s) => s.className === was));

  const fail = (text: string) => { setError(text); return false; };
  const submit = () => {
    const clean = tidyName(name).replace(/ শ্রেণি$/, (end) => (sameKey(name) === sameKey("শিশু শ্রেণি") ? end : ""));
    if (!clean) return fail("শ্রেণির নাম লিখুন।");
    if (classes.some((c) => c !== was && sameKey(c) === sameKey(clean))) return fail(`${clean} নামে শ্রেণি আগে থেকেই আছে।`);
    if (!chosen.length) return fail("অন্তত একটি বিষয় বাছাই করুন।");
    const stuck = was && subjectsOf(was).filter((x) => !chosen.includes(x)).map((x) => subjectInUse(panel, was, x)).find((x) => x !== null);
    if (stuck) return fail(stuck);
    const rest = classes.filter((c) => c !== was);
    const place = rest.indexOf(after) + 1;
    const list = [...rest.slice(0, place), clean, ...rest.slice(place)];
    saveClasses(list, { [clean]: chosen }, was || madrasa ? [] : SECTIONS.slice(0, Number(count)).map((s) => ({ className: clean, name: s })));
    onSaved(was ? `${classLabel(clean)} এর তথ্য বদলানো হয়েছে।` : `${classLabel(clean)} যোগ হয়েছে।`);
    return true;
  };

  return (
    <Drawer title={was ? "শ্রেণি বদলান" : "নতুন শ্রেণি"} label={was ? "বদল সেভ করুন" : "শ্রেণি যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <label className="font-medium">শ্রেণির নাম<Star /><input name="name" required maxLength={40} disabled={fixed} value={name} onChange={(e) => { setName(e.target.value); touched(); }} placeholder="যেমন একাদশ" className="field disabled:bg-slate-100" /></label>
      <label className="font-medium">কোন শ্রেণির পরে<select name="after" value={after} onChange={(e) => { setAfter(e.target.value); touched(); }} className="field"><option value="">সবার আগে</option>{classes.filter((c) => c !== was).map((c) => <option key={c}>{c}</option>)}</select></label>
      {fixed && <FormNote>এই শ্রেণির শাখা, শিক্ষক বা পরীক্ষার তথ্য জমা আছে, তাই নাম বদলানো যাবে না।</FormNote>}
      {!was && (madrasa ? <FormNote>বালক ও বালিকা শাখা নিজে থেকে তৈরি হবে।</FormNote> : (
        <label className="font-medium">কয়টি শাখা<select name="count" value={count} onChange={(e) => { setCount(e.target.value); touched(); }} className="field">{SECTIONS.map((s, i) => <option key={s} value={i + 1}>{num(i + 1)}টি ({SECTIONS.slice(0, i + 1).join(", ")})</option>)}</select></label>
      ))}
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 font-medium">যেসব বিষয় পড়ানো হবে<Star /></legend>
        <div className="flex flex-wrap gap-2.5">{every.map((x) => <label key={x} className={chip}><input type="checkbox" name="subject" value={x} checked={chosen.includes(x)} onChange={(e) => { setChosen(e.target.checked ? [...chosen, x] : chosen.filter((c) => c !== x)); touched(); }} className="size-5 accent-brand" /> {x}</label>)}</div>
        <p className="mt-2 text-sm text-muted">তালিকায় নেই এমন বিষয় “বিষয়” পাতা থেকে যোগ করা যায়।</p>
      </fieldset>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

export default function Classes() {
  const panel = usePanel();
  const { classes, sections, students, teachers, subjectsOf, removeClass, home } = panel;
  const [form, setForm] = useState<{ name?: string } | null>(null);
  const [said, setSaid] = useState("");
  const rows = classes.map((name) => {
    const people = students.filter((s) => s.className === name);
    return { name, people, girls: people.filter((s) => s.gender === "female").length, sections: sections.filter((s) => s.className === name), subjects: subjectsOf(name), teachers: teachers.filter((t) => t.classes.includes(name)).length };
  });
  const link = (to: string, name: string) => `${home}/${to}?class=${encodeURIComponent(name)}`;
  return (
    <>
      <SetupList
        title="শ্রেণির তালিকা" text={`${num(classes.length)}টি শ্রেণি, ${num(sections.length)}টি শাখা, ${num(students.length)} জন শিক্ষার্থী`} file="classes"
        add={<button type="button" onClick={() => { setSaid(""); setForm({}); }} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন শ্রেণি</button>}
        said={said} empty="এখনো কোনো শ্রেণি নেই।"
        rows={rows} keyOf={(r) => r.name}
        columns={[
          { label: "শ্রেণি", cell: (r) => <span className="font-semibold">{classLabel(r.name)}</span>, text: (r) => r.name },
          { label: "শাখা", cell: (r) => (r.sections.length ? <Link href={link("classes/sections", r.name)} aria-label={`${classLabel(r.name)} এর শাখা`} className="inline-flex min-h-9 items-center text-brand hover:underline">{r.sections.map((s) => s.name).join(", ")}</Link> : "নেই"), text: (r) => r.sections.map((s) => s.name).join(", ") },
          { label: "শিক্ষার্থী", cell: (r) => <><span className="font-semibold">{num(r.people.length)} জন</span>{r.people.length > 0 && <span className="block text-sm text-muted">ছেলে {num(r.people.length - r.girls)}, মেয়ে {num(r.girls)}</span>}</>, text: (r) => String(r.people.length) },
          { label: "শিক্ষক", cell: (r) => `${num(r.teachers)} জন`, text: (r) => String(r.teachers) },
          { label: "বিষয়", cell: (r) => <Chips items={r.subjects} />, text: (r) => r.subjects.join(", ") },
        ]}
        actions={(r) => {
          const why = inUse(panel, r.name);
          return (
            <>
              <Link href={link("students", r.name)} aria-label={`${classLabel(r.name)} এর শিক্ষার্থী`} title="শিক্ষার্থী দেখুন" className={rowIconBrand}><GraduationCap size={19} /></Link>
              <button type="button" onClick={() => { setSaid(""); setForm({ name: r.name }); }} aria-label={`${classLabel(r.name)} বদলান`} title="বদলান" className={rowIconBrand}><Pencil size={17} /></button>
              <button type="button" onClick={() => { if (why) return tell(why); if (!ask(`${classLabel(r.name)} ও এর শাখাগুলো মুছে যাবে। মুছবেন?`)) return; removeClass(r.name); setSaid(`${classLabel(r.name)} মোছা হয়েছে।`); }} aria-label={`${classLabel(r.name)} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>
            </>
          );
        }}
      />
      {form && <ClassForm name={form.name} onClose={() => setForm(null)} onSaved={setSaid} />}
    </>
  );
}
