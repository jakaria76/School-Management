"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Bell, BookHeart, BookOpen, CalendarCheck, CalendarDays, Check, Clock, Sprout, Wallet } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { Calendar, EventList } from "@/components/panel/calendar";
import { Donut } from "@/components/panel/charts";
import { DecisionBadge, Round } from "@/components/panel/parts";
import { LatestTests } from "@/components/panel/student-tests";
import { ExamTable, gpaText, HifzToday, LevelBar, ParaGrid } from "@/components/panel/student-parts";
import { StudentAvatar } from "@/components/student-avatar";
import { formatDate, num, taka } from "@/lib/admin/data";
import { classLabel, hifzPosition, paras, tally, THIS_MONTH, TODAY, WEEKDAYS, weekdayOf, YEAR } from "@/lib/panel/data";
import { attendanceRate, isSchoolDay } from "@/lib/panel/attendance";
import { NextExam } from "@/components/panel/exam-routine";
import { periodState, useStudent } from "@/lib/panel/student";

const COLORS = ["#257de0", "#f47230", "#8b5cf6", "#00a884"];
const STATES = {
  done: ["হয়ে গেছে", "bg-green-100 text-green-900"],
  now: ["চলছে", "bg-orange-100 text-orange-900"],
  later: ["পরে", "bg-slate-100 text-slate-700"],
} as const;

