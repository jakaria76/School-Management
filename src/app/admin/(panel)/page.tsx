"use client";

import Link from "next/link";
import { Building2, GraduationCap, Plus, TriangleAlert, Wallet } from "lucide-react";
import { IncomeChart } from "@/components/admin/income-chart";
import { Card, Empty, PageHead, StatusBadge } from "@/components/admin/ui";
import { dueAmount, formatDate, formatMonth, incomeIn, lastMonths, monthsDue, num, studentsIn, taka, THIS_MONTH, TODAY, TYPES, type InstitutionType } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";

export default function Dashboard() {
  const { institutions, payments, planOf } = useAdmin();
  const running = institutions.filter((i) => i.status !== "suspended");
  const overdue = institutions.filter((i) => monthsDue(i) > 0).sort((a, b) => monthsDue(b) - monthsDue(a));
  const dueOf = (i: (typeof institutions)[number]) => dueAmount(i, planOf(i).price);
  const totalDue = overdue.reduce((sum, i) => sum + dueOf(i), 0);
  const byType = (Object.keys(TYPES) as InstitutionType[])
    .map((type) => ({ type, count: institutions.filter((i) => i.type === type).length }))
    .sort((a, b) => b.count - a.count);
  const newest = [...institutions].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 4);

  const stats = [
    { icon: Building2, label: "চালু প্রতিষ্ঠান", value: num(running.length), note: `মোট ${num(institutions.length)}টির মধ্যে`, href: "/admin/institutions" },
    { icon: GraduationCap, label: "মোট শিক্ষার্থী", value: num(running.reduce((s, i) => s + studentsIn(i), 0)), note: "চালু প্রতিষ্ঠানগুলোতে", href: "/admin/institutions" },
    { icon: Wallet, label: "এ মাসের আয়", value: taka(incomeIn(payments, THIS_MONTH)), note: formatMonth(THIS_MONTH), href: "/admin/payments" },
    { icon: TriangleAlert, label: "মোট বাকি", value: taka(totalDue), note: `${num(overdue.length)}টি প্রতিষ্ঠানের কাছে`, href: "/admin/payments" },
  ];

  return (
    <>
      <PageHead title="ড্যাশবোর্ড" text={formatDate(TODAY)}>
        <Link href="/admin/institutions/new" className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন প্রতিষ্ঠান</Link>
      </PageHead>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, ...s }) => (
          <li key={s.label}>
            <Link href={s.href} className="flex h-full items-start justify-between gap-3 rounded-md border border-line bg-white p-5 transition-colors hover:border-brand">
              <span>
                <span className="block font-medium text-muted">{s.label}</span>
                <span className="block font-display text-3xl leading-tight font-bold">{s.value}</span>
                <span className="mt-1 block text-sm text-muted">{s.note}</span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-md bg-brand-tint text-brand"><Icon size={22} aria-hidden /></span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card title="গত ৬ মাসের আয়">
          <IncomeChart points={lastMonths(6).map((month) => ({ month, amount: incomeIn(payments, month) }))} />
        </Card>
        <Card title="কার টাকা বাকি" action={<Link href="/admin/payments" className="text-sm font-medium text-brand hover:underline">সব পেমেন্ট</Link>}>
          {overdue.length === 0 ? <Empty>কারও টাকা বাকি নেই।</Empty> : (
            <ul className="-my-2 divide-y divide-line">
              {overdue.slice(0, 5).map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/institutions/${i.id}`} className="group flex items-start justify-between gap-3 py-3">
                    <span><span className="block font-semibold group-hover:underline">{i.name}</span><span className="mt-1 block"><StatusBadge institution={i} /></span></span>
                    <span className="font-semibold tabular-nums">{taka(dueOf(i))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="নতুন যুক্ত হয়েছে" action={<Link href="/admin/institutions" className="text-sm font-medium text-brand hover:underline">সব প্রতিষ্ঠান</Link>}>
          <ul className="-my-2 divide-y divide-line">
            {newest.map((i) => (
              <li key={i.id}>
                <Link href={`/admin/institutions/${i.id}`} className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <span><span className="block font-semibold group-hover:underline">{i.name}</span><span className="text-sm text-muted">{TYPES[i.type]}, {formatDate(i.joined)}</span></span>
                  <StatusBadge institution={i} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="ধরন অনুযায়ী">
          <ul className="space-y-3">
            {byType.map(({ type, count }) => (
              <li key={type}>
                <span className="flex justify-between"><span>{TYPES[type]}</span><span className="font-semibold">{num(count)}</span></span>
                <span aria-hidden className="mt-1 block h-2 rounded-r bg-brand" style={{ width: `${(count / Math.max(byType[0].count, 1)) * 100}%` }} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
