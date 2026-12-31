"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowDownUp, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { StudentAvatar } from "@/components/student-avatar";
import { digits, num } from "@/lib/admin/data";
import { hifzPosition, todayLabel, type Student } from "@/lib/panel/data";
import { evaluationOf, LEVELS } from "@/lib/panel/student";
import { ABSENT } from "@/lib/panel/class-test";
import { ANNUAL, gradeOf, halfYearly, satPast, sheetOf } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";

const PAGE = 5;
const GOOD = "bg-green-100 text-green-900";
const BAD = "bg-red-100 text-red-900";
const WAIT = "bg-orange-100 text-orange-900";
const NONE = "bg-slate-100 text-slate-700";
const TODAY_LOOK = { present: GOOD, late: WAIT, leave: NONE, absent: BAD };
const RESULT = { pending: "অনুমোদনের অপেক্ষায়", approved: "প্রকাশিত", rejected: "ফেরত এসেছে" };

type Row = { s: Student; score: number | null; cells: string[]; state: [string, string] };

/** One class of the teacher at a time: marks, hifz or a small child's remarks, whichever that class has. */
export function ClassTable({ className }: { className: string }) {
  const panel = usePanel();
  const { me, groups, exams, gradedGroups, firstSubjects, madrasa, small, hifzEntries, isTaken, teacherHome: home } = panel;
  const [key, setKey] = useState("");
  const [sort, setSort] = useState<{ by: "roll" | "score"; down: boolean }>({ by: "roll", down: false });
  const [page, setPage] = useState(0);
  const group = groups.find((g) => g.key === key) ?? groups[0];
  if (!group) return <Card title="শিক্ষার্থীদের অবস্থা" className={className}><Empty>আপনার শ্রেণিতে এখনো কোনো শিক্ষার্থী নেই।</Empty></Card>;

  const today = (s: Student): [string, string] => (isTaken(group.key) && s.today ? [todayLabel(s.today), TODAY_LOOK[s.today]] : ["হাজিরা বাকি", NONE]);
  let title = "শিক্ষার্থীদের অবস্থা";
  let note = "";
  let columns: string[] = [];
  let stateName = "আজ";
  let more = { to: "students", label: "সবাইকে দেখুন" };
  let rowOf = (s: Student): Omit<Row, "s"> => ({ score: null, cells: [], state: today(s) });

  const annual = exams.find((e) => e.id === ANNUAL && e.classes.includes(group.className));
  const past = exams.find((e) => e.past);
  if (!small && annual && gradedGroups.some((g) => g.key === group.key)) {
    // The sheet the teacher sent, or before that the half-yearly marks the students see.
    const { result, value } = sheetOf(panel, annual, group.className, group.section, me.subject);
    const subject = firstSubjects(group.className).indexOf(me.subject);
    title = "শিক্ষার্থীদের নম্বর";
    note = `${me.subject}, ${result ? `${result.exam} (${RESULT[result.status]})` : "অর্ধবার্ষিক পরীক্ষা"}`;
    columns = ["নম্বর", "গ্রেড", "পয়েন্ট"];
    stateName = "ফল";
    more = { to: `marks?class=${encodeURIComponent(group.key)}`, label: result && result.status !== "rejected" ? "নম্বর দেখুন" : "নম্বর দিন" };
    rowOf = (s) => {
      const given = result ? value(s) : "";
      const score = result ? (given === "" ? null : given === ABSENT ? 0 : Number(given)) : subject < 0 || !past || !satPast(s, past) ? null : halfYearly(s, subject);
      if (score === null) return { score, cells: ["-", "-", "-"], state: ["নম্বর নেই", NONE] };
      const { letter, point } = gradeOf(score);
      return { score, cells: [num(score), letter, digits(point.toFixed(2))], state: point ? ["পাস", GOOD] : ["ফেল", BAD] };
    };
  } else if (group.className === "হিফজ") {
    const heard = group.students.filter((s) => hifzEntries[s.id]).length;
    title = "আজকের হিফজ";
    note = `${num(group.students.length)} জনের মধ্যে ${num(heard)} জনের সবক লেখা হয়েছে`;
    columns = ["মুখস্থ", "আজকের সবক"];
    stateName = "অবস্থা";
    more = { to: "hifz", label: "সবক লিখুন" };
    rowOf = (s) => {
      const entry = hifzEntries[s.id];
      return { score: s.hifz, cells: [hifzPosition(s.hifz ?? 0), entry ? `${num(entry.sabak)} পৃষ্ঠা` : "-"], state: entry ? ["লেখা হয়েছে", GOOD] : ["বাকি", WAIT] };
    };
  } else if (small) {
    title = "শিশুদের মূল্যায়ন";
    note = "কয়টি দিকে কেমন করছে";
    columns = [...LEVELS].reverse();
    rowOf = (s) => {
      const levels = evaluationOf(s).map((e) => e.level);
      const count = (level: number) => (levels.length ? num(levels.filter((l) => l === level).length) : "-");
      return { score: levels.length ? levels.reduce((a, b) => a + b, 0) : null, cells: [count(2), count(1), count(0)], state: today(s) };
    };
  }

  const rows: Row[] = group.students.map((s) => ({ s, ...rowOf(s) }));
  const value = (r: Row) => (sort.by === "roll" ? r.s.roll : r.score ?? -1);
  rows.sort((a, b) => (value(a) - value(b)) * (sort.down ? -1 : 1) || a.s.roll - b.s.roll);
  const pages = Math.ceil(rows.length / PAGE);
  const at = Math.min(page, pages - 1);
  const shown = rows.slice(at * PAGE, at * PAGE + PAGE);

  const header = (by: "roll" | "score", label: string) => {
    const active = sort.by === by;
    const Icon = !active ? ArrowDownUp : sort.down ? ArrowDown : ArrowUp;
    return (
      <button type="button" onClick={() => { setSort({ by, down: active ? !sort.down : by === "score" }); setPage(0); }} className="-my-3 inline-flex min-h-11 items-center gap-1.5 hover:text-brand">
        {label} <Icon size={15} aria-hidden className={active ? "text-brand" : "text-muted"} />
      </button>
    );
  };
  const aria = (by: "roll" | "score") => (sort.by === by ? (sort.down ? "descending" : "ascending") : undefined);
  const arrow = "grid size-11 place-items-center rounded-md text-brand hover:bg-brand-tint disabled:opacity-35 disabled:hover:bg-transparent";

  return (
    <Card
      title={title}
      className={`flex flex-col [&>:last-child]:flex-1 ${className}`}
      action={groups.length > 1 && (
        <select value={group.key} onChange={(e) => { setKey(e.target.value); setPage(0); }} aria-label="শ্রেণি" className="field mt-0 min-h-10 w-auto">
          {groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
        </select>
      )}
    >
      <div className="-m-5 flex h-[calc(100%+2.5rem)] flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-4 px-5 py-1.5">
          <p className="text-sm text-muted">{note || group.label}</p>
          <Link href={`${home}/${more.to}`} className="py-2 text-sm font-medium text-brand hover:underline">{more.label}</Link>
        </div>
        <table className="data-table [&_td]:align-middle xl:max-2xl:[&_td]:px-3 xl:max-2xl:[&_th]:px-3 xl:max-2xl:[&_:is(td,th):first-child]:pl-5">
          <thead>
            <tr>
              <th>আইডি</th>
              <th aria-sort={aria("roll")}>{header("roll", "শিক্ষার্থী")}</th>
              {columns.map((c, i) => <th key={c} aria-sort={i ? undefined : aria("score")}>{i ? c : header("score", c)}</th>)}
              <th>{stateName}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ s, cells, state }) => (
              <tr key={s.id}>
                <td data-label="আইডি" className="font-medium text-brand tabular-nums">{digits(s.id)}</td>
                <td>
                  <span className="flex items-center gap-3">
                    <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-10 shrink-0" />
                    <span className="leading-snug"><span className="block font-semibold">{s.name}</span><span className="text-sm text-muted">রোল {num(s.roll)}</span></span>
                  </span>
                </td>
                {cells.map((c, i) => <td key={columns[i]} data-label={columns[i]} className={`whitespace-nowrap ${i ? "" : "font-semibold"}`}>{c}</td>)}
                <td data-label={stateName}><span className={`inline-block min-w-18 rounded-md px-2.5 py-1 text-center text-sm font-semibold whitespace-nowrap ${state[1]}`}>{state[0]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 border-t border-line px-5 py-2">
          <p role="status" className="text-sm text-muted">{num(rows.length)} জনের মধ্যে {num(at * PAGE + 1)} থেকে {num(at * PAGE + shown.length)}</p>
          {pages > 1 && (
            <nav aria-label="পাতা" className="flex items-center gap-1">
              <button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label="আগের পাতা" className={arrow}><ChevronLeft size={19} /></button>
              <span className="grid h-9 min-w-9 place-items-center rounded-md bg-brand px-2 font-semibold text-white">{num(at + 1)}<span className="sr-only"> নম্বর পাতা, মোট {num(pages)}</span></span>
              <button type="button" disabled={at === pages - 1} onClick={() => setPage(at + 1)} aria-label="পরের পাতা" className={arrow}><ChevronRight size={19} /></button>
            </nav>
          )}
        </div>
      </div>
    </Card>
  );
}
