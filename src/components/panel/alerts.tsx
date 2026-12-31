"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, BookOpen, CalendarCheck, CalendarClock, CheckCheck, ClipboardCheck, FilePenLine, LifeBuoy, Megaphone, NotebookPen, PartyPopper, Wallet, X } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { Round } from "@/components/panel/parts";
import { num, TODAY } from "@/lib/admin/data";
import { alertTime, type Alert, type AlertKind } from "@/lib/panel/alerts";

const LOOKS: Record<AlertKind, [typeof Bell, string]> = {
  leave: [CalendarClock, "#8b5cf6"], result: [ClipboardCheck, "#00a884"], notice: [Megaphone, "#f47230"], event: [PartyPopper, "#db2777"], exam: [FilePenLine, "#257de0"],
  test: [NotebookPen, "#257de0"], homework: [BookOpen, "#00a884"], fee: [Wallet, "#ca8a04"], attendance: [CalendarCheck, "#dc2626"], support: [LifeBuoy, "#dc2626"],
};

export type AlertBox = { alerts: Alert[]; read: string[]; markRead: (ids: string[]) => void; home: string };
const unreadIn = ({ alerts, read }: AlertBox) => alerts.filter((a) => !read.includes(a.id));

export const roundButton = "relative grid size-11 shrink-0 place-items-center rounded-full bg-brand-tint text-brand transition-colors hover:bg-brand hover:text-white";

