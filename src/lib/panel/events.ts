import { digits, formatDate } from "@/lib/admin/data";
import { TODAY, type EventKind, type PanelEvent } from "./data";

export const EVENT_KINDS: Record<EventKind, { label: string; color: string }> = {
  program: { label: "অনুষ্ঠান", color: "#8b5cf6" },
  sport: { label: "খেলাধুলা", color: "#f47230" },
  exam: { label: "পরীক্ষা", color: "#257de0" },
  meeting: { label: "সভা", color: "#00a884" },
  holiday: { label: "ছুটি", color: "#dc2626" },
};

export const lastDate = (e: Pick<PanelEvent, "date" | "until">) => e.until ?? e.date;
export const isOn = (e: PanelEvent, date: string) => e.date <= date && date <= lastDate(e);
export const upcoming = (events: PanelEvent[]) => events.filter((e) => lastDate(e) >= TODAY);

export const eventDates = (e: Pick<PanelEvent, "date" | "until">) => (e.until ? `${formatDate(e.date)} থেকে ${formatDate(e.until)}` : formatDate(e.date));

function clock(time: string) {
  const [h, m] = time.split(":").map(Number);
  const part = h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকাল" : h < 20 ? "সন্ধ্যা" : "রাত";
  return `${part} ${digits(`${h % 12 || 12}:${String(m).padStart(2, "0")}`)}`;
}
export function eventTime(e: Pick<PanelEvent, "start" | "end">) {
  if (!e.start) return "সারা দিন";
  if (!e.end) return clock(e.start);
  const [from, to] = [clock(e.start), clock(e.end)];
  const [part, time] = to.split(" ");
  return `${from} থেকে ${from.startsWith(part) ? time : to}`; // the part of the day is said once
}

/** How far off it is, in words. */
export function eventWhen(e: Pick<PanelEvent, "date" | "until">) {
  if (lastDate(e) < TODAY) return "শেষ হয়েছে";
  const days = Math.round((Date.parse(e.date) - Date.parse(TODAY)) / 864e5);
  return days <= 0 ? (e.date === TODAY ? "আজ" : "চলছে") : days === 1 ? "আগামীকাল" : `${digits(String(days))} দিন পর`;
}

/** Days closed by a holiday the head has put in the calendar. */
export function closedBy(events: PanelEvent[]) {
  const days: Record<string, string> = {};
  for (const e of events.filter((x) => x.kind === "holiday"))
    for (let at = Date.parse(e.date); at <= Date.parse(lastDate(e)); at += 864e5) days[new Date(at).toISOString().slice(0, 10)] = e.title;
  return days;
}
