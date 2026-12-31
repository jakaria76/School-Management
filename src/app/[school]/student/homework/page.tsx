"use client";

import { Check, Circle } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { formatDate, num } from "@/lib/admin/data";
import { TODAY, type Homework } from "@/lib/panel/data";
import { useStudent } from "@/lib/panel/student";

const daysLeft = (due: string) => Math.round((Date.parse(due) - Date.parse(TODAY)) / 864e5);

export default function MyHomework() {
  const { tasks, isDone, toggleDone, homeworkBy, small } = useStudent();
  const open = tasks.filter((h) => h.due >= TODAY);
  const past = tasks.filter((h) => h.due < TODAY).reverse();
  const left = open.filter((h) => !isDone(h.id)).length;
  const item = (h: Homework, active: boolean) => {
    const done = isDone(h.id);
    const days = daysLeft(h.due);
    return (
      <li key={h.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 py-5">
        <div className="min-w-0 flex-1 basis-64">
          <p className="text-sm text-muted">{small ? "শ্রেণি শিক্ষক" : homeworkBy(h)?.subject}, {homeworkBy(h)?.name}</p>
          <h3 className="text-lg font-semibold break-words">{h.title}</h3>
          <p className="mt-1 break-words whitespace-pre-line">{h.text}</p>
          <p className="mt-2 text-sm"><span className="font-semibold">জমা {formatDate(h.due)}</span>{active && <span className={days <= 1 && !done ? "font-semibold text-red-800" : "text-muted"}>, {days === 0 ? "আজই শেষ দিন" : `${num(days)} দিন বাকি`}</span>}</p>
        </div>
        {active && (
          <button type="button" aria-pressed={done} onClick={() => toggleDone(h.id)} aria-label={`${h.title}: শেষ করেছি`} className={`btn-sm ${done ? "border border-green-300 bg-green-50 text-green-900" : "btn-line"}`}>
            {done ? <Check size={18} aria-hidden /> : <Circle size={18} aria-hidden />} শেষ করেছি
          </button>
        )}
      </li>
    );
  };
  return (
    <>
      <PageHead title="হোমওয়ার্ক" text={left ? `${num(left)}টি কাজ বাকি আছে` : "কোনো কাজ বাকি নেই"} />
      <div className="grid max-w-4xl gap-5">
        <Card title="এখনকার কাজ">{open.length === 0 ? <Empty>এখন কোনো হোমওয়ার্ক নেই।</Empty> : <ul className="-my-5 divide-y divide-line">{open.map((h) => item(h, true))}</ul>}</Card>
        {past.length > 0 && <Card title="আগের কাজ"><ul className="-my-5 divide-y divide-line">{past.map((h) => item(h, false))}</ul></Card>}
      </div>
      <p className="mt-4 text-sm text-muted">&quot;শেষ করেছি&quot; চিহ্ন শুধু নিজের হিসাব রাখার জন্য।</p>
    </>
  );
}
