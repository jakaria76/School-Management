"use client";

import { useState } from "react";
import Link from "next/link";
import { PaymentDialog } from "@/components/admin/payment-dialog";
import { Card, Empty, PageHead, StatusBadge } from "@/components/admin/ui";
import { dueAmount, formatDate, formatMonth, monthsDue, num, taka, THIS_MONTH, type Institution } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";

export default function Payments() {
  const { institutions, institution, payments, planOf } = useAdmin();
  const [month, setMonth] = useState(THIS_MONTH);
  const [paying, setPaying] = useState<Institution | null>(null);
  const overdue = institutions.filter((i) => monthsDue(i) > 0);
  const months = [...new Set([THIS_MONTH, ...payments.map((p) => p.date.slice(0, 7))])].sort().reverse();
  const shown = payments.filter((p) => !month || p.date.startsWith(month));

  return (
    <>
      <PageHead title="পেমেন্ট" />
      <div className="space-y-5">
        <Card title={`টাকা বাকি (${num(overdue.length)})`}>
          {overdue.length === 0 ? <Empty>কারও টাকা বাকি নেই।</Empty> : (
            <ul className="-my-2 divide-y divide-line">
              {overdue.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
                  <div>
                    <Link href={`/admin/institutions/${i.id}`} className="font-semibold text-brand hover:underline">{i.name}</Link>
                    <p className="text-sm text-muted">{i.headName}, <a href={`tel:${i.headPhone}`} className="hover:underline">{i.headPhone}</a></p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StatusBadge institution={i} />
                    <span className="font-semibold">{taka(dueAmount(i, planOf(i).price))}</span>
                    <button type="button" onClick={() => setPaying(i)} className="btn-sm btn-line">পেমেন্ট যোগ</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card
          title="পাওয়া টাকা"
          action={
            <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="মাস" className="field mt-0 min-h-10 w-auto">
              <option value="">সব মাস</option>
              {months.map((m) => <option key={m} value={m}>{formatMonth(m)}</option>)}
            </select>
          }
        >
          <p className="mb-3">মোট <strong>{taka(shown.reduce((s, p) => s + p.amount, 0))}</strong>, {num(shown.length)}টি পেমেন্ট</p>
          {shown.length === 0 ? <Empty>এই মাসে কোনো পেমেন্ট নেই।</Empty> : (
            <div className="-mx-5 -mb-5 border-t border-line">
              <table className="data-table">
                <thead><tr><th>প্রতিষ্ঠান</th><th>তারিখ</th><th>যে মাসের</th><th>মাধ্যম</th><th className="num">টাকা</th></tr></thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.id}>
                      <td><Link href={`/admin/institutions/${p.institutionId}`} className="font-medium text-brand hover:underline">{institution(p.institutionId)?.name}</Link></td>
                      <td data-label="তারিখ">{formatDate(p.date)}</td>
                      <td data-label="যে মাসের">{formatMonth(p.month)}</td>
                      <td data-label="মাধ্যম"><span>{p.method}{p.ref && <span className="block text-sm text-muted">{p.ref}</span>}</span></td>
                      <td data-label="টাকা" className="num">{taka(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <PaymentDialog institution={paying} onClose={() => setPaying(null)} />
    </>
  );
}
