"use client";

import { Card, Empty, PageHead } from "@/components/admin/ui";
import { classLabel, TODAY, WEEKDAYS, weekdayOf } from "@/lib/panel/data";
import { useStudent } from "@/lib/panel/student";
import { roomLabel } from "@/lib/panel/timetable";

export default function MyRoutine() {
  const { s, week, lessonsOn } = useStudent();
  const today = weekdayOf(TODAY);
  if (lessonsOn(week[0]).length === 0) return <><PageHead title="ক্লাস রুটিন" /><Card><Empty>এই শ্রেণির রুটিন এখনো তৈরি হয়নি।</Empty></Card></>;
  return (
    <>
      <PageHead title="ক্লাস রুটিন" text={`${classLabel(s.className)} (${s.section}), ${week.length === 6 ? "শুক্রবার" : "শুক্র ও শনিবার"} ছুটি`} />
      <div className={`grid gap-4 ${week.length === 6 ? "md:grid-cols-3 2xl:grid-cols-6" : "md:grid-cols-3 xl:grid-cols-5"}`}>
        {week.map((d) => (
          <section key={d} className={`min-w-0 rounded-md border bg-white ${d === today ? "border-brand ring-1 ring-brand max-md:order-first" : "border-line"}`}>
            <h2 className={`px-3 py-2.5 text-center text-lg font-semibold ${d === today ? "bg-brand text-white" : "bg-brand-tint"}`}>{WEEKDAYS[d]}{d === today && <span className="text-sm font-normal"> (আজ)</span>}</h2>
            <ol className="divide-y divide-line px-3">
              {lessonsOn(d).map((l) => (
                <li key={l.time} className="flex items-baseline gap-4 py-3 md:block">
                  <span className="w-26 shrink-0 text-sm whitespace-nowrap text-muted tabular-nums md:block">{l.time}</span>
                  {l.subject ? <span className="leading-snug"><span className="block font-semibold">{l.subject}</span><span className="block text-sm text-muted">{l.teacher}</span>{l.room && <span className="text-sm text-muted">{roomLabel(l.room)}</span>}</span> : <span className="text-muted">ফাঁকা</span>}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
