"use client";

import { useState } from "react";
import { CircleCheck, RotateCcw, Send } from "lucide-react";
import { Card, Empty } from "@/components/admin/ui";
import { Star } from "@/components/panel/form-parts";
import { LeaveFiles } from "@/components/panel/leave-files";
import { LeaveLetter, LetterDialog } from "@/components/panel/leave-letter";
import { DecisionBadge } from "@/components/panel/parts";
import { digits, formatDate, num } from "@/lib/admin/data";
import { addDays } from "@/lib/panel/attendance";
import { TODAY, type Leave, type LeaveInput } from "@/lib/panel/data";
import { daysBetween, HOME_LEAVE, leaveSpan, MOST_DAYS, openDays, OTHER_LEAVE, overlaps, STUDENT_LEAVES, TEACHER_LEAVES, type Applicant, type LeaveRequest } from "@/lib/panel/leave";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

type Sent = Omit<Leave, "teacherId">;
const LAST = addDays(TODAY, 365);

/** The form on the left writes the letter on the right. sent: this person's earlier requests. */
export function LeaveDesk({ by, sent, onSend }: { by: Applicant; sent: Sent[]; onSend: (l: LeaveInput) => void }) {
  const panel = usePanel();
  const { school } = panel;
  const empty = { kind: "", from: "", to: "", reason: "", contact: by.person.phone, files: [] as LeaveInput["files"] & object };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0); // a new one empties the file box's own state too
  const set = (part: Partial<typeof empty>) => { setForm((f) => ({ ...f, ...part })); setError(""); setDone(false); };
  const clear = () => { setForm(empty); setError(""); setRound((r) => r + 1); };

  const kinds = [...(by.who === "teacher" ? TEACHER_LEAVES : STUDENT_LEAVES), ...(by.who === "student" && by.person.residential ? [HOME_LEAVE] : [])];
  const days = form.from && form.to >= form.from ? daysBetween(form.from, form.to) : 0;
  const open = days ? openDays(panel, { from: form.from, days }).length : 0;
  const year = (form.from || TODAY).slice(0, 4);
  const approved = sent.filter((l) => l.status === "approved").map((l) => ({ kind: l.kind, days: openDays(panel, l).filter((d) => d.startsWith(year)).length })).filter((l) => l.days > 0);
  const totals = [...new Set(approved.map((l) => l.kind ?? OTHER_LEAVE))].map((kind) => ({ kind: kind === OTHER_LEAVE ? "অন্যান্য" : kind, days: approved.filter((l) => (l.kind ?? OTHER_LEAVE) === kind).reduce((n, l) => n + l.days, 0) }));
  const pending = sent.filter((l) => l.status === "pending").length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const { kind, from, files } = form;
    const clash = overlaps(sent, { from, days });
    const wrong = days > MOST_DAYS[by.who] ? `একবারে সর্বোচ্চ ${num(MOST_DAYS[by.who])} দিনের আবেদন করা যায়।`
      : open === 0 ? "এই দিনগুলো এমনিতেই ছুটি। আবেদন লাগবে না।"
        : clash ? `${leaveSpan(clash)} এর জন্য আগেই আবেদন করেছেন।` : "";
    if (wrong) return setError(wrong);
    onSend({ kind, from, days, reason: form.reason.trim(), contact: form.contact.trim() || undefined, files: files.length ? files : undefined });
    clear();
    setDone(true);
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="grid min-w-0 gap-5">
        <Card title="ছুটির তথ্য">
          <form onSubmit={submit}>
            <div className="grid items-start gap-x-6 gap-y-5 sm:grid-cols-2">
              <label className="font-medium">ছুটির ধরন<Star />
                <select name="kind" required value={form.kind} onChange={(e) => set({ kind: e.target.value })} className="field">
                  <option value="" disabled>বাছাই করুন</option>
                  {kinds.map((k) => <option key={k}>{k}</option>)}
                  <option value={OTHER_LEAVE}>অন্যান্য</option>
                </select>
              </label>
              <div aria-live="polite">
                <p className="font-medium">মোট ছুটি</p>
                <p className="mt-1.5 text-xl leading-8 font-semibold">{days ? `${num(days)} দিন` : "-"}</p>
                <p className="text-sm text-muted">{!days ? "আগে তারিখ দিন।" : open === days ? "সব দিনই ক্লাসের দিন।" : `এর মধ্যে ক্লাসের দিন ${num(open)}টি।`}</p>
              </div>
              {/* The last day follows the first until it is chosen. */}
              <label className="font-medium">শুরুর তারিখ<Star /><input name="from" type="date" required min={TODAY} max={LAST} value={form.from} onChange={(e) => set({ from: e.target.value, to: form.to < e.target.value || form.to === form.from ? e.target.value : form.to })} className="field" /></label>
              <label className="font-medium">শেষ তারিখ<Star /><input name="to" type="date" required min={form.from || TODAY} max={LAST} value={form.to} onChange={(e) => set({ to: e.target.value })} className="field" /></label>
              <label className="font-medium sm:col-span-2">কারণ<Star /><textarea name="reason" required rows={4} maxLength={600} value={form.reason} onChange={(e) => { e.target.setCustomValidity(e.target.value && !e.target.value.trim() ? "কারণ লিখুন" : ""); set({ reason: e.target.value }); }} className="field py-3" /></label>
              <label className="font-medium">ছুটির সময় যোগাযোগ<input name="contact" maxLength={120} value={form.contact} onChange={(e) => set({ contact: e.target.value })} className="field" /><span className="mt-1 block text-sm font-normal text-muted">মোবাইল নম্বর বা ঠিকানা</span></label>
              <LeaveFiles key={round} files={form.files} onChange={(files) => set({ files })} />
            </div>
            {error && <p role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 font-medium text-red-900">{error}</p>}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
              <p role="status" className="mr-auto flex items-center gap-2 font-medium text-green-900">{done && <><CircleCheck size={19} aria-hidden /> আবেদন {school.terms.headOf} কাছে গেছে।</>}</p>
              <button type="button" onClick={() => { clear(); setDone(false); }} className="btn-sm btn-line"><RotateCcw size={17} aria-hidden /> মুছুন</button>
              <button type="submit" className="btn-sm btn-brand"><Send size={17} aria-hidden /> আবেদন পাঠান</button>
            </div>
          </form>
        </Card>
        <Card title={`${digits(year)} সালে নেওয়া ছুটি`}>
          {totals.length === 0 ? <p className="text-muted">এ বছর কোনো ছুটি নেওয়া হয়নি।</p> : <dl className="space-y-2.5">{totals.map((t) => <div key={t.kind} className="flex justify-between gap-4"><dt>{t.kind}</dt><dd className="font-semibold">{num(t.days)} দিন</dd></div>)}</dl>}
          <p className="mt-3 text-sm text-muted">শুধু অনুমোদিত ছুটির ক্লাসের দিন ধরা হয়েছে।{pending > 0 && ` আরও ${num(pending)}টি আবেদন অপেক্ষায় আছে।`}</p>
        </Card>
      </div>
      <Card title="আবেদনপত্র" className="xl:sticky xl:top-24">
        <div className="border border-line p-5 sm:p-8"><LeaveLetter by={by} leave={{ ...form, kind: form.kind || undefined, days: days || undefined }} applied={TODAY} /></div>
      </Card>
    </div>
  );
}

