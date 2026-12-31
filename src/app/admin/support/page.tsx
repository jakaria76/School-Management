"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, RotateCcw } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { formatDate, num } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";

export default function Support() {
  const { tickets, institution, replyTicket, setResolved } = useAdmin();
  const [resolved, setTab] = useState(false);
  const shown = tickets.filter((t) => t.resolved === resolved);
  return (
    <>
      <PageHead title="সাপোর্ট" text="প্রতিষ্ঠানগুলোর পাঠানো সমস্যা ও প্রশ্ন।" />
      <div className="mb-4 flex gap-2">
        {[false, true].map((r) => (
          <button key={String(r)} type="button" aria-pressed={resolved === r} onClick={() => setTab(r)} className={`btn-sm ${resolved === r ? "btn-brand" : "btn-line"}`}>
            {r ? "সমাধান হয়েছে" : "খোলা"} ({num(tickets.filter((t) => t.resolved === r).length)})
          </button>
        ))}
      </div>
      <div className="max-w-4xl space-y-4">
        {shown.length === 0 && <Card><Empty>{resolved ? "এখনো কিছু নেই।" : "কোনো খোলা সমস্যা নেই।"}</Empty></Card>}
        {shown.map((t) => (
          <Card key={t.id}>
            <h2 className="text-lg font-semibold">{t.subject}</h2>
            <p className="text-sm text-muted">
              <Link href={`/admin/institutions/${t.institutionId}`} className="font-medium text-brand hover:underline">{institution(t.institutionId)?.name}</Link>, {formatDate(t.date)}
            </p>
            <p className="mt-3">{t.text}</p>
            {t.replies.map((r, i) => (
              <div key={i} className="mt-3 rounded-md bg-brand-tint p-3">
                <p className="text-sm text-muted">আপনার উত্তর, {formatDate(r.date)}</p>
                <p className="break-words whitespace-pre-line">{r.text}</p>
              </div>
            ))}
            {t.resolved ? (
              <button type="button" onClick={() => setResolved(t.id, false)} className="btn-sm btn-line mt-4"><RotateCcw size={16} aria-hidden /> আবার খুলুন</button>
            ) : (
              <form
                className="mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = String(new FormData(e.currentTarget).get("reply")).trim();
                  if (!text) return;
                  replyTicket(t.id, text);
                  e.currentTarget.reset();
                }}
              >
                <textarea name="reply" required rows={2} aria-label={`${t.subject} এর উত্তর`} placeholder="উত্তর লিখুন" className="field py-2.5" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="submit" className="btn-sm btn-brand">উত্তর যোগ করুন</button>
                  <button type="button" onClick={() => setResolved(t.id, true)} className="btn-sm btn-line"><CircleCheck size={17} aria-hidden /> সমাধান হয়েছে</button>
                </div>
              </form>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
