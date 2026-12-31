"use client";

import { Card, Empty, PageHead } from "@/components/admin/ui";
import { num } from "@/lib/admin/data";
import { TODAY, WEEKDAYS, weekdayOf } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { groupLabel, groupOf, roomLabel } from "@/lib/panel/timetable";

export default function Routine() {
  const { groups, lessons, periods, me, week } = usePanel();
  const today = weekdayOf(TODAY);
  const own = lessons.filter((l) => l.teacherId === me.id);
  if (own.length === 0) return <><PageHead title="সাপ্তাহিক রুটিন" /><Card><Empty>আপনার রুটিন এখনো তৈরি হয়নি।</Empty></Card></>;
  return (
    <>
      <PageHead title="সাপ্তাহিক রুটিন" text={`${me.name}, ${week.length === 6 ? "শুক্রবার" : "শুক্র ও শনিবার"} ছুটি`} />
      <div className={`grid gap-4 ${week.length === 6 ? "md:grid-cols-3 xl:grid-cols-6" : "md:grid-cols-5"}`}>
        {week.map((d) => (
          <section key={d} className={`min-w-0 rounded-md border bg-white ${d === today ? "border-brand ring-1 ring-brand" : "border-line"}`}>
            <h2 className={`px-3 py-2.5 text-center text-lg font-semibold ${d === today ? "bg-brand text-white" : "bg-brand-tint"}`}>{WEEKDAYS[d]}{d === today && <span className="text-sm font-normal"> (আজ)</span>}</h2>
            <ol className="divide-y divide-line px-3">
              {periods.map((time, i) => {
                const l = own.find((x) => x.day === d && x.period === i);
                const count = l && groups.find((g) => g.key === groupOf(l))?.students.length;
                return (
                  <li key={time} className="flex items-baseline justify-between gap-3 py-3 md:block">
                    <span className="block text-sm whitespace-nowrap text-muted">{time}</span>
                    {l ? <span className="leading-snug max-md:text-right"><span className="block font-semibold">{groupLabel(l)}</span><span className="block text-sm text-muted">{l.subject}</span><span className="block text-sm text-muted">{[l.room && roomLabel(l.room), count && `${num(count)} জন`].filter(Boolean).join(", ")}</span></span> : <span className="text-muted">ফাঁকা</span>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