/** One person's requests, each with its letter; those still undecided can be taken back. */
export function LeaveHistory({ by, leaves, title }: { by: Applicant; leaves: Sent[]; title: string }) {
  const { withdrawLeave } = usePanel();
  const [reading, setReading] = useState("");
  const shown = leaves.find((l) => l.id === reading);
  return (
    <>
    <Card title={title} className="print:hidden">
      {leaves.length === 0 ? <Empty>কোনো আবেদন নেই।</Empty> : (
        <ul className="-my-4 divide-y divide-line">
          {leaves.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
              <LeaveText leave={l} />
              <span className="flex flex-wrap items-center gap-3">
                <span className="flex"><DecisionBadge status={l.status} /></span>
                {l.status === "pending" && <button type="button" onClick={() => ask("আবেদনটি ফেরত নেবেন?") && withdrawLeave(l.id)} aria-label={`${l.reason}: আবেদন ফেরত নিন`} className="btn-sm btn-line hover:border-red-700 hover:text-red-700">ফেরত নিন</button>}
                <button type="button" onClick={() => setReading(l.id)} aria-label={`${l.reason}: আবেদনপত্র`} className="btn-sm btn-line">আবেদনপত্র</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
    {shown && <LetterDialog request={{ ...shown, ...by } as LeaveRequest} onClose={() => setReading("")} />}
    </>
  );
}

export const LeaveText = ({ leave: l }: { leave: Sent }) => (
  <span className="min-w-0 flex-1 basis-56 leading-snug">
    <span className="line-clamp-2 font-semibold break-words">{l.reason}</span>
    <span className="block text-sm text-muted">{l.kind && l.kind !== OTHER_LEAVE && `${l.kind}, `}{leaveSpan(l)}, {num(l.days)} দিন</span>
    <span className="block text-sm text-muted">আবেদন করেছেন {formatDate(l.applied)}</span>
  </span>
);
