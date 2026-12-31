"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, MapPin, Phone, Plus } from "lucide-react";
import { BranchForm } from "@/components/admin/branch-form";
import { Card, Dialog, Empty, PageHead } from "@/components/admin/ui";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { digits, num } from "@/lib/admin/data";
import { branchCounts, usePanel } from "@/lib/panel/store";

export default function Branches() {
  const { school, campus, home, madrasa, switchCampus, addBranch, branchPrice } = usePanel();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const branches = useMemo(() => branchCounts(school), [school]);
  if (campus.id !== school.campuses[0].id) return <><PageHead title="ব্রাঞ্চ" /><Card><Empty>শুধু মূল ব্রাঞ্চের {school.terms.head} নতুন ব্রাঞ্চ খুলতে পারেন।</Empty></Card></>;

  return (
    <>
      <PageHead title="ব্রাঞ্চ" text="প্রতিটি ব্রাঞ্চের শিক্ষার্থী, শিক্ষক, ফি ও ফল আলাদা।">
        <button type="button" onClick={() => setAdding(true)} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন ব্রাঞ্চ</button>
      </PageHead>
      <ul className="grid gap-5 lg:grid-cols-2">
        {branches.map(({ campus: c, students, teachers }, i) => (
          <li key={c.id} className="flex flex-col rounded-md border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
              <h2 className="text-xl font-bold text-brand">{c.name}</h2>
              {(i === 0 || c.closed) && <span className={`rounded-md border px-2 py-0.5 text-sm font-medium ${c.closed ? "border-red-300 bg-red-50 text-red-900" : "border-line bg-brand-tint text-brand"}`}>{c.closed ? "বন্ধ" : "মূল ব্রাঞ্চ"}</span>}
            </div>
            <p className="mt-1 flex items-center gap-2 text-muted"><MapPin size={16} className="shrink-0" aria-hidden /> {c.address}</p>
            <p className="flex items-center gap-2 text-muted"><Phone size={16} className="shrink-0" aria-hidden /> <a href={`tel:${c.phoneHref}`} className="hover:underline">{digits(c.phone)}</a></p>
            <div className="mt-4 flex flex-1 flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
              <span className="flex items-center gap-3"><TeacherAvatar islamic={madrasa} gender={c.teachers[0].gender} className="size-12 shrink-0" /><span className="leading-snug"><span className="block font-semibold">{c.teachers[0].name}</span><span className="text-sm text-muted">{c.teachers[0].role}</span></span></span>
              <dl className="flex gap-6 text-center">
                {([["শিক্ষার্থী", students], ["শিক্ষক", teachers]] as const).map(([k, v]) => <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-2xl leading-tight font-bold">{num(v)}</dd></div>)}
              </dl>
            </div>
            {i > 0 && !c.closed && <button type="button" onClick={() => { switchCampus(c.id, true); router.push(home); }} aria-label={`${c.name} এর প্যানেল খুলুন`} className="btn-sm btn-line mt-4"><LogIn size={17} aria-hidden /> প্যানেল খুলুন</button>}
          </li>
        ))}
      </ul>
      <Dialog open={adding} onClose={() => setAdding(false)} title="নতুন ব্রাঞ্চ">
        <BranchForm price={branchPrice} onCancel={() => setAdding(false)} onSave={(input) => { addBranch(input); setAdding(false); }} />
      </Dialog>
    </>
  );
}
