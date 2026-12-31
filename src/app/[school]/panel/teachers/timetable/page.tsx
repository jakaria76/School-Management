"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CircleCheck, FileSpreadsheet, Plus, Printer } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { LessonForm } from "@/components/panel/lesson-form";
import { download, usePrinting } from "@/components/panel/list-parts";
import { PrintHead } from "@/components/panel/record-parts";
import { TimetableGrid, TimetablePaper } from "@/components/panel/timetable-grid";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { num } from "@/lib/admin/data";
import { classLabel, WEEKDAYS } from "@/lib/panel/data";
import { sectionNames } from "@/lib/panel/classes";
import { usePanel } from "@/lib/panel/store";
import type { Lesson } from "@/lib/panel/timetable";

function Timetable({ asked, group }: { asked: string; group: { className: string; section: string } }) {
  const { teachers, classes, sections: allSections, madrasa, week, periods, lessons, school, campus } = usePanel();
  const [by, setBy] = useState<"teacher" | "class">(group.className ? "class" : "teacher");
  const [teacherId, setTeacher] = useState(asked);
  const [className, setClass] = useState(classes.includes(group.className) ? group.className : classes[0]);
  const [chosenSection, setSection] = useState(group.section);
  const [form, setForm] = useState<{ lesson?: Lesson; start?: Partial<Lesson> } | null>(null);
  const [said, setSaid] = useState("");
  const [printing, print] = usePrinting();

  // The head teaches least, so the page opens at the next teacher.
  const teacher = teachers.find((t) => t.id === teacherId) ?? teachers[1] ?? teachers[0];
  const sections = sectionNames(allSections, className);
  const section = sections.includes(chosenSection) ? chosenSection : sections[0];
  const shown = by === "teacher" ? lessons.filter((l) => l.teacherId === teacher.id) : lessons.filter((l) => l.className === className && l.section === section);
  const title = by === "teacher" ? teacher.name : `${classLabel(className)} (${section})`;
  const start: Partial<Lesson> = by === "teacher" ? { teacherId: teacher.id } : { className, section };
  const slots = week.length * periods.length;

  const exportFile = () => {
    const order = [...shown].sort((a, b) => week.indexOf(a.day) - week.indexOf(b.day) || a.period - b.period);
    download(`routine-${school.slug}-${campus.id}.csv`, [["দিন", "সময়", "শ্রেণি", "শাখা", "বিষয়", "শিক্ষক", "রুম"], ...order.map((l) => [WEEKDAYS[l.day], periods[l.period], l.className, l.section, l.subject, teachers.find((t) => t.id === l.teacherId)?.name ?? "", l.room])]);
  };

  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title="শিক্ষকের রুটিন" text="এখানে যা বদলাবেন, শিক্ষক ও শিক্ষার্থীর প্যানেলেও তা বদলে যাবে।">
          <button type="button" onClick={() => { setSaid(""); setForm({ start }); }} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> ক্লাস যোগ করুন</button>
        </PageHead>
        <section className="rounded-md border border-line bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
            <div role="group" aria-label="কীভাবে দেখবেন" className="flex rounded-md border border-slate-400 p-0.5 max-sm:w-full">
              {([["teacher", "শিক্ষক অনুযায়ী"], ["class", "শ্রেণি অনুযায়ী"]] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={by === key} onClick={() => setBy(key)} className={`min-h-10 rounded-[calc(var(--radius-md)-3px)] px-3.5 font-medium transition-colors max-sm:flex-1 ${by === key ? "bg-brand text-white" : "hover:bg-brand-tint"}`}>{label}</button>)}
            </div>
            {by === "teacher" ? (
              <select value={teacher.id} onChange={(e) => { setTeacher(e.target.value); setSaid(""); }} aria-label="শিক্ষক" className="field mt-0 min-h-11 max-w-sm flex-1 basis-56">{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}{t.subject && `, ${t.subject}`}</option>)}</select>
            ) : (
              <>
                <select value={className} onChange={(e) => { setClass(e.target.value); setSaid(""); }} aria-label="শ্রেণি" className="field mt-0 min-h-11 w-auto max-sm:flex-1">{classes.map((c) => <option key={c}>{c}</option>)}</select>
                <select value={section} onChange={(e) => { setSection(e.target.value); setSaid(""); }} aria-label="শাখা" className="field mt-0 min-h-11 w-auto max-sm:flex-1">{sections.map((s) => <option key={s}>{s}</option>)}</select>
              </>
            )}
            <span className="flex flex-wrap gap-3 lg:ml-auto">
              <button type="button" disabled={!shown.length} onClick={exportFile} className="btn-sm btn-line disabled:opacity-40"><FileSpreadsheet size={17} aria-hidden /> এক্সেল</button>
              <button type="button" disabled={!shown.length} onClick={print} className="btn-sm btn-line disabled:opacity-40"><Printer size={17} aria-hidden /> প্রিন্ট</button>
            </span>
          </div>
          <div className="p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {by === "teacher" && <TeacherAvatar islamic={madrasa} gender={teacher.gender} photo={teacher.info?.photo} className="size-14 shrink-0" />}
              <div className="mr-auto leading-snug"><h2 className="text-xl font-bold">{title}</h2><p className="text-muted">{by === "teacher" && `${teacher.role}, `}সপ্তাহে {num(shown.length)}টি ক্লাস, {num(slots - shown.length)}টি সময় ফাঁকা</p></div>
              <p role="status" className="font-medium text-green-900">{said && <span className="inline-flex items-center gap-1.5"><CircleCheck size={18} aria-hidden /> {said}</span>}</p>
            </div>
            {shown.length === 0 && <Empty>এখনো কোনো ক্লাস দেওয়া হয়নি। নিচের যেকোনো ফাঁকা সময়ে চাপুন।</Empty>}
            <TimetableGrid lessons={shown} by={by} onEdit={(lesson) => { setSaid(""); setForm({ lesson }); }} onAdd={(day, period) => { setSaid(""); setForm({ start: { ...start, day, period } }); }} />
          </div>
        </section>
      </div>
      {printing && <div className="hidden print:block"><PrintHead title={`${title}, সাপ্তাহিক রুটিন`} /><TimetablePaper lessons={shown} by={by} /></div>}
      {form && <LessonForm {...form} onClose={() => setForm(null)} onSaved={setSaid} />}
    </div>
  );
}

function FromLink() {
  const params = useSearchParams();
  return <Timetable key={params.toString()} asked={params.get("teacher") ?? ""} group={{ className: params.get("class") ?? "", section: params.get("section") ?? "" }} />;
}

export default function TeacherTimetable() {
  return <Suspense><FromLink /></Suspense>;
}
