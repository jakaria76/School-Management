"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookHeart, CalendarCheck, CalendarClock, Pencil, Printer, Trash2, Trophy, UserRound, Wallet, type LucideIcon, NotebookPen } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { FeeDialog } from "@/components/panel/fee-dialog";
import { DueBadge, Initial } from "@/components/panel/parts";
import { AnswerCards, Identity, PrintHead, RecordTabs, shown, Signatures, type Fact } from "@/components/panel/record-parts";
import { NoStudent } from "@/components/panel/student-form";
import { StudentTests } from "@/components/panel/student-tests";
import { AttendanceRecord, chooseExam, EvaluationCard, ExamRecord, FeeMonths, HifzRecord, LeaveItems, MonthPicker } from "@/components/panel/student-records";
import { StudentAvatar } from "@/components/student-avatar";
import { digits, formatDate, formatMonth, num, taka } from "@/lib/admin/data";
import { admissionSections, choicesOf } from "@/lib/panel/admission";
import { ATTENDANCE, classLabel, hifzPosition, THIS_MONTH, type Student } from "@/lib/panel/data";
import type { Info } from "@/lib/panel/form";
import { usePanel } from "@/lib/panel/store";
import { attendanceRate } from "@/lib/panel/attendance";
import { studentRecord } from "@/lib/panel/student";
import { ask } from "@/lib/i18n/lang";

/** Everything the head has on one student; prints as the admission form. */
export function StudentDetails({ id }: { id: string }) {
  const { students } = usePanel();
  const s = students.find((x) => x.id === id);
  return s ? <Details key={id} s={s} /> : <NoStudent />;
}

type Tab = "details" | "attendance" | "leaves" | "fees" | "tests" | "results" | "hifz";

function Details({ s }: { s: Student }) {
  const panel = usePanel();
  const { school, type, small, madrasa, home, isAdded, removeStudent } = panel;
  const record = studentRecord(panel, s);
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("details");
  const [month, setMonth] = useState(THIS_MONTH);
  const [paying, setPaying] = useState(false);
  const [examName, setExam] = useState("");

  const info = s.info ?? {};
  const sections = admissionSections(choicesOf(type, s.residential, info));
  const facts: Fact[] = [
    ["শ্রেণি", classLabel(s.className)],
    ["শাখা", s.section],
    ["রোল", num(s.roll)],
    ["ছেলে বা মেয়ে", s.gender === "male" ? "ছেলে" : "মেয়ে"],
    ["ভর্তি", s.since ? formatDate(s.since) : formatMonth(s.joined)],
    ["মাসিক ফি", s.lillah ? "ফ্রি" : taka(s.fee)],
    ...(madrasa ? [["থাকা", s.lillah ? "লিল্লাহ বোর্ডিং" : s.residential ? "আবাসিক" : "অনাবাসিক"] as Fact] : []),
    ...(s.hifz !== null ? [["মুখস্থ", hifzPosition(s.hifz)] as Fact] : []),
    ...sections.find((x) => x.id === "personal")!.fields.filter((f) => info[f.key] && f.kind !== "photo").map((f): Fact => [f.label, shown(f, info[f.key])]),
  ];
  const tabs: [Tab, string, LucideIcon][] = [
    ["details", "বিস্তারিত", UserRound],
    ["attendance", "উপস্থিতি", CalendarCheck],
    ["leaves", "ছুটি", CalendarClock],
    ["fees", "ফি", Wallet],
    ["tests", "ক্লাস টেস্ট", NotebookPen],
    ...(small || record.exams.length ? [["results", small ? "মূল্যায়ন" : "পরীক্ষা", Trophy] as [Tab, string, LucideIcon]] : []),
    ...(s.hifz !== null ? [["hifz", "হিফজ", BookHeart] as [Tab, string, LucideIcon]] : []),
  ];
  const rate = attendanceRate(record.daysIn(month));
  const exam = chooseExam(record.exams, examName);
  const owed = s.fee * s.due;

  return (
    <div className="dash record">
      <div className="print:hidden">
        <PageHead title="বিস্তারিত তথ্য" back={{ href: `${home}/students`, label: "শিক্ষার্থীর তালিকা" }}>
          <button type="button" onClick={() => window.print()} className="btn-sm btn-line"><Printer size={17} aria-hidden /> ভর্তি ফরম প্রিন্ট</button>
        </PageHead>
      </div>
      <PrintHead title="ভর্তি ফরম" />
      <Identity
        avatar={<StudentAvatar islamic={madrasa} gender={s.gender} photo={info.photo} className="size-32 shrink-0 print:size-24" />}
        name={s.name}
        id={digits(s.id)}
        facts={facts}
        badges={
          <>
            <span className="inline-flex items-center gap-2 rounded-md border border-line px-2 py-0.5 text-sm font-medium"><span aria-hidden className="size-2.5 rounded-full" style={{ background: s.today ? ATTENDANCE[s.today].color : "#94a3b8" }} />{s.today ? `আজ ${ATTENDANCE[s.today].label}` : "আজকের হাজিরা নেওয়া হয়নি"}</span>
            {!s.lillah && <DueBadge months={s.due} />}
          </>
        }
      >
        {isAdded(s.id) && <button type="button" onClick={() => { if (ask(`${s.name} এর সব তথ্য মুছে যাবে। মুছবেন?`)) { router.push(`${home}/students`); removeStudent(s.id); } }} className="btn-sm flex-1 border border-red-700 text-red-700 hover:bg-red-700 hover:text-white"><Trash2 size={17} aria-hidden /> মুছুন</button>}
        <Link href={`${home}/students/${s.id}/edit`} className="btn-sm btn-brand flex-1"><Pencil size={17} aria-hidden /> তথ্য বদলান</Link>
      </Identity>
      <RecordTabs label="শিক্ষার্থীর তথ্যের ভাগ" tabs={tabs} tab={tab} onTab={setTab} />

      <div className={`gap-5 xl:grid-cols-2 print:mt-2 print:grid print:grid-cols-1 print:gap-2 ${tab === "details" ? "grid" : "hidden"}`}>
        {!info.fatherName && <Card title="ভর্তি ফরমের তথ্য" className="xl:col-span-2"><p className="text-muted">এই শিক্ষার্থীর বাবা-মা, ঠিকানা ও অন্যান্য তথ্য এখনো লেখা হয়নি। “তথ্য বদলান” চেপে লিখতে পারবেন।</p></Card>}
        <Family info={info} />
        <AnswerCards info={info} sections={sections.filter((x) => !["personal", "father", "mother", "guardian"].includes(x.id))} />
      </div>
      <div className="print:hidden">
        {tab === "attendance" && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-lg font-medium">{rate !== null && `${formatMonth(month)} মাসে ${num(rate)}% দিন উপস্থিত`}</p><MonthPicker record={record} month={month} onMonth={setMonth} /></div>
            <AttendanceRecord record={record} month={month} onMonth={setMonth} />
          </>
        )}
        {tab === "leaves" && <Card title="ছুটির আবেদন"><LeaveItems leaves={record.leaves} /></Card>}
        {tab === "fees" && (s.lillah ? <Card title="লিল্লাহ বোর্ডিং"><p>এই শিক্ষার্থীর থাকা, খাওয়া ও পড়ার খরচ {school.terms.place} বহন করে। কোনো ফি নেই।</p></Card> : (
          <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.6fr]">
            <Card title="এখন বাকি">
              <p className={`font-display text-4xl font-bold ${owed ? "text-red-800" : "text-green-900"}`}>{taka(owed)}</p>
              <p className="mt-1 text-muted">{owed ? `${num(s.due)} মাসের ফি` : "সব মাসের ফি পরিশোধ আছে।"}</p>
              {owed > 0 && <button type="button" onClick={() => setPaying(true)} className="btn-sm btn-brand mt-4"><Wallet size={17} aria-hidden /> ফি নিন</button>}
            </Card>
            <FeeMonths s={s} />
          </div>
        ))}
        {tab === "tests" && <StudentTests record={record} />}
        {tab === "results" && (small ? <EvaluationCard items={record.evaluation} /> : exam ? <ExamRecord exams={record.exams} exam={exam} onPick={setExam} /> : <Card><Empty>কোনো পরীক্ষার ফল নেই।</Empty></Card>)}
        {tab === "hifz" && <HifzRecord record={record} />}
      </div>
      <FeeDialog student={paying ? s : null} onClose={() => setPaying(false)} />
      <Signatures names={["অভিভাবকের", school.terms.headOf]} />
    </div>
  );
}

