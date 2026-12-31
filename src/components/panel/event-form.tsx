"use client";

import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { chip, Star } from "@/components/panel/form-parts";
import { addDays } from "@/lib/panel/attendance";
import { hasRoom, smaller } from "@/lib/panel/browser-file";
import { TODAY, YEAR, type EventKind, type PanelEvent } from "@/lib/panel/data";
import { EVENT_KINDS } from "@/lib/panel/events";
import { usePanel } from "@/lib/panel/store";

const LAST = addDays(TODAY, 730);
const text = (v: string) => v.trim() || undefined;

/** A drawer for a new event, or for changing one. date: the day chosen in the calendar. */
export function EventForm({ event, date = "", onClose, onSaved }: { event?: PanelEvent; date?: string; onClose: () => void; onSaved: (e: PanelEvent) => void }) {
  const { saveEvent } = usePanel();
  const [form, setForm] = useState({ title: "", kind: "program" as EventKind, start: "", end: "", place: "", text: "", photo: "", ...event, date: event?.date ?? date, until: event ? event.until ?? event.date : date });
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const holiday = form.kind === "holiday";

  const fail = (message: string) => { setError(message); return false; };
  const submit = () => {
    if (!form.title.trim()) return fail("অনুষ্ঠানের নাম লিখুন।");
    if (!holiday && form.end && !form.start) return fail("শুরুর সময়ও দিন।");
    if (!holiday && form.end && form.until === form.date && form.end <= form.start) return fail("শেষের সময় শুরুর পরে হতে হবে।");
    const saved: PanelEvent = {
      id: event?.id ?? crypto.randomUUID(), title: form.title.trim(), kind: form.kind, text: form.text.trim(), date: form.date,
      until: form.until > form.date ? form.until : undefined,
      start: holiday ? undefined : text(form.start), end: holiday ? undefined : text(form.end), place: holiday ? undefined : text(form.place), photo: text(form.photo),
    };
    saveEvent(saved);
    onSaved(saved);
    return true;
  };
  const pick = async (file?: File) => {
    if (!file) return;
    try {
      const photo = await smaller(file, 1200);
      if (!hasRoom(photo.length)) return setPhotoError("ডেমোর জায়গা শেষ। ছোট ছবি দিন।");
      set({ photo });
      setPhotoError("");
    } catch {
      setPhotoError("ছবিটি খোলা যায়নি। JPG বা PNG ছবি দিন।");
    }
  };

  return (
    <Drawer title={event ? "অনুষ্ঠান বদলান" : "নতুন অনুষ্ঠান"} label={event ? "বদল সেভ করুন" : "অনুষ্ঠান যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <div className="sm:col-span-2">
        <p aria-hidden className="font-medium">ছবি</p>
        <div className="relative mt-1.5 grid aspect-[16/7] place-items-center overflow-hidden rounded-md border border-dashed border-slate-400 bg-brand-tint focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30 hover:border-brand">
          {form.photo ? <img src={form.photo} alt="" className="absolute inset-0 size-full object-cover" /> : <span aria-hidden className="text-center text-muted"><ImagePlus size={30} className="mx-auto mb-1.5 text-brand" />ছবি দিন বা টেনে আনুন</span>}
          <input type="file" accept="image/*" aria-label={form.photo ? "ছবি বদলান" : "অনুষ্ঠানের ছবি"} className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => { const input = e.currentTarget; pick(input.files?.[0]).then(() => { input.value = ""; }); }} />
          {form.photo && <button type="button" onClick={() => set({ photo: "" })} className="btn-sm btn-line absolute top-2 right-2 min-h-10"><Trash2 size={16} aria-hidden /> ছবি সরান</button>}
        </div>
        {photoError && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{photoError}</p>}
      </div>
      <label className="font-medium sm:col-span-2">অনুষ্ঠানের নাম<Star /><input name="title" required maxLength={100} value={form.title} onChange={(e) => set({ title: e.target.value })} className="field" /></label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 font-medium">ধরন</legend>
        <div className="flex flex-wrap gap-2.5">
          {(Object.keys(EVENT_KINDS) as EventKind[]).map((k) => <label key={k} className={chip}><input type="radio" name="kind" value={k} checked={form.kind === k} onChange={() => set({ kind: k })} className="size-4 accent-brand" /><span aria-hidden className="size-2.5 rounded-full" style={{ background: EVENT_KINDS[k].color }} />{EVENT_KINDS[k].label}</label>)}
        </div>
        {holiday && <p className="mt-2 text-sm text-muted">এই দিনগুলোতে হাজিরা নেওয়া হবে না।</p>}
      </fieldset>
      <label className="font-medium">শুরুর তারিখ<Star /><input name="date" type="date" required min={`${YEAR[0]}-01`} max={LAST} value={form.date} onChange={(e) => set({ date: e.target.value, until: form.until < e.target.value || form.until === form.date ? e.target.value : form.until })} className="field" /></label>
      <label className="font-medium">শেষ তারিখ<Star /><input name="until" type="date" required min={form.date || `${YEAR[0]}-01`} max={LAST} value={form.until} onChange={(e) => set({ until: e.target.value })} className="field" /></label>
      {!holiday && <>
        <label className="font-medium">শুরুর সময়<input name="start" type="time" value={form.start} onChange={(e) => set({ start: e.target.value })} className="field" /></label>
        <label className="font-medium">শেষের সময়<input name="end" type="time" value={form.end} onChange={(e) => set({ end: e.target.value })} className="field" /></label>
        <p className="-mt-3 text-sm text-muted sm:col-span-2">সময় না দিলে সারা দিনের অনুষ্ঠান ধরা হবে।</p>
        <label className="font-medium sm:col-span-2">কোথায় হবে<input name="place" maxLength={100} value={form.place} onChange={(e) => set({ place: e.target.value })} className="field" /></label>
      </>}
      <label className="font-medium sm:col-span-2">বিস্তারিত<textarea name="text" rows={5} maxLength={2000} value={form.text} onChange={(e) => set({ text: e.target.value })} className="field py-3" /></label>
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}
