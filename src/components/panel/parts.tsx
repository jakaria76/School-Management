"use client";

import { Check, CircleCheck, CircleX, Clock, X } from "lucide-react";
import { num } from "@/lib/admin/data";
import { tr } from "@/lib/i18n/lang";
import type { Decision } from "@/lib/panel/data";

export function Initial({ name, className = "size-11" }: { name: string; className?: string }) {
  const first = [...new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(tr(name))][0].segment;
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-brand/12 font-display font-bold text-brand ${className}`}>{first}</span>;
}

/** Approve / refuse buttons while pending, then the decision with a way back. */
export function DecisionButtons({ status, subject, approved, rejected, onDecide }: { status: Decision; subject: string; approved: string; rejected: string; onDecide: (d: Decision) => void }) {
  if (status !== "pending") {
    const ok = status === "approved";
    return (
      <span className="flex flex-wrap items-center gap-x-3">
        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap ${ok ? "border-green-300 bg-green-50 text-green-900" : "border-red-300 bg-red-50 text-red-900"}`}>
          {ok ? <CircleCheck size={14} aria-hidden /> : <CircleX size={14} aria-hidden />} {ok ? approved : rejected}
        </span>
        <button type="button" onClick={() => onDecide("pending")} aria-label={`${subject}: সিদ্ধান্ত ফেরান`} className="min-h-10 text-sm font-medium text-brand hover:underline">ফেরান</button>
      </span>
    );
  }
  const look = "inline-flex min-h-10 items-center gap-1 rounded-md px-3 text-sm font-semibold transition-colors";
  return (
    <span className="flex gap-2">
      <button type="button" onClick={() => onDecide("approved")} aria-label={`${subject}: অনুমোদন দিন`} className={`${look} bg-brand text-white hover:bg-brand-deep`}><Check size={16} aria-hidden /> অনুমোদন</button>
      <button type="button" onClick={() => onDecide("rejected")} aria-label={`${subject}: ${rejected}`} className={`${look} border border-slate-400 hover:border-red-700 hover:text-red-700`}><X size={16} aria-hidden /> না</button>
    </span>
  );
}

const DECISIONS = {
  pending: ["অপেক্ষায়", Clock, "border-sky-300 bg-sky-50 text-sky-900"],
  approved: ["অনুমোদিত", CircleCheck, "border-green-300 bg-green-50 text-green-900"],
  rejected: ["বাতিল", CircleX, "border-red-300 bg-red-50 text-red-900"],
} as const;
export function DecisionBadge({ status }: { status: Decision }) {
  const [label, Icon, look] = DECISIONS[status];
  return <span className={`inline-flex items-center gap-1.5 self-start rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap ${look}`}><Icon size={14} aria-hidden /> {label}</span>;
}

export function DueBadge({ months }: { months: number }) {
  return months === 0 ? (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-green-300 bg-green-50 px-2 py-0.5 text-sm font-medium whitespace-nowrap text-green-900"><CircleCheck size={14} aria-hidden /> পরিশোধ</span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400 bg-amber-50 px-2 py-0.5 text-sm font-medium whitespace-nowrap text-amber-900"><Clock size={14} aria-hidden /> {num(months)} মাস বাকি</span>
  );
}

export const PAGE_SIZE = 20;
export function Pager({ page, total, onPage, size = PAGE_SIZE }: { page: number; total: number; onPage: (p: number) => void; size?: number }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages === 1) return null;
  return (
    <nav aria-label="পাতা" className="flex items-center justify-between gap-3 border-t border-line p-4">
      <button type="button" disabled={page === 0} onClick={() => onPage(page - 1)} className="btn-sm btn-line disabled:opacity-40">আগের</button>
      <span role="status">{num(pages)} পাতার {num(page + 1)}</span>
      <button type="button" disabled={page >= pages - 1} onClick={() => onPage(page + 1)} className="btn-sm btn-line disabled:opacity-40">পরের</button>
    </nav>
  );
}

export function Round({ color, children }: { color: string; children: React.ReactNode }) {
  return <span className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${color} 18%, white)`, color: `color-mix(in oklab, ${color} 70%, black)` }}>{children}</span>;
}
