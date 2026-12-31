"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, CalendarClock, CalendarDays, ClipboardCheck, Pencil, Printer, Trash2, UserRound, type LucideIcon } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { DecisionBadge } from "@/components/panel/parts";
import { AnswerCards, Identity, PrintHead, RecordTabs, shown, Signatures, type Fact } from "@/components/panel/record-parts";
import { AttendanceRecord, LeaveItems, MonthPicker } from "@/components/panel/student-records";
import { NoTeacher } from "@/components/panel/teacher-form";
import { TimetableGrid } from "@/components/panel/timetable-grid";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { digits, formatMonth, num } from "@/lib/admin/data";
import { attendanceRate, datesOf, teacherDay, teacherSince } from "@/lib/panel/attendance";
import { ATTENDANCE, resultLabel, THIS_MONTH, type Teacher } from "@/lib/panel/data";
import { sectionLabel } from "@/lib/panel/classes";
import { usePanel } from "@/lib/panel/store";
import { teacherSections } from "@/lib/panel/teacher-record";
import { ask } from "@/lib/i18n/lang";

/** Everything the head has on one teacher; prints as a form to sign. */
export function TeacherDetails({ id }: { id: string }) {
  const { teachers } = usePanel();
  const t = teachers.find((x) => x.id === id);
  return t ? <Details key={id} t={t} /> : <NoTeacher />;
}

type Tab = "details" | "attendance" | "routine" | "leaves" | "results";

