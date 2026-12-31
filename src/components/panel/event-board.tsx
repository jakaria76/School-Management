"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, CircleCheck, Clock, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { EventForm } from "@/components/panel/event-form";
import { addMonths, digits, formatDate, formatMonth, monthName, num } from "@/lib/admin/data";
import { closedDay, datesOf } from "@/lib/panel/attendance";
import { THIS_MONTH, TODAY, WEEKDAY_SHORT, WEEKDAYS, weekdayOf, type PanelEvent } from "@/lib/panel/data";
import { EVENT_KINDS, eventDates, eventTime, eventWhen, isOn, lastDate, upcoming } from "@/lib/panel/events";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

const tint = (e: PanelEvent, share: number) => `color-mix(in oklab, ${EVENT_KINDS[e.kind].color} ${share}%, white)`;
const SHOWN = 3; // events named in one day of the calendar

const KindBadge = ({ event }: { event: PanelEvent }) => (
  <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-sm font-medium" style={{ background: tint(event, 14) }}><span aria-hidden className="size-2 rounded-full" style={{ background: EVENT_KINDS[event.kind].color }} />{EVENT_KINDS[event.kind].label}</span>
);

/** The events page. Everyone reads the same one; only the head adds and changes. */
export function EventBoard({ manage = false }: { manage?: boolean }) {
  return <Suspense><Board manage={manage} /></Suspense>;
}