/** Parents, and whoever else is the guardian. */
function Family({ info }: { info: Info }) {
  const guardian = info.guardian ?? "father";
  const people = [
    { key: "father", relation: "বাবা" },
    { key: "mother", relation: "মা" },
    ...(guardian === "other" ? [{ key: "guardian", relation: info.guardianRelation ?? "" }] : []),
  ].filter((p) => info[`${p.key}Name`]);
  if (people.length === 0) return null;
  return (
    <Card title="বাবা, মা ও অভিভাবক" className="xl:col-span-2 print:col-span-1">
      <ul className="-my-4 divide-y divide-line print:-my-1">
        {people.map(({ key, relation }) => {
          const name = info[`${key}Name`];
          const photo = info[`${key}Photo`];
          const more: [string, React.ReactNode][] = [
            ["মোবাইল", info[`${key}Phone`] && <a href={`tel:${info[`${key}Phone`]}`} className="text-brand hover:underline print:text-ink">{digits(info[`${key}Phone`])}</a>],
            ["পেশা", info[`${key}Job`]],
            key === "guardian" ? ["ঠিকানা", info.guardianAddress] : ["এনআইডি", info[`${key}Nid`] && digits(info[`${key}Nid`])],
          ];
          return (
            <li key={key} className="grid items-center gap-x-6 gap-y-3 py-4 md:grid-cols-[1.4fr_2fr] print:grid-cols-[1.4fr_2fr] print:py-1.5">
              <span className="flex items-center gap-3">
                {photo ? <img src={photo} alt="" className="size-13 shrink-0 rounded-full object-cover print:size-10" /> : <Initial name={name} className="size-13 text-lg print:size-10" />}
                <span className="min-w-0 leading-snug"><span className="block font-semibold">{name}</span><span className="text-muted">{relation}</span>{(key === guardian || key === "guardian") && <span className="ml-2 rounded-md bg-brand-tint px-2 py-0.5 text-sm font-medium text-brand">অভিভাবক</span>}</span>
              </span>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 print:grid-cols-3">
                {more.filter(([, v]) => v).map(([k, v]) => <div key={k} className="min-w-0 leading-snug"><dt className="text-sm text-muted">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}
              </dl>
            </li>
          );
        })}
      </ul>
      {info.emergencyPhone && <p className="mt-6 border-t border-line pt-4 print:mt-2 print:pt-1">জরুরি প্রয়োজনে আরেকটি মোবাইল: <a href={`tel:${info.emergencyPhone}`} className="font-semibold text-brand hover:underline print:text-ink">{digits(info.emergencyPhone)}</a></p>}
    </Card>
  );
}
