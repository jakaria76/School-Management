"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { Filled, FormNote, SetupList } from "@/components/panel/class-parts";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { Star } from "@/components/panel/form-parts";
import { rowIconBrand, rowIconRed } from "@/components/panel/list-parts";
import { digits, num } from "@/lib/admin/data";
import { inSection, inUse, moveSection, roomOf, sameKey, sectionKey, sectionLabel, tidyName, type Section } from "@/lib/panel/classes";
import { SECTIONS } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { groupOf, roomLabel } from "@/lib/panel/timetable";
import { ask, tell } from "@/lib/i18n/lang";

function SectionForm({ section, className: start, onClose, onSaved }: { section?: Section; className: string; onClose: () => void; onSaved: (text: string) => void }) {
  const panel = usePanel();
  const { classes, sections, teachers, rooms, lessons, periods, students, madrasa, saveSection } = panel;
  const nextName = (c: string) => SECTIONS.find((s) => !sections.some((x) => x.className === c && x.name === s)) ?? "";
  const [form, setForm] = useState({ className: start, name: nextName(start), teacherId: "", room: "", ...section, ...(section && { teacherId: section.teacherId ?? "", room: section.room ?? "" }) });
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const fixed = !!section && (madrasa || inUse(panel, section.className, section.name) !== null);
  const own = teachers.filter((t) => t.classes.includes(form.className));
  const others = teachers.filter((t) => !own.includes(t));
  const elsewhere = sections.filter((s) => s.teacherId === form.teacherId && !!s.teacherId && s !== section);
  const count = section ? inSection(students, section).length : 0;
  const seats = roomOf(rooms, form.room)?.seats;

  const fail = (text: string) => { setError(text); return false; };
  const submit = () => {
    const name = tidyName(form.name);
    if (!name) return fail("শাখার নাম লিখুন।");
    if (sections.some((s) => s !== section && s.className === form.className && sameKey(s.name) === sameKey(name))) return fail(`${form.className} শ্রেণিতে ${name} শাখা আগে থেকেই আছে।`);
    const saved: Section = { className: form.className, name, teacherId: form.teacherId || undefined, room: form.room || undefined };
    if (section && sameKey(section.room ?? "") !== sameKey(form.room)) {
      const { problem } = moveSection(lessons, saved, section.room, teachers, periods);
      if (problem) return fail(`এই রুমে নেওয়া যাচ্ছে না। ${problem}`);
    }
    saveSection(saved, section);
    onSaved(section ? `${sectionLabel(saved)} এর তথ্য বদলানো হয়েছে।` : `${sectionLabel(saved)} যোগ হয়েছে।`);
    return true;
  };
  const option = (t: (typeof teachers)[number]) => <option key={t.id} value={t.id}>{t.name}{t.subject && `, ${t.subject}`}</option>;

  return (
    <Drawer title={section ? "শাখা বদলান" : "নতুন শাখা"} label={section ? "বদল সেভ করুন" : "শাখা যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <label className="font-medium">শ্রেণি<Star /><select name="class" required disabled={!!section} value={form.className} onChange={(e) => set({ className: e.target.value, name: nextName(e.target.value) })} className="field disabled:bg-slate-100"><option value="" disabled>বাছাই করুন</option>{classes.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="font-medium">শাখার নাম<Star /><input name="name" required maxLength={30} disabled={fixed} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="যেমন ক, গোলাপ, বিজ্ঞান" className="field disabled:bg-slate-100" /></label>
      {fixed && !madrasa && <FormNote>এই শাখায় শিক্ষার্থী বা রুটিন আছে, তাই নাম বদলানো যাবে না।</FormNote>}
      <label className="font-medium sm:col-span-2">শ্রেণি শিক্ষক
        <select name="teacher" value={form.teacherId} onChange={(e) => set({ teacherId: e.target.value })} className="field">
          <option value="">এখন ঠিক করব না</option>
          {own.length > 0 && <optgroup label="এই শ্রেণিতে পড়ান">{own.map(option)}</optgroup>}
          {others.length > 0 && <optgroup label={own.length ? "অন্য শিক্ষক" : "সব শিক্ষক"}>{others.map(option)}</optgroup>}
        </select>
      </label>
      {elsewhere.length > 0 && <FormNote>তিনি {elsewhere.map(sectionLabel).join(", ")} এরও শ্রেণি শিক্ষক।</FormNote>}
      {others.some((t) => t.id === form.teacherId) && form.className && <FormNote>সেভ করলে {form.className} শ্রেণিটি তাঁর পড়ানোর তালিকায় যোগ হবে।</FormNote>}
      <label className="font-medium sm:col-span-2">শ্রেণিকক্ষ
        <select name="room" value={form.room && (roomOf(rooms, form.room)?.name ?? "")} onChange={(e) => set({ room: e.target.value })} className="field">
          <option value="">এখন ঠিক করব না</option>
          {rooms.map((r) => {
            const home = sections.filter((s) => s !== section && s.room && sameKey(s.room) === sameKey(r.name));
            return <option key={r.name} value={r.name}>{[roomLabel(r.name), r.seats && `${num(r.seats)} সিট`, home.length && `${home.map(sectionLabel).join(", ")} এর রুম`].filter(Boolean).join(", ")}</option>;
          })}
        </select>
      </label>
      {!!seats && count > seats && <p role="status" className="-mt-2 rounded-md border border-amber-400 bg-amber-50 px-3 py-2 font-medium text-amber-900 sm:col-span-2">এই রুমে {num(seats)}টি সিট, কিন্তু শাখায় {num(count)} জন শিক্ষার্থী।</p>}
      <FormNote>{rooms.length ? "রুম বদলালে রুটিনেও এই শাখার ক্লাসগুলো নতুন রুমে চলে যাবে।" : "আগে “শ্রেণিকক্ষ” পাতা থেকে রুম যোগ করুন, তারপর এখানে বাছাই করা যাবে।"}</FormNote>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

function Sections({ asked }: { asked: string }) {
  const panel = usePanel();
  const { classes, sections, students, teachers, rooms, lessons, madrasa, removeSection, home } = panel;
  const [className, setClass] = useState(classes.includes(asked) ? asked : "");
  const [form, setForm] = useState<{ section?: Section } | null>(null);
  const [said, setSaid] = useState("");
  const rows = sections.filter((s) => !className || s.className === className).map((s) => {
    const people = inSection(students, s);
    return { s, people: people.length, girls: people.filter((p) => p.gender === "female").length, teacher: teachers.find((t) => t.id === s.teacherId), room: roomOf(rooms, s.room), weekly: lessons.filter((l) => groupOf(l) === sectionKey(s)).length };
  });
  const without = rows.filter((r) => !r.teacher).length;
  const query = (s: Section) => `?class=${encodeURIComponent(s.className)}&section=${encodeURIComponent(s.name)}`;
  return (
    <>
      <SetupList
        title="শাখা" text={`${num(rows.length)}টি শাখা${without ? `, ${num(without)}টিতে শ্রেণি শিক্ষক ঠিক করা হয়নি` : ""}`} file="sections"
        add={!madrasa && <button type="button" onClick={() => { setSaid(""); setForm({}); }} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন শাখা</button>}
        filters={<select value={className} onChange={(e) => { setClass(e.target.value); setSaid(""); }} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto"><option value="">সব শ্রেণি</option>{classes.map((c) => <option key={c}>{c}</option>)}</select>}
        note={madrasa ? "মাদ্রাসায় প্রতিটি শ্রেণিতে বালক ও বালিকা শাখা থাকে। শিক্ষার্থী ভর্তির সময় নিজে থেকে নিজের শাখায় যায়।" : undefined}
        said={said} empty="এখনো কোনো শাখা নেই। “নতুন শাখা” চেপে যোগ করুন।"
        rows={rows} keyOf={(r) => sectionKey(r.s)}
        columns={[
          { label: "শাখা", cell: (r) => <span className="font-semibold">{sectionLabel(r.s)}</span>, text: (r) => sectionLabel(r.s) },
          { label: "শ্রেণি শিক্ষক", cell: (r) => (r.teacher ? <Link href={`${home}/teachers/${r.teacher.id}`} className="inline-flex min-h-9 items-center text-brand hover:underline">{r.teacher.name}</Link> : <span className="text-muted">ঠিক করা হয়নি</span>), text: (r) => r.teacher?.name ?? "" },
          { label: "শ্রেণিকক্ষ", cell: (r) => (r.s.room ? roomLabel(r.s.room) : <span className="text-muted">ঠিক করা হয়নি</span>), text: (r) => (r.s.room ? digits(r.s.room) : "") },
          { label: "শিক্ষার্থী ও সিট", cell: (r) => <Filled value={r.people} of={r.room?.seats} unit="জন" />, text: (r) => (r.room?.seats ? `${num(r.people)} / ${num(r.room.seats)}` : num(r.people)) },
          ...(madrasa ? [] : [{ label: "ছেলে, মেয়ে", cell: (r: (typeof rows)[number]) => `${num(r.people - r.girls)}, ${num(r.girls)}`, text: (r: (typeof rows)[number]) => `${num(r.people - r.girls)}, ${num(r.girls)}`, className: "md:max-xl:hidden" }]),
          { label: "সপ্তাহে ক্লাস", cell: (r) => `${num(r.weekly)}টি`, text: (r) => num(r.weekly), className: "md:max-xl:hidden" },
        ]}
        actions={({ s }) => {
          const label = sectionLabel(s);
          return (
            <>
              <Link href={`${home}/students${query(s)}`} aria-label={`${label} এর শিক্ষার্থী`} title="শিক্ষার্থী দেখুন" className={rowIconBrand}><GraduationCap size={19} /></Link>
              <Link href={`${home}/teachers/timetable${query(s)}`} aria-label={`${label} এর রুটিন`} title="রুটিন" className={rowIconBrand}><CalendarDays size={18} /></Link>
              <button type="button" onClick={() => { setSaid(""); setForm({ section: s }); }} aria-label={`${label} বদলান`} title="বদলান" className={rowIconBrand}><Pencil size={17} /></button>
              {!madrasa && <button type="button" onClick={() => { const why = inUse(panel, s.className, s.name); if (why) return tell(why); if (!ask(`${label} শাখাটি মুছবেন?`)) return; removeSection(s); setSaid(`${label} মোছা হয়েছে।`); }} aria-label={`${label} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>}
            </>
          );
        }}
      />
      {form && <SectionForm section={form.section} className={className} onClose={() => setForm(null)} onSaved={setSaid} />}
    </>
  );
}

function FromLink() {
  const asked = useSearchParams().get("class") ?? "";
  return <Sections key={asked} asked={asked} />;
}

export default function SectionsPage() {
  return <Suspense><FromLink /></Suspense>;
}
