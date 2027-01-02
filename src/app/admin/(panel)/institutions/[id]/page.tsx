"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Ban, Building2, CirclePlay, ExternalLink, FileText, Globe, LifeBuoy, LogIn, MapPin, Pencil, Phone, Printer, Settings, Wallet, type LucideIcon } from "lucide-react";
import { CampusCard } from "@/components/admin/campus-card";
import { hasSite as siteOf, InstitutionLogo, SetupCard } from "@/components/admin/institution-parts";
import { PaymentDialog } from "@/components/admin/payment-dialog";
import { Card, Dialog, Empty, PageHead, StatusBadge } from "@/components/admin/ui";
import { AnswerCards, Facts, RecordTabs, Signatures, type Fact } from "@/components/panel/record-parts";
import { digits, dueAmount, FEATURES, featuresOf, formatDate, formatMonth, monthsDue, nextMonth, num, studentsIn, taka, teachersIn, TYPES } from "@/lib/admin/data";
import { DISTRICTS, institutionSteps, recordOf } from "@/lib/admin/record";
import { useAdmin } from "@/lib/admin/store";
import { company } from "@/lib/site";

type Tab = "details" | "site" | "branches" | "bills" | "support" | "settings";

export default function InstitutionDetails() {
  const { id } = useParams<{ id: string }>();
  const { institution, planOf, plans, payments, tickets, patch, changePlan, setSuspended } = useAdmin();
  const [tab, setTab] = useState<Tab>("details");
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
  const asked = tickets.filter((t) => t.institutionId === id);
  const open = inst.campuses.filter((c) => !c.until).length;
  const due = dueAmount(inst, plan.price);
  const record = recordOf(inst);
  const steps = institutionSteps(inst.type, inst.slug);
  const sections = steps.filter((s) => !s.site).flatMap((s) => s.sections);
  const siteSections = steps.filter((s) => s.site).flatMap((s) => s.sections);
  const division = DISTRICTS.find(([, list]) => list.includes(record.district))?.[0];
  const hasSite = siteOf(inst);
  const stats: [string, string, string][] = [
    ["শিক্ষার্থী", num(studentsIn(inst)), plan.studentLimit === null ? "সীমা নেই" : `প্রতি ব্রাঞ্চে সর্বোচ্চ ${num(plan.studentLimit)}`],
    ["শিক্ষক", num(teachersIn(inst)), `${num(open)}টি ব্রাঞ্চে`],
    ["মাসিক বিল", taka(open * plan.price), `${plan.name} প্যাকেজ`],
    ["বাকি", taka(due), monthsDue(inst) > 0 ? `${num(monthsDue(inst))} মাসের` : inst.paidUntil ? `${formatMonth(inst.paidUntil)} পর্যন্ত পরিশোধ` : "ট্রায়াল চলছে"],
  ];
  const tabs: [Tab, string, LucideIcon][] = [
    ["details", "বিস্তারিত", FileText],
    ["site", "ওয়েবসাইট", Globe],
    ["branches", "ব্রাঞ্চ", Building2],
    ["bills", "বিল ও পেমেন্ট", Wallet],
    ["support", "সাপোর্ট", LifeBuoy],
    ["settings", "ফিচার ও সেটিংস", Settings],
  ];
  const account: Fact[] = [["ধরন", TYPES[inst.type]], ["ওয়েব ঠিকানা", `/${inst.slug}`], ["যুক্ত হয়েছে", formatDate(inst.joined)], ["প্যাকেজ", plan.name], ...(division ? [["বিভাগ\u200c", division] as Fact] : [])];

  return (
    <div className="record">
      <div className="print:hidden">
        <PageHead title="প্রতিষ্ঠানের তথ্য" back={{ href: "/admin/institutions", label: "সব প্রতিষ্ঠান" }}>
          <button type="button" onClick={() => window.print()} className="btn-sm btn-line"><Printer size={17} aria-hidden /> ফরম প্রিন্ট</button>
          <Link href={`/admin/institutions/${id}/edit`} className="btn-sm btn-line"><Pencil size={17} aria-hidden /> তথ্য বদলান</Link>
          <button type="button" onClick={() => setPaying(true)} className="btn-sm btn-brand"><Wallet size={17} aria-hidden /> পেমেন্ট যোগ</button>
        </PageHead>
      </div>
      <p className="mb-3 hidden text-center font-display text-lg font-bold print:block">{company.name}: প্রতিষ্ঠানের তথ্য ফরম</p>

      <section className="mb-5 rounded-md border border-line bg-white">
        <div className="flex flex-wrap items-start gap-5 p-5 sm:p-6">
          <InstitutionLogo institution={inst} className="size-20 text-4xl" />
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-2xl leading-tight font-bold">{inst.name}</h2>
            {record.nameEn && <p className="text-muted">{record.nameEn}</p>}
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
              <li className="flex items-center gap-1.5"><MapPin size={16} aria-hidden className="text-brand" /> {inst.address}</li>
              <li><a href={`tel:${inst.phone}`} className="flex items-center gap-1.5 hover:underline"><Phone size={16} aria-hidden className="text-brand" /> {digits(inst.phone)}</a></li>
            </ul>
          </div>
          <div className="flex flex-col gap-3 sm:items-end print:hidden">
            <StatusBadge institution={inst} />
            {hasSite && (
              <span className="flex flex-wrap gap-x-5">
                <a href={`/${inst.slug}`} target="_blank" className="inline-flex min-h-9 items-center gap-1.5 font-medium text-brand hover:underline"><ExternalLink size={16} aria-hidden /> ওয়েবসাইট</a>
                <a href={`/${inst.slug}/login`} target="_blank" className="inline-flex min-h-9 items-center gap-1.5 font-medium text-brand hover:underline"><LogIn size={16} aria-hidden /> লগইন পাতা</a>
              </span>
            )}
          </div>
        </div>
        <dl className="grid grid-cols-2 border-t border-line lg:grid-cols-4 print:hidden">
          {stats.map(([label, value, note], i) => (
            <div key={label} className={`px-5 py-4 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd><span className={`block font-display text-2xl font-bold ${label === "বাকি" && due > 0 ? "text-red-700" : ""}`}>{value}</span><span className="text-sm text-muted">{note}</span></dd>
            </div>
          ))}
        </dl>
      </section>

      <RecordTabs label="প্রতিষ্ঠানের তথ্যের ভাগ" tabs={tabs} tab={tab} onTab={setTab} />

      <div className={tab === "details" ? "" : "hidden print:block"}>
        <SetupCard institution={inst} />
        <div className="grid items-start gap-5 xl:grid-cols-2 print:grid-cols-1 print:gap-2">
          <Card title="অ্যাকাউন্ট" className="xl:col-span-2 print:col-span-1"><Facts items={account} /></Card>
          <AnswerCards info={record} sections={sections} />
        </div>
      </div>

      <div className="print:hidden">
        {tab === "site" && (
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <Card className="xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="min-w-0 flex-1 basis-72 text-muted">{siteSections.length === 0 ? "এটি ডেমো ওয়েবসাইট, এর লেখা এখান থেকে বদলানো যায় না।" : hasSite ? "ওয়েবসাইট চালু আছে। নিচের তথ্যগুলো সেখানে দেখা যাচ্ছে।" : "ওয়েবসাইট এখনো চালু হয়নি। তথ্য বদলান থেকে ওয়েবসাইটের ধাপগুলো পূরণ করে সেভ করুন।"}</p>
                <span className="flex flex-wrap gap-2">
                  {siteSections.length > 0 && <Link href={`/admin/institutions/${id}/edit?step=siteMain`} className="btn-sm btn-line"><Pencil size={17} aria-hidden /> লেখা ও ছবি বদলান</Link>}
                  {hasSite && <a href={`/${inst.slug}`} target="_blank" className="btn-sm btn-brand"><ExternalLink size={17} aria-hidden /> ওয়েবসাইট দেখুন</a>}
                </span>
              </div>
            </Card>
            <AnswerCards info={record} sections={siteSections} />
          </div>
        )}

        {tab === "branches" && <CampusCard institution={inst} />}

        {tab === "bills" && (
          <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.5fr]">
            <Card title="প্যাকেজ">
              <label className="font-medium">
                বর্তমান প্যাকেজ
                <select value={inst.planId} onChange={(e) => changePlan(id, e.target.value)} className="field">
                  {plans.map((p) => <option key={p.id} value={p.id}>{p.name}, প্রতি ব্রাঞ্চ {taka(p.price)}</option>)}
                </select>
              </label>
              <p className="mt-2 text-sm text-muted">প্যাকেজ বদলালে ফিচারগুলো নতুন প্যাকেজ অনুযায়ী বসবে।</p>
              <dl className="mt-4 divide-y divide-line border-t border-line">
                <div className="flex justify-between gap-4 py-2.5"><dt>মাসিক বিল{open > 1 && `, ${num(open)}টি ব্রাঞ্চ`}</dt><dd className="font-semibold">{taka(open * plan.price)}</dd></div>
                <div className="flex justify-between gap-4 py-2.5"><dt>পরিশোধ করা আছে</dt><dd className="font-semibold">{inst.paidUntil ? formatMonth(inst.paidUntil) : "এখনো নেই"}</dd></div>
                <div className="flex justify-between gap-4 py-2.5"><dt>পরের বিল</dt><dd className="font-semibold">{formatMonth(nextMonth(inst))}</dd></div>
                <div className="flex justify-between gap-4 py-2.5"><dt>মোট বাকি</dt><dd className={`font-semibold ${due > 0 ? "text-red-700" : ""}`}>{taka(due)}</dd></div>
              </dl>
              <button type="button" onClick={() => setPaying(true)} className="btn-sm btn-brand mt-3 w-full"><Wallet size={17} aria-hidden /> পেমেন্ট যোগ</button>
            </Card>
            <Card title="পেমেন্টের ইতিহাস" action={history.length > 0 && <span className="text-muted">মোট <strong className="text-ink">{taka(history.reduce((s, p) => s + p.amount, 0))}</strong></span>}>
              {history.length === 0 ? <Empty>এখনো কোনো পেমেন্ট নেই।</Empty> : (
                <div className="-m-5">
                  <table className="data-table">
                    <thead><tr><th>মাস</th><th>তারিখ</th><th>মাধ্যম</th><th className="num">টাকা</th></tr></thead>
                    <tbody>
                      {history.map((p) => (
                        <tr key={p.id}><td className="font-medium">{formatMonth(p.month)}</td><td data-label="তারিখ">{formatDate(p.date)}</td><td data-label="মাধ্যম"><span>{p.method}{p.ref && <span className="block text-sm text-muted">{p.ref}</span>}</span></td><td data-label="টাকা" className="num">{taka(p.amount)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )}

        {tab === "support" && (
          <Card title="পাঠানো সমস্যা ও প্রশ্ন" action={<Link href="/admin/support" className="py-2 text-sm font-medium text-brand hover:underline">উত্তর দিন</Link>}>
            {asked.length === 0 ? <Empty>এই প্রতিষ্ঠান এখনো কিছু জানায়নি।</Empty> : (
              <ul className="-my-4 divide-y divide-line">
                {asked.map((t) => (
                  <li key={t.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-4">
                    <span className="min-w-0 flex-1 basis-60"><span className="block font-semibold">{t.subject}</span><span className="text-muted">{t.text}</span></span>
                    <span className="text-sm text-muted">{formatDate(t.date)}, <strong className={t.resolved ? "text-green-800" : "text-amber-800"}>{t.resolved ? "সমাধান হয়েছে" : "খোলা"}</strong></span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {tab === "settings" && (
          <div className="grid items-start gap-5 xl:grid-cols-2">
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
        )}
      </div>
      <Signatures names={["প্রতিষ্ঠান প্রধানের", "কোম্পানির প্রতিনিধির"]} />

      <PaymentDialog institution={paying ? inst : null} onClose={() => setPaying(false)} />
      <Dialog open={confirming} onClose={() => setConfirming(false)} title="প্রতিষ্ঠানটি বন্ধ করবেন?">
        <p className="mt-2 text-muted">{inst.name} এর {num(teachersIn(inst))} জন শিক্ষক ও {num(studentsIn(inst))} জন শিক্ষার্থী লগইন করতে পারবেন না। যেকোনো সময় আবার চালু করা যাবে।</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-sm btn-line" onClick={() => setConfirming(false)}>থাক</button>
          <button type="button" className="btn-sm btn-danger" onClick={() => { setSuspended(inst, true); setConfirming(false); }}>বন্ধ করুন</button>
        </div>
      </Dialog>
    </div>
  );
}
