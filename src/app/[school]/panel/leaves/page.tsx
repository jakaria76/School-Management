"use client";

import { useState } from "react";
import { FileText, Paperclip } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { LetterDialog } from "@/components/panel/leave-letter";
import { DecisionButtons } from "@/components/panel/parts";
import { StudentAvatar } from "@/components/student-avatar";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { formatDate, num } from "@/lib/admin/data";
import type { Decision } from "@/lib/panel/data";
import { leaveRequests, leaveSpan, OTHER_LEAVE, type LeaveRequest } from "@/lib/panel/leave";
import { usePanel } from "@/lib/panel/store";

const WHO = [["", "সব"], ["teacher", "শিক্ষক"], ["student", "শিক্ষার্থী"]] as const;

export default function Leaves() {
  const panel = usePanel();
  const { decideLeave, madrasa } = panel;
  const [who, setWho] = useState<"" | "teacher" | "student">("");
  const [status, setStatus] = useState<"" | Decision>("");
  const [reading, setReading] = useState("");
  const all = leaveRequests(panel);
  const rows = all.filter((l) => (!who || l.who === who) && (!status || l.status === status));
  const open = all.find((l) => l.id === reading);
  const pending = all.filter((l) => l.status === "pending").length;
  const buttons = (l: LeaveRequest) => <DecisionButtons status={l.status} subject={`${l.person.name} এর ছুটি`} approved="অনুমোদিত" rejected="বাতিল" onDecide={(d) => decideLeave(l.id, d)} />;

  return (
    <div className="dash">
      <div className="print:hidden">
        <PageHead title="ছুটির আবেদন" text={pending ? `${num(pending)}টি আবেদন আপনার সিদ্ধান্তের অপেক্ষায়` : "সব আবেদনের সিদ্ধান্ত দেওয়া হয়েছে"} />
        <section className="rounded-md border border-line bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:px-5">
            <div role="group" aria-label="কার আবেদন" className="flex rounded-md border border-slate-400 p-0.5 max-sm:w-full">
              {WHO.map(([key, label]) => <button key={key} type="button" aria-pressed={who === key} onClick={() => setWho(key)} className={`min-h-10 rounded-[calc(var(--radius-md)-3px)] px-3.5 font-medium transition-colors max-sm:flex-1 max-sm:px-1.5 ${who === key ? "bg-brand text-white" : "hover:bg-brand-tint"}`}>{label} ({num(all.filter((l) => !key || l.who === key).length)})</button>)}
            </div>
            <select value={status} onChange={(e) => setStatus(e.target.value as "" | Decision)} aria-label="অবস্থা" className="field mt-0 min-h-11 w-auto max-sm:w-full"><option value="">সব অবস্থা</option><option value="pending">অপেক্ষায়</option><option value="approved">অনুমোদিত</option><option value="rejected">বাতিল</option></select>
          </div>
          {rows.length === 0 ? <Empty>কোনো আবেদন নেই।</Empty> : (
            <table className="data-table [&_td]:px-3 [&_td]:align-middle [&_td:first-child]:pl-5 [&_th]:px-3 [&_th:first-child]:pl-5">
              <thead><tr><th>আবেদনকারী</th><th>কারণ</th><th>কবে</th><th className="num">দিন</th><th>আবেদনপত্র</th><th>সিদ্ধান্ত</th></tr></thead>
              <tbody>
                {rows.map((l) => (
                  <tr key={l.id} className="hover:bg-brand-tint/60">
                    <td>
                      <span className="flex items-center gap-3 leading-snug">
                        {l.who === "teacher" ? <TeacherAvatar islamic={madrasa} gender={l.person.gender} photo={l.person.info?.photo} className="size-11 shrink-0" /> : <StudentAvatar islamic={madrasa} gender={l.person.gender} photo={l.person.info?.photo} className="size-11 shrink-0" />}
                        <span><span className="block font-semibold">{l.person.name}</span><span className="block text-sm font-normal text-muted">{l.who === "teacher" ? l.person.role : `${l.person.className} (${l.person.section}), রোল ${num(l.person.roll)}`}</span></span>
                      </span>
                    </td>
                    <td data-label="কারণ" className="max-w-72"><span className="leading-snug"><span className="line-clamp-2 break-words">{l.reason}</span>{l.kind && l.kind !== OTHER_LEAVE && <span className="block text-sm text-muted">{l.kind}</span>}</span></td>
                    <td data-label="কবে"><span className="leading-snug">{leaveSpan(l)}<span className="block text-sm text-muted">আবেদন {formatDate(l.applied)}</span></span></td>
                    <td data-label="দিন" className="num">{num(l.days)}</td>
                    <td data-label="আবেদনপত্র"><button type="button" onClick={() => setReading(l.id)} aria-label={`${l.person.name} এর আবেদনপত্র পড়ুন`} className="btn-sm btn-line min-h-10"><FileText size={16} aria-hidden /> পড়ুন{!!l.files?.length && <Paperclip size={15} aria-label="সঙ্গে কাগজ আছে" />}</button></td>
                    <td>{buttons(l)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
      {open && <LetterDialog key={open.id} request={open} onClose={() => setReading("")}>{buttons(open)}</LetterDialog>}
    </div>
  );
}