function Details({ t }: { t: Teacher }) {
  const panel = usePanel();
  const { school, type, small, madrasa, multi, campus, home, lessons, leaves, results, isAdded, removeTeacher } = panel;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("details");
  const [month, setMonth] = useState(THIS_MONTH);
  const record = { s: { joined: teacherSince(panel, t).slice(0, 7) }, daysIn: (m: string) => datesOf(m).map((d) => teacherDay(panel, t, d)).filter((d) => d !== null) };
  const rate = attendanceRate(record.daysIn(month));
  const info = t.info ?? {};
  const sections = teacherSections({ type, sameAddress: false, payBy: info.payBy ?? "" });
  const own = lessons.filter((l) => l.teacherId === t.id);
  const sent = results.filter((r) => r.teacherId === t.id || r.teacher === t.name);
  const charge = panel.sections.filter((x) => x.teacherId === t.id);
  const facts: Fact[] = [
    ["পদ", t.role],
    ...(t.subject ? [[small ? "শ্রেণি বা বিষয়" : "বিষয়", t.subject] as Fact] : []),
    ...(t.classes.length ? [["যেসব শ্রেণিতে পড়ান", t.classes.join(", ")] as Fact] : []),
    ...(charge.length ? [["শ্রেণি শিক্ষক", charge.map(sectionLabel).join(", ")] as Fact] : []),
    ["পুরুষ বা মহিলা", t.gender === "male" ? "পুরুষ" : "মহিলা"],
    ["মোবাইল", <a key="phone" href={`tel:${t.phone}`} className="text-brand hover:underline print:text-ink">{digits(t.phone)}</a>],
    ...(multi ? [["ব্রাঞ্চ", campus.name] as Fact] : []),
    ...sections.find((x) => x.id === "personal")!.fields.filter((f) => info[f.key] && f.kind !== "photo").map((f): Fact => [f.label, shown(f, info[f.key])]),
  ];
  const tabs: [Tab, string, LucideIcon][] = [
    ["details", "বিস্তারিত", UserRound],
    ["attendance", "উপস্থিতি", CalendarCheck],
    ["routine", "রুটিন", CalendarDays],
    ["leaves", "ছুটি", CalendarClock],
    ...(sent.length ? [["results", "জমা দেওয়া ফল", ClipboardCheck] as [Tab, string, LucideIcon]] : []),
  ];

  return (
    <div className="dash record">
      <div className="print:hidden">
        <PageHead title="বিস্তারিত তথ্য" back={{ href: `${home}/teachers`, label: "শিক্ষকের তালিকা" }}>
          <button type="button" onClick={() => window.print()} className="btn-sm btn-line"><Printer size={17} aria-hidden /> ফরম প্রিন্ট</button>
        </PageHead>
      </div>
      <PrintHead title="শিক্ষকের তথ্য ফরম" />
      <Identity
        avatar={<TeacherAvatar islamic={madrasa} gender={t.gender} photo={info.photo} className="size-32 shrink-0 print:size-24" />}
        name={t.name}
        id={/^T\d+$/.test(t.id) ? digits(t.id) : undefined}
        facts={facts}
        badges={<span className="inline-flex items-center gap-2 rounded-md border border-line px-2 py-0.5 text-sm font-medium"><span aria-hidden className="size-2.5 rounded-full" style={{ background: t.today ? ATTENDANCE[t.today].color : "#94a3b8" }} />{t.today ? `আজ ${ATTENDANCE[t.today].label}` : "আজকের হাজিরা নেওয়া হয়নি"}</span>}
      >
        {isAdded(t.id) && <button type="button" onClick={() => { if (ask(`${t.name} এর সব তথ্য ও রুটিনের ক্লাস মুছে যাবে। মুছবেন?`)) { router.push(`${home}/teachers`); removeTeacher(t.id); } }} className="btn-sm flex-1 border border-red-700 text-red-700 hover:bg-red-700 hover:text-white"><Trash2 size={17} aria-hidden /> মুছুন</button>}
        <Link href={`${home}/teachers/${t.id}/edit`} className="btn-sm btn-brand flex-1"><Pencil size={17} aria-hidden /> তথ্য বদলান</Link>
      </Identity>
      <RecordTabs label="শিক্ষকের তথ্যের ভাগ" tabs={tabs} tab={tab} onTab={setTab} />

      <div className={`gap-5 xl:grid-cols-2 print:mt-2 print:grid print:grid-cols-1 print:gap-2 ${tab === "details" ? "grid" : "hidden"}`}>
        {!t.info && <Card title="বিস্তারিত তথ্য" className="xl:col-span-2"><p className="text-muted">এই শিক্ষকের যোগ্যতা, ঠিকানা ও অন্যান্য তথ্য এখনো লেখা হয়নি। “তথ্য বদলান” চেপে লিখতে পারবেন।</p></Card>}
        <AnswerCards info={info} sections={sections.filter((x) => x.id !== "personal")} />
      </div>
      <div className="print:hidden">
        {tab === "attendance" && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-lg font-medium">{rate !== null && `${formatMonth(month)} মাসে ${num(rate)}% দিন উপস্থিত`}</p><MonthPicker record={record} month={month} onMonth={setMonth} /></div>
            <AttendanceRecord record={record} month={month} onMonth={setMonth} />
          </>
        )}
        {tab === "routine" && (
          <Card title={`সপ্তাহে ${num(own.length)}টি ক্লাস`} action={<Link href={`${home}/teachers/timetable?teacher=${t.id}`} className="btn-sm btn-line min-h-10"><Pencil size={16} aria-hidden /> রুটিন বদলান</Link>}>
            {own.length === 0 ? <Empty>রুটিনে এখনো কোনো ক্লাস দেওয়া হয়নি।</Empty> : <TimetableGrid lessons={own} by="teacher" />}
          </Card>
        )}
        {tab === "leaves" && <Card title="ছুটির আবেদন" action={<Link href={`${home}/leaves`} className="py-2 text-sm font-medium text-brand hover:underline">সিদ্ধান্ত দিন</Link>}><LeaveItems leaves={leaves.filter((l) => l.teacherId === t.id)} /></Card>}
        {tab === "results" && (
          <Card title="জমা দেওয়া ফল" action={<Link href={`${home}/results`} className="py-2 text-sm font-medium text-brand hover:underline">ফল অনুমোদন</Link>}>
            <ul className="-my-4 divide-y divide-line">
              {sent.map((r) => <li key={r.id} className="flex items-start justify-between gap-4 py-4"><span className="leading-snug"><span className="block font-semibold">{resultLabel(r)}, {r.subject}</span><span className="text-sm text-muted">{r.exam}, {num(r.students)} জন, গড় {num(r.average)}</span></span><DecisionBadge status={r.status} /></li>)}
            </ul>
          </Card>
        )}
      </div>
      <Signatures names={["শিক্ষকের", school.terms.headOf]} />
    </div>
  );
}
