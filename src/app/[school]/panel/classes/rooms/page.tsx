"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Filled, FormNote, SetupList } from "@/components/panel/class-parts";
import { Drawer, DrawerError } from "@/components/panel/drawer";
import { Star, western } from "@/components/panel/form-parts";
import { rowIconBrand, rowIconRed } from "@/components/panel/list-parts";
import { digits, num } from "@/lib/admin/data";
import { ROOM_KINDS, sameKey, sectionLabel, tidyName, type Room, type RoomKind } from "@/lib/panel/classes";
import { usePanel } from "@/lib/panel/store";
import { roomLabel } from "@/lib/panel/timetable";
import { ask, tell } from "@/lib/i18n/lang";

const KINDS = Object.keys(ROOM_KINDS) as RoomKind[];

function RoomForm({ room, onClose, onSaved }: { room?: Room; onClose: () => void; onSaved: (text: string) => void }) {
  const { rooms, saveRoom } = usePanel();
  const [form, setForm] = useState({ name: room?.name ?? "", kind: room?.kind ?? ("class" as RoomKind), floor: room?.floor ?? "", seats: room?.seats ? digits(String(room.seats)) : "" });
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const set = (part: Partial<typeof form>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDirty(true); };
  const fail = (text: string) => { setError(text); return false; };
  const submit = () => {
    const name = tidyName(form.name);
    const seats = Number(western(form.seats).trim());
    if (!name) return fail("রুমের নম্বর বা নাম লিখুন।");
    if (rooms.some((r) => r !== room && sameKey(r.name) === sameKey(name))) return fail(`${roomLabel(name)} আগে থেকেই আছে।`);
    if (!Number.isInteger(seats) || seats < 1 || seats > 2000) return fail("কতজন বসতে পারে তা সংখ্যায় লিখুন, ১ থেকে ২০০০ এর মধ্যে।");
    saveRoom({ name, kind: form.kind, floor: tidyName(form.floor) || undefined, seats }, room);
    onSaved(room ? `${roomLabel(name)} এর তথ্য বদলানো হয়েছে।` : `${roomLabel(name)} যোগ হয়েছে।`);
    return true;
  };
  return (
    <Drawer title={room ? "শ্রেণিকক্ষ বদলান" : "নতুন শ্রেণিকক্ষ"} label={room ? "বদল সেভ করুন" : "রুম যোগ করুন"} dirty={dirty} onSubmit={submit} onClose={onClose}>
      <label className="font-medium">রুম নম্বর বা নাম<Star /><input name="name" required maxLength={20} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="যেমন ২০৩" className="field" /></label>
      <label className="font-medium">ধরন<Star /><select name="kind" value={form.kind} onChange={(e) => set({ kind: e.target.value as RoomKind })} className="field">{KINDS.map((k) => <option key={k} value={k}>{ROOM_KINDS[k]}</option>)}</select></label>
      <label className="font-medium">কতজন বসতে পারে<Star /><input name="seats" required inputMode="numeric" maxLength={4} value={form.seats} onChange={(e) => set({ seats: e.target.value })} placeholder="যেমন ৪০" className="field" /></label>
      <label className="font-medium">ভবন বা তলা<input name="floor" maxLength={40} value={form.floor} onChange={(e) => set({ floor: e.target.value })} placeholder="যেমন দ্বিতীয় তলা" className="field" /></label>
      {room && <FormNote>নাম বদলালে শাখা ও রুটিনেও নতুন নাম দেখাবে।</FormNote>}
      <DrawerError>{error}</DrawerError>
    </Drawer>
  );
}

export default function Rooms() {
  const { rooms, sections, lessons, week, periods, removeRoom } = usePanel();
  const [kind, setKind] = useState("");
  const [form, setForm] = useState<{ room?: Room } | null>(null);
  const [said, setSaid] = useState("");
  const slots = week.length * periods.length;
  const rows = rooms.filter((r) => !kind || r.kind === kind).map((r) => ({
    r,
    home: sections.filter((s) => s.room && sameKey(s.room) === sameKey(r.name)).map(sectionLabel),
    weekly: lessons.filter((l) => l.room && sameKey(l.room) === sameKey(r.name)).length,
  }));
  type Row = (typeof rows)[number];
  const remove = ({ r, home, weekly }: Row) => {
    if (home.length) return tell(`${roomLabel(r.name)} এ ${home.join(", ")} বসে। আগে শাখাটিকে অন্য রুম দিন।`);
    if (weekly) return tell("রুটিনে এই রুমে ক্লাস আছে। আগে রুটিন থেকে সরান।");
    if (!ask(`${roomLabel(r.name)} মুছবেন?`)) return;
    removeRoom(r);
    setSaid(`${roomLabel(r.name)} মোছা হয়েছে।`);
  };
  return (
    <>
      <SetupList
        title="শ্রেণিকক্ষ" text={`${num(rows.length)}টি রুম, মোট ${num(rows.reduce((n, { r }) => n + (r.seats ?? 0), 0))}টি সিট`} file="rooms"
        add={<button type="button" onClick={() => { setSaid(""); setForm({}); }} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন রুম</button>}
        filters={<select value={kind} onChange={(e) => { setKind(e.target.value); setSaid(""); }} aria-label="ধরন" className="field mt-0 min-h-11 w-auto"><option value="">সব ধরন</option>{KINDS.map((k) => <option key={k} value={k}>{ROOM_KINDS[k]}</option>)}</select>}
        said={said} empty={rooms.length ? "এই ধরনের কোনো রুম নেই।" : "এখনো কোনো রুম নেই। “নতুন রুম” চেপে যোগ করুন।"}
        rows={rows} keyOf={({ r }) => sameKey(r.name)}
        columns={[
          { label: "রুম", cell: ({ r }) => <span className="font-semibold">{roomLabel(r.name)}</span>, text: ({ r }) => digits(r.name) },
          { label: "ধরন", cell: ({ r }) => ROOM_KINDS[r.kind], text: ({ r }) => ROOM_KINDS[r.kind] },
          { label: "ভবন বা তলা", cell: ({ r }) => r.floor ?? "-", text: ({ r }) => r.floor ?? "" },
          { label: "সিট", cell: ({ r }) => (r.seats ? num(r.seats) : <span className="text-muted">লেখা হয়নি</span>), text: ({ r }) => (r.seats ? num(r.seats) : "") },
          { label: "যে শাখা বসে", cell: ({ home }) => home.join(", ") || "-", text: ({ home }) => home.join(", ") },
          { label: "সপ্তাহে ব্যবহার", cell: ({ weekly }) => <Filled value={weekly} of={slots} unit="ক্লাস" />, text: ({ weekly }) => `${num(weekly)} / ${num(slots)}` },
        ]}
        actions={(row) => (
          <>
            <button type="button" onClick={() => { setSaid(""); setForm({ room: row.r }); }} aria-label={`${roomLabel(row.r.name)} বদলান`} title="বদলান" className={rowIconBrand}><Pencil size={17} /></button>
            <button type="button" onClick={() => remove(row)} aria-label={`${roomLabel(row.r.name)} মুছুন`} title="মুছুন" className={rowIconRed}><Trash2 size={18} /></button>
          </>
        )}
      />
      {form && <RoomForm room={form.room} onClose={() => setForm(null)} onSaved={setSaid} />}
    </>
  );
}
