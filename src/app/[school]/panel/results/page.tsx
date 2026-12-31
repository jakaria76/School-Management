"use client";

import { Empty, PageHead } from "@/components/admin/ui";
import Link from "next/link";
import { paperQuery } from "@/components/panel/exam-sheet";
import { DecisionButtons } from "@/components/panel/parts";
import { num } from "@/lib/admin/data";
import { resultLabel } from "@/lib/panel/data";
import { ANNUAL } from "@/lib/panel/exams";
import { usePanel } from "@/lib/panel/store";

export default function Results() {
  const { results, sections, decideResult, home } = usePanel();
  return (
    <>
      <PageHead title="ফল অনুমোদন" text="শিক্ষকের দেওয়া নম্বর অনুমোদন করলে শিক্ষার্থীরা ফল দেখতে পাবে। শ্রেণির নামে চাপলে সবার নম্বর দেখা যায়।" />
      <div className="rounded-md border border-line bg-white">
        {results.length === 0 ? <Empty>কোনো ফল জমা নেই।</Empty> : (
          <table className="data-table">
            <thead><tr><th>শ্রেণি ও বিষয়</th><th>শিক্ষক</th><th>পরীক্ষা</th><th className="num">শিক্ষার্থী</th><th className="num">গড়</th><th>সিদ্ধান্ত</th></tr></thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`${home}/exams/marks${paperQuery({ exam: r.examId ?? ANNUAL, className: r.className, section: r.section ?? sections.find((s) => s.className === r.className)?.name ?? "", subject: r.subject })}`} className="inline-flex min-h-9 items-center font-semibold text-brand hover:underline">{resultLabel(r)}, {r.subject}</Link></td>
                  <td data-label="শিক্ষক">{r.teacher}</td>
                  <td data-label="পরীক্ষা">{r.exam}</td>
                  <td data-label="শিক্ষার্থী" className="num">{num(r.students)}</td>
                  <td data-label="গড়" className="num">{num(r.average)}</td>
                  <td><DecisionButtons status={r.status} subject={`${resultLabel(r)} ${r.subject}`} approved="প্রকাশিত" rejected="ফেরত" onDecide={(d) => decideResult(r.id, d)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
