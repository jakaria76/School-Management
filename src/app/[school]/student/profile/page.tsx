"use client";

import Link from "next/link";
import { BedDouble, BookOpen, Building2, Cake, CalendarDays, Droplet, Hash, IdCard, Layers, Phone, Printer, UserRound, type LucideIcon } from "lucide-react";
import { Card, PageHead } from "@/components/admin/ui";
import { Crest } from "@/components/crest";
import { Round } from "@/components/panel/parts";
import { gpaText } from "@/components/panel/student-parts";
import { LatestTests } from "@/components/panel/student-tests";
import { StudentAvatar } from "@/components/student-avatar";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { digits, formatDate, formatMonth, num, taka } from "@/lib/admin/data";
import { classLabel, hifzPosition, YEAR } from "@/lib/panel/data";
import { attendanceRate } from "@/lib/panel/attendance";
import { useStudent } from "@/lib/panel/student";

const COLORS = ["#257de0", "#f47230", "#8b5cf6", "#00a884"];

export default function Profile() {
  const record = useStudent();
  const { s, school, campus, multi, madrasa, small, subjects, teacherOf, classTeacher, daysIn, exams, studentHome: home } = record;
  const stay = s.lillah ? "লিল্লাহ বোর্ডিং" : s.residential ? "আবাসিক" : "অনাবাসিক";
  const details: [LucideIcon, string, string][] = [
    [BookOpen, "শ্রেণি", classLabel(s.className)],
    [Layers, "শাখা", s.section],
    ...(classTeacher ? [[UserRound, "শ্রেণি শিক্ষক", classTeacher.name] as [LucideIcon, string, string]] : []),
    [Hash, "রোল", num(s.roll)],
    [IdCard, "আইডি", digits(s.id)],
    [CalendarDays, "ভর্তি", formatMonth(s.joined)],
    [Phone, "অভিভাবকের ফোন", digits(s.phone)],
    ...(multi ? [[Building2, "ব্রাঞ্চ", campus.name] as [LucideIcon, string, string]] : []),
    ...(madrasa ? [[BedDouble, "থাকা", stay] as [LucideIcon, string, string]] : []),
    ...([[UserRound, "বাবা", s.info?.fatherName], [UserRound, "মা", s.info?.motherName], [Cake, "জন্ম তারিখ", s.info?.born && formatDate(s.info.born)], [Droplet, "রক্তের গ্রুপ", s.info?.blood]] as [LucideIcon, string, string | undefined][]).filter((x): x is [LucideIcon, string, string] => !!x[2]),
  ];
  const teachers = (small ? ["শ্রেণি শিক্ষক"] : subjects).flatMap((subject) => {
    const t = teacherOf(subject);
    return t ? [{ subject, t }] : [];
  });
  const rate = attendanceRate(YEAR.flatMap(daysIn));
  const finished = exams.find((e) => e.gpa !== null);
  const facts = [
    { label: "এ বছরের উপস্থিতি", value: rate === null ? "-" : `${num(rate)}%`, to: "attendance" },
    ...(s.hifz !== null ? [{ label: "মুখস্থ হয়েছে", value: hifzPosition(s.hifz), to: "hifz" }] : finished ? [{ label: `${finished.name.split(" ")[0]} জিপিএ`, value: gpaText(finished), to: "results" }] : []),
    { label: "বাকি ফি", value: taka(s.fee * s.due), to: "fees" },
  ];

  return (
    <div className="dash">
      <div className="print:hidden"><PageHead title="প্রোফাইল" /></div>
      <section aria-label="পরিচয়" className="mb-5 overflow-hidden rounded-md border bg-white print:hidden">
        <div className="cover h-28 sm:h-36" />
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4 px-5 pt-5 pb-6 sm:px-8 max-sm:flex-col max-sm:items-center max-sm:text-center">
          <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="-mt-20 size-32 shrink-0 border-4 border-white" />
          <div className="mr-auto max-sm:mr-0">
            <h2 className="text-3xl font-bold">{s.name}</h2>
            <p className="text-lg text-muted">{classLabel(s.className)} ({s.section}), রোল {num(s.roll)}</p>
          </div>
          <ul className="flex flex-wrap gap-3 max-sm:w-full">
            {facts.map((f) => (
              <li key={f.label} className="max-sm:flex-1">
                <Link href={`${home}/${f.to}`} className="block h-full rounded-md bg-brand-tint px-4 py-3 transition-colors hover:bg-brand hover:text-white">
                  <span className="block text-sm leading-snug">{f.label}</span>
                  <span className="block font-display text-xl leading-snug font-bold whitespace-nowrap">{f.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_21rem]">
        <div className="grid min-w-0 gap-5 print:hidden">
          <Card title="শিক্ষার্থীর তথ্য">
            <dl className="grid gap-x-8 gap-y-6 sm:max-lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
              {details.map(([Icon, k, v], i) => (
                <div key={k} className="flex items-center gap-3.5">
                  <Round color={COLORS[i % COLORS.length]}><Icon size={19} aria-hidden /></Round>
                  <div className="min-w-0 leading-snug"><dt className="text-sm text-muted">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>
                </div>
              ))}
            </dl>
            <p className="mt-6 border-t border-line pt-4 text-sm text-muted">কোনো তথ্য ভুল থাকলে {school.terms.of} অফিসে জানান।</p>
          </Card>
          <LatestTests record={record} action={<Link href={`${home}/tests`} className="py-2 text-sm font-medium text-brand hover:underline">সব টেস্ট</Link>} />
          {teachers.length > 0 && (
            <Card title="আমার শিক্ষক">
              <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {teachers.map(({ subject, t }) => (
                  <li key={subject} className="flex items-center gap-3 rounded-md bg-brand-tint p-3">
                    <TeacherAvatar islamic={madrasa} gender={t.gender} photo={t.info?.photo} className="size-13 shrink-0" />
                    <span className="min-w-0 leading-snug"><span className="block font-semibold">{t.name}</span><span className="text-sm text-muted">{subject}</span></span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <Card title="পরিচয়পত্র" action={<button type="button" onClick={() => window.print()} className="btn-sm btn-line min-h-10"><Printer size={17} aria-hidden /> প্রিন্ট</button>} className="id-card-box">
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-md border border-line bg-white text-center [print-color-adjust:exact]">
            <div className="flex items-center justify-center gap-3 bg-brand px-4 pt-5 pb-16 text-white">
              <Crest crescent={madrasa} className="h-10 shrink-0" />
              <p className="text-left leading-tight"><span className="block font-display font-bold">{school.name}</span>{multi && <span className="text-sm">{campus.name}</span>}</p>
            </div>
            <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="mx-auto -mt-12 size-26 border-4 border-white" />
            <p className="mt-2 font-display text-2xl leading-snug font-bold">{s.name}</p>
            <p className="text-muted">{classLabel(s.className)}, শাখা {s.section}</p>
            <p className="font-semibold">রোল {num(s.roll)}</p>
            <p className="mt-2 text-sm text-muted">অভিভাবক: {digits(s.phone)}</p>
            <p className="mt-4 bg-accent py-2 font-semibold text-ink tabular-nums">আইডি {digits(s.id)}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
