"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { FinderCard, sameNumber } from "@/components/panel/student-finder";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { num } from "@/lib/admin/data";
import type { Teacher } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { says } from "@/lib/i18n/lang";

export function matchesTeacher(t: Teacher, query: string) {
  const q = query.trim();
  return !q || [t.name, t.subject, t.role].some((v) => says(v, q)) || sameNumber(q, [t.id, t.phone]);
}

/** Asks whose page, or whose form, to open. */
export function TeacherFinder({ to }: { to: "details" | "edit" }) {
  const { teachers, classes, madrasa, home } = usePanel();
  const [query, setQuery] = useState("");
  const [className, setClass] = useState("");
  const found = teachers.filter((t) => (!className || t.classes.includes(className)) && matchesTeacher(t, query));
  return (
    <div className="dash">
      <PageHead title={to === "edit" ? "তথ্য বদলান" : "বিস্তারিত তথ্য"} text={to === "edit" ? "যে শিক্ষকের তথ্য বদলাবেন তাঁকে বাছাই করুন।" : "যে শিক্ষকের তথ্য দেখবেন তাঁকে বাছাই করুন।"} />
      <section className="rounded-md border border-line bg-white">
        <div className="grid gap-3 border-b border-line p-5 sm:grid-cols-[1fr_13rem]">
          <span className="relative">
            <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="নাম, বিষয়, আইডি বা মোবাইল দিয়ে খুঁজুন" placeholder="নাম, বিষয়, আইডি বা মোবাইল দিয়ে খুঁজুন" className="field mt-0 pl-10" />
          </span>
          <select value={className} onChange={(e) => setClass(e.target.value)} aria-label="শ্রেণি" className="field mt-0"><option value="">সব শ্রেণি</option>{classes.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {found.length === 0 ? <Empty>এই খোঁজে কাউকে পাওয়া যায়নি।</Empty> : (
          <div className="p-5">
            <p role="status" className="mb-3 text-muted">{num(found.length)} জন</p>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {found.map((t) => <li key={t.id}><FinderCard href={`${home}/teachers/${t.id}${to === "edit" ? "/edit" : ""}`} avatar={<TeacherAvatar islamic={madrasa} gender={t.gender} photo={t.info?.photo} className="size-12 shrink-0" />} name={t.name} lines={[t.role, [t.subject, ...t.classes.filter((c) => c !== t.subject)].filter(Boolean).join(", ")]} /></li>)}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
