"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, BookOpen, CalendarCheck, CircleCheck, ClipboardPen, Clock, GraduationCap, Layers, Phone } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { Calendar, EventList } from "@/components/panel/calendar";
import { Donut } from "@/components/panel/charts";
import { ClassTable } from "@/components/panel/class-table";
import { DecisionBadge, Round } from "@/components/panel/parts";
import { StudentAvatar } from "@/components/student-avatar";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { formatDate, num } from "@/lib/admin/data";
import { tally, TODAY, WEEKDAYS, weekdayOf } from "@/lib/panel/data";
import { NextExam } from "@/components/panel/exam-routine";
import { usePanel } from "@/lib/panel/store";
import { groupLabel as lessonLabel, groupOf, roomLabel } from "@/lib/panel/timetable";

const COLORS = ["#257de0", "#f47230", "#8b5cf6", "#00a884"];

export default function TeacherDashboard() {
  const { school, me, groups, small, teacherHome: home, homework: allHomework, homeworkBy, lessons, periods, notices, events, leaves, studentLeaves, results, isTaken, closedToday, madrasa, week } = usePanel();
  const [shownClass, setShownClass] = useState("");
  const [whose, setWhose] = useState<"mine" | "students">("mine");
  const homework = allHomework.filter((h) => homeworkBy(h)?.id === me.id);
  const students = groups.flatMap((g) => g.students);
  // Attendance counts only where it has been taken today.
  const counted = groups.filter((g) => isTaken(g.key)).flatMap((g) => g.students).filter((s) => s.today);
  const away = counted.filter((s) => s.today === "absent");
  const inView = groups.filter((g) => !shownClass || g.key === shownClass).flatMap((g) => g.students);
  const marked = inView.filter((s) => counted.includes(s));
  const parts = tally(marked).map((t) => ({ name: t.label, color: t.color, value: t.count }));
  if (marked.length < inView.length) parts.push({ name: "নেওয়া হয়নি", color: "#94a3b8", value: inView.length - marked.length });
  const day = weekdayOf(TODAY);
  const own = lessons.filter((l) => l.teacherId === me.id);
  const teaching = own.filter((l) => l.day === day).sort((a, b) => a.period - b.period);
  const waiting = closedToday ? [] : groups.filter((g) => !isTaken(g.key));
  const myResults = results.filter((r) => r.teacher === me.name);
  const returned = myResults.filter((r) => r.status === "rejected").length;
  const asked = whose === "mine"
    ? leaves.filter((l) => l.teacherId === me.id).map((l) => ({ ...l, name: "" }))
    : studentLeaves.flatMap((l) => {
        const student = students.find((s) => s.id === l.studentId);
        return student ? [{ ...l, name: `${student.name}, ` }] : [];
      });
  const groupLabel = (key: string) => groups.find((g) => g.key === key)?.label ?? key;
  const link = (page: string, key?: string) => `${home}/${page}${key ? `?class=${encodeURIComponent(key)}` : ""}`;
  const more = (page: string, label = "সব দেখুন") => <Link href={link(page)} className="py-2 text-sm font-medium text-brand hover:underline">{label}</Link>;

  const stats = [
    { icon: GraduationCap, color: "#1d63c4", label: "আমার শিক্ষার্থী", value: num(students.length), to: "students" },
    { icon: Layers, color: "#6a4ce2", label: "আজকের ক্লাস", value: num(teaching.length), to: "routine" },
    { icon: BookOpen, color: "#007a63", label: "চলতি হোমওয়ার্ক", value: num(homework.filter((h) => h.due >= TODAY).length), to: "homework" },
    small
      ? { icon: CalendarCheck, color: "#d9541e", label: "হাজিরা বাকি", value: num(waiting.length), to: "attendance" }
      : { icon: ClipboardPen, color: "#d9541e", label: "জমা দেওয়া ফল", value: num(myResults.length), to: "marks" },
  ];

  return (
    <div className="dash">
      <PageHead title="ড্যাশবোর্ড" text={`${WEEKDAYS[day]}, ${formatDate(TODAY)}`} />

      <NextExam classes={[...new Set(groups.map((g) => g.className))]} home={home} />
      {waiting.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-400 bg-amber-50 p-4 text-amber-950">
          <p className="font-medium">{waiting.map((g) => g.label).join(", ")} এর আজকের হাজিরা নেওয়া হয়নি।</p>
          <Link href={link("attendance", waiting[0].key)} className="btn-sm btn-brand"><CalendarCheck size={18} aria-hidden /> হাজিরা নিন</Link>
        </div>
      )}
      {returned > 0 && (
        <p className="mb-5 rounded-md border border-red-300 bg-red-50 p-4 font-medium text-red-900">
          {school.terms.head} {num(returned)}টি ফল ফেরত দিয়েছেন। <Link href={link("marks")} className="underline">দেখে আবার জমা দিন</Link>
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-2 lg:max-xl:grid-flow-dense xl:grid-cols-12">
        <Card className="flex flex-col lg:max-xl:col-span-2 xl:col-span-7 [&>:last-child]:flex-1">
          <div className="grid h-full gap-4 sm:grid-cols-[1fr_1.35fr]">
            <div className="cover flex flex-col items-center justify-center rounded-md px-4 py-7 text-center">
              <TeacherAvatar islamic={madrasa} gender={me.gender} photo={me.info?.photo} className="size-28 ring-4 ring-white/40" />
              <h2 className="mt-4 text-2xl leading-snug font-bold">{me.name}</h2>
              <p className="mt-2">{me.role}, {me.subject}</p>
              <p className="leading-snug">{(groups.length ? groups.map((g) => g.label) : me.classes).join(", ")}</p>
              <Link href={link("routine")} className="mt-4 inline-flex min-h-11 items-center rounded-md bg-white/20 px-4 font-semibold transition-colors hover:bg-white hover:text-brand">আমার রুটিন</Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4">
              {stats.map(({ icon: Icon, ...x }) => (
                <li key={x.label}>
                  <Link href={link(x.to)} className="flex h-full flex-col items-center justify-center rounded-md border border-transparent p-4 text-center transition-colors hover:border-brand" style={{ background: `color-mix(in oklab, ${x.color} 14%, white)` }}>
                    <span className="grid size-12 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${x.color} 26%, white)`, color: x.color }}><Icon size={23} aria-hidden /></span>
                    <span className="mt-3 leading-snug">{x.label}</span>
                    <span className="font-display text-3xl leading-tight font-bold">{x.value}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card
          title="আজকের উপস্থিতি"
          className="flex flex-col lg:max-xl:col-span-2 xl:col-span-5 [&>:last-child]:grid [&>:last-child]:flex-1 [&>:last-child]:content-center"
          action={groups.length > 1 ? (
            <select value={shownClass} onChange={(e) => setShownClass(e.target.value)} aria-label="শ্রেণি" className="field mt-0 min-h-10 w-auto">
              <option value="">সব শ্রেণি</option>
              {groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
            </select>
          ) : more("attendance", "হাজিরা")}
        >
          {inView.length === 0 ? <Empty>আপনার শ্রেণিতে এখনো কোনো শিক্ষার্থী নেই।</Empty> : <Donut side size="size-52 2xl:size-64" total={inView.length} label="শিক্ষার্থী" parts={parts} />}
        </Card>

        <Card title="নোটিশ বোর্ড" action={more("notices")} className="xl:col-span-4">
          {notices.length === 0 && <Empty>এখনো কোনো নোটিশ নেই।</Empty>}
          <ul className="space-y-5">
            {notices.slice(0, 4).map((n, i) => (
              <li key={n.id} className="flex gap-3.5">
                <Round color={COLORS[i]}><Bell size={19} aria-hidden /></Round>
                <div className="min-w-0"><h3 className="leading-snug font-semibold">{n.title}</h3><p className="line-clamp-2 text-sm text-muted">{n.text}</p><p className="text-sm">{formatDate(n.date)}</p></div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="সামনের অনুষ্ঠান" action={more("events")} className="xl:col-span-4 [&_ul]:mt-0">
          <EventList events={events} home={home} />
        </Card>
        <div className="grid xl:col-span-4"><Card title="ক্যালেন্ডার"><Calendar events={events} week={week} /></Card></div>

        <ClassTable key={me.id} className="min-w-0 lg:max-xl:col-span-2 xl:col-span-8" />
        <Card
          title="ছুটির আবেদন"
          className="xl:col-span-4"
          action={<select value={whose} onChange={(e) => setWhose(e.target.value as "mine" | "students")} aria-label="কার আবেদন" className="field mt-0 min-h-10 w-auto"><option value="mine">আমার</option><option value="students">শিক্ষার্থীদের</option></select>}
        >
          {asked.length === 0 ? <Empty>কোনো আবেদন নেই।</Empty> : (
            <ul className="-mt-3 divide-y divide-line">
              {asked.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0 leading-snug"><span className="block font-semibold break-words">{l.name}{l.reason}</span><span className="text-sm text-muted">{formatDate(l.from)}, {num(l.days)} দিন</span></span>
                  <DecisionBadge status={l.status} />
                </li>
              ))}
            </ul>
          )}
          {more("leaves", whose === "mine" ? "নতুন আবেদন করুন" : "সব দেখুন")}
        </Card>

        <Card title="আজকের ক্লাস" action={more("routine", "পুরো রুটিন")} className="lg:max-xl:col-span-2 xl:col-span-4">
          {teaching.length === 0 ? <Empty>{own.length === 0 ? "রুটিন এখনো তৈরি হয়নি।" : "আজ কোনো ক্লাস নেই।"}</Empty> : (
            <ol className="-my-3 divide-y divide-line">
              {teaching.map((l) => (
                <li key={l.period} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
                  <span className="leading-snug"><span className="block font-semibold">{lessonLabel(l)}</span><span className="flex items-center gap-1.5 text-sm text-muted"><Clock size={14} aria-hidden /><span className="tabular-nums">{periods[l.period]}</span>{l.room && `, ${roomLabel(l.room)}`}</span></span>
                  {!groups.some((g) => g.key === groupOf(l)) ? null : isTaken(groupOf(l)) ? (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-green-900"><CircleCheck size={16} aria-hidden /> হাজিরা হয়েছে</span>
                  ) : (
                    <Link href={link("attendance", groupOf(l))} className="btn-sm btn-line min-h-10">হাজিরা নিন</Link>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card title="আজ অনুপস্থিত" action={<span className="text-sm text-muted">{num(away.length)} জন</span>} className="xl:col-span-4">
          {away.length === 0 ? <Empty>{counted.length ? "আজ কেউ অনুপস্থিত নেই।" : "আজকের হাজিরা এখনো হয়নি।"}</Empty> : (
            <ul className="-my-3 divide-y divide-line">
              {away.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-2.5">
                  <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-11 shrink-0" />
                  <span className="min-w-0 flex-1 leading-snug"><span className="block font-semibold">{s.name}</span><span className="text-sm text-muted">{s.className} ({s.section}), রোল {num(s.roll)}</span></span>
                  <a href={`tel:${s.phone}`} aria-label={`${s.name} এর অভিভাবককে ফোন করুন`} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand hover:bg-brand hover:text-white"><Phone size={18} /></a>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="হোমওয়ার্ক" action={more("homework", "নতুন দিন")} className="xl:col-span-4">
          {homework.length === 0 ? <Empty>কোনো হোমওয়ার্ক দেওয়া নেই।</Empty> : (
            <ul className="space-y-5">
              {homework.slice(0, 4).map((h, i) => (
                <li key={h.id} className="flex gap-3.5">
                  <Round color={COLORS[i]}><BookOpen size={19} aria-hidden /></Round>
                  <div className="min-w-0"><p className="leading-snug font-semibold">{h.title}</p><p className="text-sm text-muted">{groupLabel(h.group)}, জমা {formatDate(h.due)}</p></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