function Board({ manage }: { manage: boolean }) {
  const panel = usePanel();
  const { events, removeEvent } = panel;
  const asked = useSearchParams().get("show") ?? "";
  const [open, setOpen] = useState(asked);
  const [month, setMonth] = useState(() => events.find((e) => e.id === asked)?.date.slice(0, 7) ?? THIS_MONTH);
  const [day, setDay] = useState("");
  const [tab, setTab] = useState<"next" | "past">("next");
  const [editing, setEditing] = useState<{ event?: PanelEvent; date?: string } | null>(null);
  const [message, setMessage] = useState("");

  const next = upcoming(events);
  const past = events.filter((e) => lastDate(e) < TODAY).reverse();
  const listed = day ? events.filter((e) => isOn(e, day)) : tab === "next" ? next : past;
  const closed = day ? closedDay(panel, day) : null;
  const shown = events.find((e) => e.id === open);
  const turn = (to: string) => { setMonth(to); setDay(""); };
  const arrow = "grid size-11 place-items-center rounded-md border border-slate-400 hover:border-brand hover:text-brand";

  return (
    <div className="dash">
      <PageHead title="অনুষ্ঠান" text={next.length ? `সামনে ${num(next.length)}টি অনুষ্ঠান` : "সামনে কোনো অনুষ্ঠান নেই"}>
        {manage && <button type="button" onClick={() => setEditing({ date: day })} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন অনুষ্ঠান</button>}
      </PageHead>
      <p role="status" className={message ? "mb-5 flex items-center gap-2 rounded-md border border-green-300 bg-green-50 px-4 py-3 font-medium text-green-900" : "sr-only"}>{message && <CircleCheck size={19} aria-hidden />}{message}</p>
      <div className="grid items-start gap-5 xl:grid-cols-[23rem_1fr] 2xl:grid-cols-[26rem_1fr]">
        <section className="min-w-0 rounded-md border border-line bg-white p-4 sm:p-5 xl:order-last">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 aria-live="polite" className="mr-auto text-xl font-bold">{formatMonth(month)}</h2>
            <button type="button" onClick={() => turn(addMonths(month, -1))} aria-label="আগের মাস" className={arrow}><ChevronLeft size={19} /></button>
            <button type="button" onClick={() => turn(addMonths(month, 1))} aria-label="পরের মাস" className={arrow}><ChevronRight size={19} /></button>
            <button type="button" onClick={() => { setMonth(THIS_MONTH); setDay(TODAY); }} className="btn-sm btn-line">আজ</button>
          </div>
          <div className="grid grid-cols-7 border-t border-l border-line">
            {WEEKDAY_SHORT.map((d, i) => <span key={d} className={`border-r border-b border-line bg-brand-tint py-2 text-center text-sm font-semibold ${panel.week.includes(i) ? "" : "text-red-700"}`}>{d}</span>)}
            {Array.from({ length: weekdayOf(`${month}-01`) }, (_, i) => <span key={i} className="border-r border-b border-line bg-slate-50" />)}
            {datesOf(month).map((date) => {
              const on = events.filter((e) => isOn(e, date));
              const off = closedDay(panel, date);
              const publicHoliday = off?.holiday && !on.some((e) => e.kind === "holiday") ? off.holiday : "";
              return (
                <div key={date} className={`relative min-h-14 min-w-0 border-r border-b border-line p-1 transition-colors md:min-h-28 ${date === day ? "bg-brand/10 ring-2 ring-brand ring-inset" : off ? "bg-slate-50 hover:bg-brand-tint" : "hover:bg-brand-tint"}`}>
                  <button type="button" aria-pressed={date === day} onClick={() => setDay(date === day ? "" : date)} aria-label={`${formatDate(date)}${on.length ? `, ${num(on.length)}টি অনুষ্ঠান` : publicHoliday && `, ${publicHoliday}`}`} aria-current={date === TODAY ? "date" : undefined} className="absolute inset-0" />
                  <span aria-hidden className={`pointer-events-none relative ml-auto grid size-7 place-items-center rounded-full text-sm font-semibold max-md:mx-auto ${date === TODAY ? "bg-brand text-white" : off ? "text-red-700" : ""}`}>{num(Number(date.slice(8)))}</span>
                  <span aria-hidden className="pointer-events-none relative flex justify-center gap-0.5 pt-0.5 md:hidden">
                    {on.slice(0, SHOWN).map((e) => <span key={e.id} className="size-2 rounded-full" style={{ background: EVENT_KINDS[e.kind].color }} />)}
                    {publicHoliday && <span className="size-2 rounded-full bg-red-600" />}
                  </span>
                  <div className="pointer-events-none relative mt-1 space-y-1 max-md:hidden">
                    {publicHoliday && <span aria-hidden className="block truncate px-1.5 text-xs font-medium text-red-700">{publicHoliday}</span>}
                    {on.slice(0, SHOWN).map((e) => <button key={e.id} type="button" onClick={() => setOpen(e.id)} title={e.title} className="pointer-events-auto block w-full truncate rounded-sm border-l-3 px-1.5 py-1 text-left text-xs font-medium hover:underline" style={{ background: tint(e, 14), borderColor: EVENT_KINDS[e.kind].color }}>{e.title}</button>)}
                    {on.length > SHOWN && <span aria-hidden className="block px-1.5 text-xs font-semibold text-brand">আরও {num(on.length - SHOWN)}টি</span>}
                  </div>
                </div>
              );
            })}
            {Array.from({ length: 6 - weekdayOf(datesOf(month).at(-1)!) }, (_, i) => <span key={`e${i}`} className="border-r border-b border-line bg-slate-50" />)}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">{Object.values(EVENT_KINDS).map((k) => <li key={k.label} className="flex items-center gap-2"><span aria-hidden className="size-2.5 rounded-full" style={{ background: k.color }} />{k.label}</li>)}</ul>
        </section>

        <section className="min-w-0 rounded-md border border-line bg-white">
          {day ? (
            <div className="flex min-h-16 items-center justify-between gap-3 border-b border-line px-5 py-2">
              <h2 className="text-lg leading-snug font-semibold">{formatDate(day)}<span className="block text-sm font-normal text-muted">{WEEKDAYS[weekdayOf(day)]}{closed && `, ${closed.holiday ?? "সাপ্তাহিক ছুটি"}`}</span></h2>
              <button type="button" onClick={() => setDay("")} className="btn-sm btn-line min-h-10 shrink-0">সব দেখুন</button>
            </div>
          ) : (
            <div role="group" aria-label="কোন অনুষ্ঠান" className="flex border-b border-line px-2">
              {([["next", "সামনে", next.length], ["past", "শেষ হয়েছে", past.length]] as const).map(([key, label, n]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`-mb-px min-h-14 flex-1 border-b-2 px-3 font-medium ${tab === key ? "border-brand text-brand" : "border-transparent text-muted hover:text-brand"}`}>{label} ({num(n)})</button>)}
            </div>
          )}
          {listed.length === 0 ? <div className="px-5"><Empty>{day ? "এই দিনে কোনো অনুষ্ঠান নেই।" : "কোনো অনুষ্ঠান নেই।"}</Empty></div> : (
            <ul className="divide-y divide-line">
              {listed.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => { setOpen(e.id); setMonth(day ? month : e.date.slice(0, 7)); }} className="flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-brand-tint/60">
                    <span className="grid w-16 shrink-0 rounded-md py-2 text-center leading-tight" style={{ background: tint(e, 14) }}><span className="font-display text-2xl font-bold">{num(Number(e.date.slice(8)))}</span><span className="text-xs">{monthName(e.date)}</span><span className="text-xs">{digits(e.date.slice(0, 4))}</span></span>
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="line-clamp-2 font-semibold break-words">{e.title}</span>
                      <span className="mt-1 block text-sm text-muted">{e.until ? `${formatDate(e.until)} পর্যন্ত` : eventTime(e)}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-2 text-sm"><KindBadge event={e} /><span className="font-medium">{eventWhen(e)}</span></span>
                    </span>
                    {e.photo && <img src={e.photo} alt="" className="size-16 shrink-0 rounded-md object-cover" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {manage && day && <div className="border-t border-line p-4"><button type="button" onClick={() => setEditing({ date: day })} className="btn-sm btn-line w-full"><Plus size={18} aria-hidden /> এই দিনে যোগ করুন</button></div>}
        </section>
      </div>
      {shown && !editing && (
        <EventDetails key={shown.id} event={shown} onClose={() => setOpen("")}>
          {manage && <>
            <button type="button" onClick={() => { if (!ask(`"${shown.title}" মুছবেন? শিক্ষক ও শিক্ষার্থীরাও আর দেখবে না।`)) return; removeEvent(shown.id); setOpen(""); setMessage("অনুষ্ঠানটি মোছা হয়েছে।"); }} className="btn-sm border border-red-700 text-red-700 hover:bg-red-700 hover:text-white"><Trash2 size={17} aria-hidden /> মুছুন</button>
            <button type="button" onClick={() => { setEditing({ event: shown }); setOpen(""); }} className="btn-sm btn-brand"><Pencil size={17} aria-hidden /> বদলান</button>
          </>}
        </EventDetails>
      )}
      {editing && <EventForm {...editing} onClose={() => setEditing(null)} onSaved={(e) => { turn(e.date.slice(0, 7)); setTab(lastDate(e) < TODAY ? "past" : "next"); setMessage(editing.event ? "বদল সেভ হয়েছে।" : "অনুষ্ঠান যোগ হয়েছে। শিক্ষক ও শিক্ষার্থীরা এখন দেখতে পাবে।"); }} />}
    </div>
  );
}

function EventDetails({ event: e, onClose, children }: { event: PanelEvent; onClose: () => void; children?: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} onClose={onClose} aria-label={e.title} className="m-auto max-h-[94dvh] w-[min(94vw,42rem)] rounded-md bg-white text-ink shadow-xl backdrop:bg-black/50">
      <div className="relative">
        {e.photo ? <img src={e.photo} alt={e.title} className="max-h-[24rem] w-full bg-slate-100 object-contain" /> : <div className="grid h-32 place-items-center" style={{ background: tint(e, 18) }}><CalendarDays size={44} aria-hidden style={{ color: EVENT_KINDS[e.kind].color }} /></div>}
        <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="বন্ধ করুন" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white shadow-md hover:text-red-700"><X size={22} /></button>
      </div>
      <div className="p-5 sm:p-7">
        <p className="flex flex-wrap items-center gap-3"><KindBadge event={e} /><span className="font-medium">{eventWhen(e)}</span></p>
        <h2 className="mt-3 text-2xl font-bold break-words">{e.title}</h2>
        <ul className="mt-4 space-y-2.5">
          <li className="flex gap-3"><CalendarDays size={20} aria-hidden className="mt-0.5 shrink-0 text-brand" />{!e.until && `${WEEKDAYS[weekdayOf(e.date)]}, `}{eventDates(e)}</li>
          <li className="flex gap-3"><Clock size={20} aria-hidden className="mt-0.5 shrink-0 text-brand" />{eventTime(e)}</li>
          {e.place && <li className="flex gap-3 break-words"><MapPin size={20} aria-hidden className="mt-0.5 shrink-0 text-brand" /><span className="min-w-0">{e.place}</span></li>}
        </ul>
        {e.text && <p className="mt-5 border-t border-line pt-5 break-words whitespace-pre-line">{e.text}</p>}
        {children && <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">{children}</div>}
      </div>
    </dialog>
  );
}
