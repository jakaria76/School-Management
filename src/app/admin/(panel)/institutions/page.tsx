"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { InstitutionLogo, ProgressBar } from "@/components/admin/institution-parts";
import { Empty, PageHead, StatusBadge } from "@/components/admin/ui";
import { monthsDue, num, STATUSES, studentsIn, TYPES } from "@/lib/admin/data";
import { progressOf } from "@/lib/admin/record";
import { useAdmin } from "@/lib/admin/store";
import { says } from "@/lib/i18n/lang";

export default function Institutions() {
  const { institutions, planOf } = useAdmin();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");

  const q = query.trim().toLowerCase();
  const shown = institutions.filter(
    (i) =>
      (!q || [i.name, i.slug, i.headName, i.address, i.phone, i.headPhone, i.info?.nameEn ?? "", i.info?.eiin ?? "", i.info?.district ?? "", ...i.campuses.flatMap((c) => [c.name, c.address, c.headName, c.headPhone])].some((v) => says(v, q))) &&
      (!type || i.type === type) &&
      (!status || (status === "due" ? monthsDue(i) > 0 : status === "part" ? progressOf(i).percent < 100 : i.status === status)),
  );

  return (
    <>
      <PageHead title="প্রতিষ্ঠান" text={`মোট ${num(institutions.length)}টি`}>
        <Link href="/admin/institutions/new" className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন প্রতিষ্ঠান</Link>
      </PageHead>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="প্রতিষ্ঠান খুঁজুন" placeholder="নাম, প্রধান, ফোন, জেলা বা EIIN দিয়ে খুঁজুন" className="field mt-0" />
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="ধরন" className="field mt-0">
          <option value="">সব ধরন</option>
          {Object.entries(TYPES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="অবস্থা" className="field mt-0">
          <option value="">সব অবস্থা</option>
          {Object.entries(STATUSES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          <option value="due">টাকা বাকি</option>
          <option value="part">তথ্য অসম্পূর্ণ</option>
        </select>
      </div>
      <p role="status" className="sr-only">{num(shown.length)}টি প্রতিষ্ঠান দেখানো হচ্ছে</p>
      <div className="rounded-md border border-line bg-white">
        {shown.length === 0 ? <Empty>এই খোঁজে কোনো প্রতিষ্ঠান পাওয়া যায়নি।</Empty> : (
          <table className="data-table">
            <thead><tr><th>প্রতিষ্ঠান</th><th>প্রধান</th><th>প্যাকেজ</th><th className="num">শিক্ষার্থী</th><th>তথ্য</th><th>অবস্থা</th></tr></thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id}>
                  <td>
                    <span className="flex items-start gap-3"><InstitutionLogo institution={i} /><span className="min-w-0">
                    <Link href={`/admin/institutions/${i.id}`} className="font-semibold text-brand hover:underline">{i.name}</Link>
                    <span className="block text-sm text-muted">{TYPES[i.type]}, {i.address}{i.campuses.length > 1 && `, ${num(i.campuses.length)}টি ব্রাঞ্চ`}</span>
                    </span></span>
                  </td>
                  <td data-label="প্রধান"><span>{i.headName}<span className="block text-sm text-muted">{i.headPhone}</span></span></td>
                  <td data-label="প্যাকেজ">{planOf(i).name}</td>
                  <td data-label="শিক্ষার্থী" className="num">{num(studentsIn(i))}</td>
                  <td data-label="তথ্য"><ProgressBar percent={progressOf(i).percent} /></td>
                  <td data-label="অবস্থা"><StatusBadge institution={i} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
