"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, formatMonth, num } from "@/lib/admin/data";
import { THIS_MONTH, TODAY, WEEKDAY_SHORT, type PanelEvent } from "@/lib/panel/data";
import { EVENT_KINDS, eventDates, isOn, upcoming } from "@/lib/panel/events";

/** The next events, each opening its details on the events page. */
export function EventList({ events, home }: { events: PanelEvent[]; home: string }) {
  const next = upcoming(events).slice(0, 4);
  return next.length === 0 ? <p className="mt-2 text-muted">সামনে কোনো অনুষ্ঠান নেই।</p> : (
    <ul className="mt-3 space-y-4">
      {next.map((e) => (
        <li key={e.id} className="flex items-center justify-between gap-4 border-l-3 pl-3" style={{ borderColor: EVENT_KINDS[e.kind].color }}>
          {e.photo && <img src={e.photo} alt="" className="size-14 shrink-0 rounded-md object-cover" />}
          <div className="min-w-0 flex-1">
            <p>{eventDates(e)}</p>
            <p className="font-semibold break-words">{e.title}</p>
            <p className="line-clamp-1 text-sm text-muted">{e.text}</p>
          </div>
          <Link href={`${home}/events?show=${e.id}`} aria-label={`${e.title}: বিস্তারিত দেখুন`} className="inline-flex min-h-10 shrink-0 items-center rounded-md bg-brand-tint px-4 text-sm font-semibold transition-colors hover:bg-brand hover:text-white">দেখুন</Link>
        </li>
      ))}
    </ul>
  );
}

/** home: the panel's address, to list the coming events below; without it only the days show. */
export function Calendar({ events, week, home }: { events: PanelEvent[]; week: number[]; home?: string }) {
  const [month, setMonth] = useState(THIS_MONTH);
  const [y, m] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const arrow = "grid size-10 place-items-center rounded-full bg-white text-brand shadow-sm hover:bg-brand hover:text-white";
  return (
    <div className={home ? "lg:max-xl:grid lg:max-xl:grid-cols-2 lg:max-xl:gap-x-10" : ""}>
      <div>
      <div className="flex items-center justify-between rounded-full bg-brand/10 p-1">
        <button type="button" onClick={() => setMonth(addMonths(month, -1))} aria-label="আগের মাস" className={arrow}><ChevronLeft size={20} /></button>
        <p aria-live="polite" className="font-semibold">{formatMonth(month)}</p>
        <button type="button" onClick={() => setMonth(addMonths(month, 1))} aria-label="পরের মাস" className={arrow}><ChevronRight size={20} /></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAY_SHORT.map((d, i) => <span key={d} className={`pb-1 text-sm font-semibold ${week.includes(i) ? "" : "text-red-700"}`}>{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const event = events.find((e) => isOn(e, date));
          const weekend = !week.includes((blanks + i) % 7);
          return (
            <span key={date} title={event?.title} aria-current={date === TODAY ? "date" : undefined} className={`mx-auto grid place-items-center rounded-md size-10 2xl:size-11 ${date === TODAY ? "bg-brand font-semibold text-white" : event ? "bg-accent font-semibold text-ink" : weekend ? "text-red-700" : ""}`}>
              {num(i + 1)}
              {event && <span className="sr-only">{event.title}</span>}
            </span>
          );
        })}
      </div>
      </div>
      {home && <div>
      <h3 className="mt-5 border-t border-line pt-4 text-lg font-semibold lg:max-xl:mt-0 lg:max-xl:border-0 lg:max-xl:pt-1">সামনের অনুষ্ঠান</h3>
      <EventList events={events} home={home} />
      </div>}
    </div>
  );
}
