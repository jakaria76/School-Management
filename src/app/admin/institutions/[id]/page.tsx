"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Ban, CirclePlay, ExternalLink, Pencil, Wallet } from "lucide-react";
import { CampusCard } from "@/components/admin/campus-card";
import { PaymentDialog } from "@/components/admin/payment-dialog";
import { Card, Dialog, Empty, PageHead, StatusBadge } from "@/components/admin/ui";
import { dueAmount, FEATURES, featuresOf, formatDate, formatMonth, monthsDue, num, studentsIn, taka, teachersIn, TYPES } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";
import { getSchool } from "@/lib/schools";

export default function InstitutionDetails() {
  const { id } = useParams<{ id: string }>();
  const { institution, planOf, plans, payments, patch, changePlan, setSuspended } = useAdmin();
  const [paying, setPaying] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const inst = institution(id);
  if (!inst) {
    return (
      <Card>
        <Empty>প্রতিষ্ঠানটি পাওয়া যায়নি।</Empty>
        <p className="text-center"><Link href="/admin/institutions" className="font-medium text-brand hover:underline">সব প্রতিষ্ঠান দেখুন</Link></p>
      </Card>
    );
  }

  const plan = planOf(inst);
  const suspended = inst.status === "suspended";
  const history = payments.filter((p) => p.institutionId === id);
  const open = inst.campuses.filter((c) => !c.until).length;
  const info = [
    ["ধরন", TYPES[inst.type]],
    ["ঠিকানা", inst.address],
    ["অফিসের ফোন", inst.phone],
    ["প্রধান", inst.headName],
    ["মোবাইল", inst.headPhone],
    ["ওয়েব ঠিকানা", `/${inst.slug}`],
    ["যুক্ত হয়েছে", formatDate(inst.joined)],
    ["শিক্ষক", num(teachersIn(inst))],
    ["শিক্ষার্থী", num(studentsIn(inst))],
  ];

  return (
    <>
      <PageHead title={inst.name} back={{ href: "/admin/institutions", label: "সব প্রতিষ্ঠান" }}>
        {getSchool(inst.slug) && <a href={`/${inst.slug}`} target="_blank" className="btn-sm btn-line"><ExternalLink size={17} aria-hidden /> ল্যান্ডিং পেজ</a>}
        <Link href={`/admin/institutions/${id}/edit`} className="btn-sm btn-line"><Pencil size={17} aria-hidden /> তথ্য বদলান</Link>
        <button type="button" onClick={() => setPaying(true)} className="btn-sm btn-brand"><Wallet size={17} aria-hidden /> পেমেন্ট যোগ</button>
      </PageHead>

      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Card title="তথ্য" action={<StatusBadge institution={inst} />}>
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {info.map(([label, value]) => <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-medium break-words">{value}</dd></div>)}
            </dl>
          </Card>
          <CampusCard institution={inst} />
          <Card title="পেমেন্টের ইতিহাস">
            {history.length === 0 ? <Empty>এখনো কোনো পেমেন্ট নেই।</Empty> : (
              <div className="-m-5">
                <table className="data-table">
                  <thead><tr><th>মাস</th><th>তারিখ</th><th>মাধ্যম</th><th className="num">টাকা</th></tr></thead>
                  <tbody>
                    {history.map((p) => (
                      <tr key={p.id}><td className="font-medium">{formatMonth(p.month)}</td><td data-label="তারিখ">{formatDate(p.date)}</td><td data-label="মাধ্যম">{p.method}</td><td data-label="টাকা" className="num">{taka(p.amount)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="প্যাকেজ">
            <label className="font-medium">
              বর্তমান প্যাকেজ
              <select value={inst.planId} onChange={(e) => changePlan(id, e.target.value)} className="field">
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name}, প্রতি ব্রাঞ্চ {taka(p.price)}</option>)}
              </select>
            </label>
            <p className="mt-2 text-sm text-muted">প্যাকেজ বদলালে নিচের ফিচারগুলো নতুন প্যাকেজ অনুযায়ী বসবে।</p>
            <p className="mt-4 flex justify-between gap-4 rounded-md bg-brand-tint p-3"><span>মাসিক বিল{open > 1 && `, ${num(open)}টি ব্রাঞ্চ`}</span><strong>{taka(open * plan.price)}</strong></p>
            <p className="mt-4 border-t border-line pt-4">
              {inst.paidUntil ? <>পরিশোধ করা আছে <strong>{formatMonth(inst.paidUntil)}</strong> পর্যন্ত।</> : "ট্রায়াল চলছে, এখনো পেমেন্ট হয়নি।"}
              {monthsDue(inst) > 0 && <> বাকি <strong>{taka(dueAmount(inst, plan.price))}</strong>।</>}
            </p>
          </Card>
          <Card title="ফিচার">
            <ul className="-my-2 divide-y divide-line">
              {featuresOf(inst.type).map((f) => (
                <li key={f}>
                  <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
                    {FEATURES[f]}
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={inst.features.includes(f)}
                      onChange={(e) => patch(id, { features: e.target.checked ? [...inst.features, f] : inst.features.filter((x) => x !== f) })}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </Card>
          <Card title={suspended ? "প্রতিষ্ঠান চালু করুন" : "প্রতিষ্ঠান বন্ধ করুন"}>
            <p className="text-muted">{suspended ? "চালু করলে সবাই আবার লগইন করতে পারবেন।" : "বন্ধ করলে এই প্রতিষ্ঠানের কেউ লগইন করতে পারবেন না। তথ্য মুছে যাবে না।"}</p>
            {suspended ? (
              <button type="button" onClick={() => setSuspended(inst, false)} className="btn-sm btn-brand mt-4"><CirclePlay size={18} aria-hidden /> চালু করুন</button>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="btn-sm btn-danger mt-4"><Ban size={18} aria-hidden /> বন্ধ করুন</button>
            )}
          </Card>
        </div>
      </div>

      <PaymentDialog institution={paying ? inst : null} onClose={() => setPaying(false)} />
      <Dialog open={confirming} onClose={() => setConfirming(false)} title="প্রতিষ্ঠানটি বন্ধ করবেন?">
        <p className="mt-2 text-muted">{inst.name} এর {num(teachersIn(inst))} জন শিক্ষক ও {num(studentsIn(inst))} জন শিক্ষার্থী লগইন করতে পারবেন না। যেকোনো সময় আবার চালু করা যাবে।</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-sm btn-line" onClick={() => setConfirming(false)}>থাক</button>
          <button type="button" className="btn-sm btn-danger" onClick={() => { setSuspended(inst, true); setConfirming(false); }}>বন্ধ করুন</button>
        </div>
      </Dialog>
    </>
  );
}
