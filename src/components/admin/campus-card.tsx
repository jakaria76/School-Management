"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Pencil, Plus } from "lucide-react";
import { formatMonth, num, type AdminCampus, type Institution } from "@/lib/admin/data";
import { saveSiteCampuses } from "@/lib/admin/site-actions";
import { useAdmin } from "@/lib/admin/store";
import { BranchForm } from "./branch-form";
import { Card, Dialog } from "./ui";

/** An institution's branches: add, edit, close and reopen. */
export function CampusCard({ institution: inst }: { institution: Institution }) {
  const { planOf, addCampus, updateCampus, setCampusClosed } = useAdmin();
  const [editing, setEditing] = useState<AdminCampus | "new" | null>(null);
  const [closing, setClosing] = useState<AdminCampus | null>(null);
  const plan = planOf(inst);
  const openCount = inst.campuses.filter((c) => !c.until).length;
  // The public page lists the open branches too.
  const listed = JSON.stringify(inst.campuses.filter((c) => !c.until).map(({ id, name, address }) => ({ id, name, address })));
  const sent = useRef(listed);
  const [unsent, setUnsent] = useState(false);
  useEffect(() => {
    if (!inst.site || sent.current === listed) return;
    sent.current = listed;
    saveSiteCampuses(inst.slug, JSON.parse(listed)).catch(() => "failed").then((answer) => setUnsent(answer !== "saved"));
  }, [inst.site, inst.slug, listed]);
  const initial = editing === "new" ? null : editing;

  return (
    <Card title={`ব্রাঞ্চ (${num(inst.campuses.length)})`} action={<button type="button" onClick={() => setEditing("new")} className="btn-sm btn-line min-h-10"><Plus size={17} aria-hidden /> ব্রাঞ্চ যোগ</button>}>
      {unsent && <p role="alert" className="mb-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 font-medium text-red-900">ওয়েবসাইটে ব্রাঞ্চের তালিকা বদলায়নি। “তথ্য বদলান” থেকে আবার সেভ করুন।</p>}
      <ul className="-my-4 divide-y divide-line">
        {inst.campuses.map((c) => (
          <li key={c.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 py-4">
            <div className="min-w-0 flex-1 basis-60">
              <h3 className="flex flex-wrap items-center gap-x-3 text-lg font-semibold">{c.name}{c.until && <span className="rounded-md border border-red-300 bg-red-50 px-2 font-sans text-sm font-medium text-red-900">বন্ধ</span>}</h3>
              <p className="flex items-center gap-1.5 text-muted"><MapPin size={15} aria-hidden /> {c.address}</p>
              <p className="mt-1">{c.headName}, <a href={`tel:${c.headPhone}`} className="hover:underline">{c.headPhone}</a></p>
              <p className="text-sm text-muted">{num(c.students)} শিক্ষার্থী, {num(c.teachers)} শিক্ষক, {c.until ? `বিল ${formatMonth(c.until)} পর্যন্ত` : `বিল ${formatMonth(c.from)} থেকে`}</p>
              {plan.studentLimit !== null && c.students > plan.studentLimit && <p className="mt-2 rounded-md border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900">শিক্ষার্থী প্যাকেজের সীমার ({num(plan.studentLimit)}) বেশি। বড় প্যাকেজে নেওয়ার কথা বলুন।</p>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(c)} aria-label={`${c.name} এর তথ্য বদলান`} className="btn-sm btn-line min-h-10"><Pencil size={16} aria-hidden /> বদলান</button>
              {c.until ? (
                <button type="button" onClick={() => setCampusClosed(inst.id, c.id, false)} aria-label={`${c.name} চালু করুন`} className="btn-sm btn-brand min-h-10">চালু করুন</button>
              ) : openCount > 1 && (
                <button type="button" onClick={() => setClosing(c)} aria-label={`${c.name} বন্ধ করুন`} className="btn-sm btn-line min-h-10 text-red-800">বন্ধ করুন</button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={!!editing} onClose={() => setEditing(null)} title={initial ? "ব্রাঞ্চের তথ্য বদলান" : "নতুন ব্রাঞ্চ"}>
        <BranchForm initial={initial ?? undefined} price={plan.price} onCancel={() => setEditing(null)} onSave={(input) => { if (initial) updateCampus(inst.id, initial.id, input); else addCampus(inst.id, input); setEditing(null); }} />
      </Dialog>
      <Dialog open={!!closing} onClose={() => setClosing(null)} title={`${closing?.name ?? "ব্রাঞ্চ"} বন্ধ করবেন?`}>
        <p className="mt-2 text-muted">এই ব্রাঞ্চের কেউ লগইন করতে পারবেন না। অন্য ব্রাঞ্চ চলবে, তথ্যও মুছে যাবে না। আগামী মাস থেকে এর বিল হবে না।</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-sm btn-line" onClick={() => setClosing(null)}>থাক</button>
          <button type="button" className="btn-sm btn-danger" onClick={() => { setCampusClosed(inst.id, closing!.id, true); setClosing(null); }}>বন্ধ করুন</button>
        </div>
      </Dialog>
    </Card>
  );
}