function Row({ a, box, onOpen }: { a: Alert; box: AlertBox; onOpen?: () => void }) {
  const [Icon, color] = LOOKS[a.kind];
  const unread = !box.read.includes(a.id);
  return (
    <Link href={box.home + a.to} onClick={() => { box.markRead([a.id]); onOpen?.(); }} className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-brand-tint ${unread ? "bg-brand/5" : ""}`}>
      <Round color={color}><Icon size={19} aria-hidden /></Round>
      <span className="min-w-0 flex-1 leading-snug">
        <span className={`line-clamp-2 ${unread ? "font-semibold" : ""}`}>{a.title}</span>
        {a.text && <span className="line-clamp-2 text-sm text-muted">{a.text}</span>}
        <span className="mt-0.5 block text-sm text-muted">{alertTime(a)}</span>
      </span>
      {unread && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-red-600"><span className="sr-only">পড়া হয়নি</span></span>}
    </Link>
  );
}

/** The bell in the header, the list it opens, and a card for what arrives while the page is open. */
export function AlertBell(box: AlertBox) {
  const { alerts, markRead, home } = box;
  const router = useRouter();
  const unread = unreadIn(box);
  const known = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<Alert | null>(null);
  useEffect(() => {
    if (known.current) {
      const latest = alerts.find((a) => a.at && Date.now() - a.at < 60_000 && !known.current!.has(a.id));
      if (latest) setFresh(latest);
    }
    known.current = new Set(alerts.map((a) => a.id));
  }, [alerts]);
  useEffect(() => {
    if (!fresh) return;
    const timer = setTimeout(() => setFresh(null), 8000);
    return () => clearTimeout(timer);
  }, [fresh]);
  const hide = () => document.getElementById("alerts")?.hidePopover();
  return (
    <>
      <button type="button" popoverTarget="alerts" aria-label={unread.length ? `নোটিফিকেশন, ${num(unread.length)}টি নতুন` : "নোটিফিকেশন"} title="নোটিফিকেশন" className={roundButton}>
        <Bell size={20} aria-hidden />
        {unread.length > 0 && <span aria-hidden className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-red-600 px-1 text-xs leading-none font-semibold text-white">{unread.length > 99 ? `${num(99)}+` : num(unread.length)}</span>}
      </button>
      <div id="alerts" popover="auto" className="inset-auto top-18 right-2 m-0 w-[min(24rem,calc(100vw-1rem))] rounded-md border border-line bg-white p-0 text-ink shadow-xl sm:right-6">
        <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4">
          <p className="text-lg font-semibold">নোটিফিকেশন</p>
          {unread.length > 0 && <button type="button" onClick={() => markRead(alerts.map((a) => a.id))} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-brand hover:underline"><CheckCheck size={17} aria-hidden /> সব পড়া হয়েছে</button>}
        </div>
        {alerts.length === 0 && <Empty>এখনো কোনো নোটিফিকেশন নেই।</Empty>}
        <ul className="max-h-[min(26rem,60dvh)] divide-y divide-line overflow-y-auto">{alerts.slice(0, 10).map((a) => <li key={a.id}><Row a={a} box={box} onOpen={hide} /></li>)}</ul>
        <Link href={`${home}/notifications`} onClick={hide} className="flex min-h-12 items-center justify-center border-t border-line font-semibold text-brand hover:bg-brand-tint">সব নোটিফিকেশন দেখুন</Link>
      </div>
      <div role="status" className="fixed right-4 bottom-4 z-50 print:hidden">
        {fresh && (
          <div className="flex w-[min(22rem,calc(100vw-2rem))] items-start gap-2 rounded-md border border-line bg-white p-4 shadow-xl">
            <button type="button" onClick={() => { markRead([fresh.id]); setFresh(null); router.push(home + fresh.to); }} className="min-w-0 flex-1 text-left leading-snug"><span className="block font-semibold">{fresh.title}</span>{fresh.text && <span className="line-clamp-2 text-sm text-muted">{fresh.text}</span>}</button>
            <button type="button" onClick={() => setFresh(null)} aria-label="বন্ধ করুন" className="grid size-9 shrink-0 place-items-center rounded-md text-muted hover:bg-brand-tint"><X size={18} aria-hidden /></button>
          </div>
        )}
      </div>
    </>
  );
}

const STEP = 30;
/** The page with all of them. */
export function AlertsPage(box: AlertBox) {
  const { alerts, markRead } = box;
  const [onlyNew, setOnlyNew] = useState(false);
  const [count, setCount] = useState(STEP);
  const unread = unreadIn(box);
  const shown = onlyNew ? unread : alerts;
  const parts = [["আজ", shown.slice(0, count).filter((a) => a.date === TODAY)], ["আগের", shown.slice(0, count).filter((a) => a.date !== TODAY)]] as const;
  return (
    <>
      <PageHead title="নোটিফিকেশন" text={unread.length ? `${num(unread.length)}টি নতুন` : "সব পড়া হয়েছে"}>
        {unread.length > 0 && <button type="button" onClick={() => markRead(alerts.map((a) => a.id))} className="btn-sm btn-line"><CheckCheck size={18} aria-hidden /> সব পড়া হয়েছে</button>}
      </PageHead>
      <div role="group" aria-label="কোনগুলো দেখবেন" className="mb-5 flex gap-2">
        {([[false, "সব", alerts.length], [true, "নতুন", unread.length]] as const).map(([value, label, total]) => <button key={label} type="button" aria-pressed={onlyNew === value} onClick={() => { setOnlyNew(value); setCount(STEP); }} className={`btn-sm ${onlyNew === value ? "btn-brand" : "btn-line"}`}>{label} ({num(total)})</button>)}
      </div>
      {shown.length === 0 && <Card><Empty>{onlyNew ? "নতুন কোনো নোটিফিকেশন নেই।" : "এখনো কোনো নোটিফিকেশন নেই।"}</Empty></Card>}
      {parts.map(([title, list]) => list.length > 0 && (
        <section key={title} className="mb-5">
          <h2 className="mb-2 font-semibold text-muted">{title}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-white">{list.map((a) => <li key={a.id}><Row a={a} box={box} /></li>)}</ul>
        </section>
      ))}
      {shown.length > count && <button type="button" onClick={() => setCount(count + STEP)} className="btn-sm btn-line">আরও দেখুন</button>}
    </>
  );
}