export default function StudentDashboard() {
  const record = useStudent();
  const { s, school, studentHome: home, madrasa, small, daysIn, lessonsOn, tasks, isDone, toggleDone, exams, evaluation, leaves, notices, events, week, hifzEntries } = record;
  const [range, setRange] = useState<"month" | "year">("month");
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const month = daysIn(THIS_MONTH);
  const shown = (range === "month" ? month : YEAR.flatMap(daysIn)).filter(isSchoolDay);
  const rate = attendanceRate(month);
  const open = tasks.filter((h) => h.due >= TODAY);
  const todo = open.filter((h) => !isDone(h.id));
  const latest = exams.find((e) => e.published > 0) ?? exams[0];
  const finished = exams.find((e) => e.gpa !== null);
  const today = lessonsOn(weekdayOf(TODAY)).filter((l) => l.subject);
  const heard = hifzEntries[s.id];
  const more = (page: string, label = "সব দেখুন") => <Link href={`${home}/${page}`} className="py-2 text-sm font-medium text-brand hover:underline">{label}</Link>;

  const stats = [
    { icon: CalendarCheck, color: "#1d63c4", label: "এ মাসের উপস্থিতি", value: rate === null ? "-" : `${num(rate)}%`, to: "attendance" },
    { icon: BookOpen, color: "#007a63", label: "হোমওয়ার্ক বাকি", value: num(todo.length), to: "homework" },
    s.hifz !== null
      ? { icon: BookHeart, color: "#6a4ce2", label: "মুখস্থ হয়েছে", value: `${num(paras(s.hifz))} পারা`, to: "hifz" }
      : small
        ? { icon: Sprout, color: "#6a4ce2", label: "খুব ভালো পারে", value: evaluation.length ? `${num(evaluation.filter((e) => e.level === 2).length)}টি দিক` : "-", to: "results" }
        : { icon: Award, color: "#6a4ce2", label: finished ? `${finished.name.split(" ")[0]} জিপিএ` : "জিপিএ", value: finished ? gpaText(finished) : "-", to: exams.length ? "results" : "profile" },
    { icon: Wallet, color: "#d9541e", label: s.due ? `${num(s.due)} মাসের ফি বাকি` : "বাকি ফি", value: taka(s.fee * s.due), to: "fees" },
  ];

  const homework = (
    <Card title="হোমওয়ার্ক" action={more("homework")} className="lg:col-span-2 xl:col-span-3">
      {open.length === 0 ? <Empty>এখন কোনো হোমওয়ার্ক নেই।</Empty> : (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(18rem,100%),1fr))] gap-4">
          {open.slice(0, 3).map((h, i) => {
            const done = isDone(h.id);
            return (
              <li key={h.id} className="flex gap-3.5 rounded-md bg-brand-tint p-4">
                <Round color={COLORS[i]}><BookOpen size={19} aria-hidden /></Round>
                <div className="min-w-0 flex-1">
                  <h3 className="leading-snug font-semibold">{h.title}</h3>
                  <p className="line-clamp-2 text-sm text-muted">{h.text}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm">জমা {formatDate(h.due)}</span>
                    <button type="button" aria-pressed={done} onClick={() => toggleDone(h.id)} className={`inline-flex min-h-10 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors ${done ? "bg-green-100 text-green-900" : "bg-white text-brand hover:bg-brand hover:text-white"}`}><Check size={16} aria-hidden /> {done ? "শেষ হয়েছে" : "শেষ করেছি"}</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
  const study =
    s.hifz !== null ? (
      <Card title="আমার হিফজ" action={more("hifz", "প্রতিদিনের হিসাব")} className="flex flex-col lg:col-span-2 [&>:last-child]:grid [&>:last-child]:flex-1 [&>:last-child]:content-center">
        <div className="grid items-center gap-8 sm:grid-cols-[1.3fr_1fr]">
          <ParaGrid pages={s.hifz} />
          <div>
            <p className="font-display text-2xl font-bold text-brand">{hifzPosition(s.hifz)}</p>
            <p className="mb-4 text-muted">৩০ পারার মধ্যে মুখস্থ হয়েছে</p>
            {heard ? <HifzToday entry={heard} /> : <p className="rounded-md bg-brand-tint p-3 text-center text-muted">আজকের সবক এখনো লেখা হয়নি।</p>}
          </div>
        </div>
      </Card>
    ) : small ? (
      <Card title="মূল্যায়ন" action={more("results", "বিস্তারিত")} className="lg:col-span-2">
        {evaluation.length === 0 && <Empty>এখনো মূল্যায়ন লেখা হয়নি।</Empty>}
        <ul className="-my-3 divide-y divide-line">
          {evaluation.map((e, i) => (
            <li key={e.area} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
              <Round color={COLORS[i % COLORS.length]}><Sprout size={19} aria-hidden /></Round>
              <span className="min-w-40 flex-1 leading-snug"><span className="block font-semibold">{e.area}</span><span className="text-sm text-muted">{e.text}</span></span>
              <LevelBar level={e.level} />
            </li>
          ))}
        </ul>
      </Card>
    ) : latest ? (
      <Card title={`পরীক্ষার ফল: ${latest.name}`} action={more("results", "সব ফল")} className="lg:col-span-2"><div className="-m-5"><ExamTable exam={latest} /></div></Card>
    ) : null;

  return (
    <div className="dash">
      <PageHead title="ড্যাশবোর্ড" text={`${WEEKDAYS[weekdayOf(TODAY)]}, ${formatDate(TODAY)}`} />
      <NextExam classes={[s.className]} home={home} />

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="flex flex-col lg:max-xl:col-span-2 [&>:last-child]:flex-1">
          <div className="grid h-full gap-4 sm:grid-cols-2 xl:max-[87.4rem]:grid-cols-1">
            <div className="cover flex flex-col items-center justify-center rounded-md px-4 py-7 text-center">
              <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-26 ring-4 ring-white/40" />
              <h2 className="mt-4 text-2xl leading-snug font-bold">{s.name}</h2>
              <p className="mt-2">{classLabel(s.className)} ({s.section})</p>
              <p>রোল {num(s.roll)}</p>
              <Link href={`${home}/profile`} className="mt-4 inline-flex min-h-11 items-center rounded-md bg-white/20 px-4 font-semibold transition-colors hover:bg-white hover:text-brand">প্রোফাইল দেখুন</Link>
            </div>
            <ul className="grid gap-3 max-sm:grid-cols-2 xl:max-[87.4rem]:grid-cols-2">
              {stats.map(({ icon: Icon, ...x }) => (
                <li key={x.label}>
                  <Link href={`${home}/${x.to}`} className="flex h-full items-center gap-3 rounded-md border border-transparent p-3 transition-colors hover:border-brand max-sm:flex-col max-sm:items-start xl:max-[87.4rem]:flex-col xl:max-[87.4rem]:items-start xl:max-2xl:gap-2 xl:max-2xl:p-2.5" style={{ background: `color-mix(in oklab, ${x.color} 14%, white)` }}>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full xl:max-2xl:size-9" style={{ background: `color-mix(in oklab, ${x.color} 26%, white)`, color: x.color }}><Icon size={22} aria-hidden /></span>
                    <span className="min-w-0"><span className="block text-sm leading-snug">{x.label}</span><span className="block font-display text-2xl leading-tight font-bold whitespace-nowrap xl:max-2xl:text-xl">{x.value}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card
          title="উপস্থিতি"
          action={<select value={range} onChange={(e) => setRange(e.target.value as "month" | "year")} aria-label="সময়" className="field mt-0 min-h-10 w-auto"><option value="month">এ মাস</option><option value="year">এ বছর</option></select>}
        >
          <Donut size="size-56" total={shown.length} label="ক্লাসের দিন" parts={tally(shown.map((d) => ({ today: d.status }))).map((t) => ({ name: t.label, color: t.color, value: t.count }))} />
        </Card>

        <Card title="আজকের ক্লাস" action={more("routine", "পুরো রুটিন")}>
          {today.length === 0 ? <Empty>আজ রুটিনে কোনো ক্লাস নেই।</Empty> : (
            <ol className="-my-3 divide-y divide-line">
              {today.map((l) => {
                const [label, look] = STATES[periodState(l.time, now)];
                return (
                  <li key={l.time} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="min-w-0 leading-snug"><span className="block font-semibold">{l.subject}</span><span className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted"><Clock size={14} aria-hidden /><span className="tabular-nums">{l.time}{l.teacher && ","}</span>{l.teacher && <span>{l.teacher}</span>}</span></span>
                    <span className={`w-18 shrink-0 rounded-md py-1 text-center text-sm font-semibold ${look}`}>{label}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        <LatestTests record={record} action={more("tests", "সব টেস্ট")} className="lg:col-span-2 xl:col-span-3" />
        {study ?? homework}
        <div className={`grid ${study ? "" : "lg:max-xl:col-span-2"}`}><Card title="ক্যালেন্ডার"><Calendar events={events} week={week} /></Card></div>
        {study && open.length > 0 && <div className="order-last grid lg:col-span-2 xl:order-none xl:col-span-3">{homework}</div>}

        <Card title="ছুটির আবেদন" action={more("leaves", "আবেদন করুন")}>
          {leaves.length === 0 ? <Empty>কোনো আবেদন নেই।</Empty> : (
            <ul className="-my-3 divide-y divide-line">
              {leaves.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0 leading-snug"><span className="block font-semibold break-words">{l.reason}</span><span className="text-sm text-muted">{formatDate(l.from)}, {num(l.days)} দিন</span></span>
                  <DecisionBadge status={l.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="নোটিশ বোর্ড" action={more("notices")}>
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
        <Card title="সামনের অনুষ্ঠান" action={more("events")} className={`[&_ul]:mt-0 ${study ? "" : "lg:max-xl:col-span-2"}`}>
          <EventList events={events} home={home} />
        </Card>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted"><CalendarDays size={16} aria-hidden /> {school.name}, {school.contact.hours}</p>
    </div>
  );
}
