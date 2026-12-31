"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { MarkBar } from "@/components/panel/test-board";
import { formatDate, num } from "@/lib/admin/data";
import { studentTests } from "@/lib/panel/class-test";
import { WEEKDAYS, weekdayOf } from "@/lib/panel/data";
import type { StudentRecord } from "@/lib/panel/student";

type Result = ReturnType<typeof studentTests>["results"][number];
const Mark = ({ result: { mark, test } }: { result: Result }) => (mark === null ? <span className="font-semibold text-red-700">অনুপস্থিত</span> : <span className="whitespace-nowrap"><strong className="font-display text-3xl font-bold text-brand">{num(mark)}</strong><span className="text-muted"> / {num(test.full)}</span></span>);

/** One student's class tests, to read only. */
export function StudentTests({ record: { tests, s } }: { record: StudentRecord }) {
  const { results, coming, waiting, average, best, sat } = studentTests(tests, s);
  const [subject, setSubject] = useState("");
  const subjects = [...new Set(results.map((r) => r.test.subject))];
  const shown = results.filter((r) => !subject || r.test.subject === subject);
  const stats = [["টেস্ট দিয়েছে", `${num(sat)}টি`], ["গড়", average === null ? "-" : `${num(average)}%`], ["সবচেয়ে ভালো", best === null ? "-" : `${num(best)}%`], ["সামনে আছে", `${num(coming.length)}টি`]];
  return (
    <>
      <dl className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="stat rounded-md border border-line bg-white p-4"><dt className="text-muted">{k}</dt><dd className="font-display text-2xl font-bold">{v}</dd></div>)}</dl>
      <div className="grid items-start gap-5 xl:grid-cols-[1.8fr_1fr]">
        <Card title="ফল" action={subjects.length > 1 && <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="বিষয়" className="field mt-0 min-h-10 w-auto"><option value="">সব বিষয়</option>{subjects.map((x) => <option key={x}>{x}</option>)}</select>}>
          {shown.length === 0 ? <Empty>এখনো কোনো ফল প্রকাশ হয়নি।</Empty> : (
            <ul className="-my-5 divide-y divide-line">
              {shown.map((r) => (
                <li key={r.test.id} className="py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 leading-snug"><h3 className="text-lg font-semibold">{r.test.subject}</h3><p className="text-sm break-words text-muted">{r.test.title}, {formatDate(r.test.date)}</p></div>
                    <Mark result={r} />
                  </div>
                  {r.mark !== null && <MarkBar share={r.mark / r.test.full} className="mt-3 w-full" />}
                  <p className="mt-2 text-sm text-muted">শ্রেণির গড় {r.average === null ? "-" : num(r.average)}, সর্বোচ্চ {r.high === null ? "-" : num(r.high)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="সামনের টেস্ট">
          {coming.length === 0 ? <Empty>সামনে কোনো ক্লাস টেস্ট নেই।</Empty> : (
            <ul className="-my-4 divide-y divide-line">
              {coming.map((t) => (
                <li key={t.id} className="py-4 leading-snug">
                  <h3 className="font-semibold">{t.subject}</h3>
                  <p className="text-sm break-words text-muted">{t.title}, পূর্ণমান {num(t.full)}</p>
                  <p className="mt-1.5 flex items-center gap-2 font-medium"><CalendarClock size={17} aria-hidden className="shrink-0 text-brand" /> {WEEKDAYS[weekdayOf(t.date)]}, {formatDate(t.date)}</p>
                  {t.topics && <p className="mt-2 rounded-md bg-brand-tint p-3 text-sm break-words whitespace-pre-line">{t.topics}</p>}
                </li>
              ))}
            </ul>
          )}
          {waiting.length > 0 && <div className="mt-5 border-t border-line pt-4"><h3 className="mb-2 font-semibold">ফল এখনো আসেনি</h3><ul className="space-y-1 text-muted">{waiting.map((t) => <li key={t.id}>{t.subject}, {formatDate(t.date)}</li>)}</ul></div>}
        </Card>
      </div>
    </>
  );
}

/** The newest results, for the dashboard and profile; nothing before the first one. */
export function LatestTests({ record: { tests, s }, action, className }: { record: StudentRecord; action: React.ReactNode; className?: string }) {
  const { results } = studentTests(tests, s);
  if (results.length === 0) return null;
  return (
    <Card title="ক্লাস টেস্টের ফল" action={action} className={className}>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))] gap-4">
        {results.slice(0, 3).map((r) => (
          <li key={r.test.id} className="rounded-md bg-brand-tint p-4">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0 leading-snug"><h3 className="font-semibold">{r.test.subject}</h3><p className="text-sm break-words text-muted">{r.test.title}</p></div><Mark result={r} /></div>
            <p className="mt-2 text-sm text-muted">{formatDate(r.test.date)}, শ্রেণির গড় {r.average === null ? "-" : num(r.average)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
