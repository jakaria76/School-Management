"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { Empty, PageHead } from "@/components/admin/ui";
import { western } from "@/components/panel/form-parts";
import { Pager } from "@/components/panel/parts";
import { StudentAvatar } from "@/components/student-avatar";
import { digits, num } from "@/lib/admin/data";
import type { Student } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { says } from "@/lib/i18n/lang";

const onlyDigits = (v: string) => western(v).replace(/\D/g, "").replace(/^88(?=0)/, "");
/** Whether a typed number, in Bangla or English digits, is part of any of these. */
export function sameNumber(q: string, values: string[]) {
  const number = onlyDigits(q);
  return !!number && /^[Tt]?[\d০-৯\s+-]+$/.test(q) && values.some((v) => onlyDigits(v).includes(number));
}

/** Finds by name, or by id or phone in Bangla or English digits. */
export function matches(s: Student, query: string) {
  const q = query.trim();
  return !q || says(s.name, q) || sameNumber(q, [s.id, s.phone]);
}

export function FinderCard({ href, avatar, name, lines }: { href: string; avatar: React.ReactNode; name: string; lines: string[] }) {
  return (
    <Link href={href} className="flex h-full items-center gap-3 rounded-md border border-line p-3 transition-colors hover:border-brand hover:bg-brand-tint">
      {avatar}
      <span className="min-w-0 flex-1 leading-snug"><span className="block font-semibold">{name}</span>{lines.filter(Boolean).map((l) => <span key={l} className="block text-sm text-muted">{l}</span>)}</span>
      <ChevronRight size={18} aria-hidden className="shrink-0 text-muted" />
    </Link>
  );
}

const SIZE = 24;

/** Asks whose page, or whose form, to open. */
export function StudentFinder({ to }: { to: "details" | "edit" }) {
  const { students, classes, madrasa, home } = usePanel();
  const [query, setQuery] = useState("");
  const [className, setClass] = useState("");
  const [section, setSection] = useState("");
  const [page, setPage] = useState(0);
  const inClass = students.filter((s) => !className || s.className === className);
  const sections = [...new Set(inClass.map((s) => s.section))].sort();
  const found = inClass
    .filter((s) => (!section || s.section === section) && matches(s, query))
    .sort((a, b) => classes.indexOf(a.className) - classes.indexOf(b.className) || a.section.localeCompare(b.section) || a.roll - b.roll);
  return (
    <div className="dash">
      <PageHead title={to === "edit" ? "তথ্য বদলান" : "বিস্তারিত তথ্য"} text={to === "edit" ? "যার তথ্য বদলাবেন তাকে বাছাই করুন।" : "যার তথ্য দেখবেন তাকে বাছাই করুন।"} />
      <section className="rounded-md border border-line bg-white">
        <div className="grid gap-3 border-b border-line p-5 sm:grid-cols-2 lg:grid-cols-[1fr_13rem_10rem]">
          <span className="relative sm:max-lg:col-span-2">
            <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="নাম, আইডি বা মোবাইল দিয়ে খুঁজুন" placeholder="নাম, আইডি বা মোবাইল দিয়ে খুঁজুন" className="field mt-0 pl-10" />
          </span>
          <select value={className} onChange={(e) => { setClass(e.target.value); setSection(""); setPage(0); }} aria-label="শ্রেণি" className="field mt-0"><option value="">সব শ্রেণি</option>{classes.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={section} onChange={(e) => { setSection(e.target.value); setPage(0); }} aria-label="শাখা" className="field mt-0"><option value="">সব শাখা</option>{sections.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {found.length === 0 ? <Empty>{students.length ? "এই খোঁজে কাউকে পাওয়া যায়নি।" : "এখনো কোনো শিক্ষার্থী যোগ করা হয়নি।"}</Empty> : (
          <div className="p-5">
            <p role="status" className="mb-3 text-muted">{num(found.length)} জন</p>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {found.slice(page * SIZE, (page + 1) * SIZE).map((s) => (
                <li key={s.id}><FinderCard href={`${home}/students/${s.id}${to === "edit" ? "/edit" : ""}`} avatar={<StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-12 shrink-0" />} name={s.name} lines={[`${s.className} (${s.section}), রোল ${num(s.roll)}`, `আইডি ${digits(s.id)}`]} /></li>
              ))}
            </ul>
          </div>
        )}
        <Pager page={page} total={found.length} onPage={setPage} size={SIZE} />
      </section>
    </div>
  );
}
