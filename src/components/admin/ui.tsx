"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Ban, CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { monthsDue, num, STATUSES, type Institution } from "@/lib/admin/data";

export function PageHead({ title, text, back, children }: { title: string; text?: string; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="mb-2 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-brand hover:underline">
          <ArrowLeft size={16} aria-hidden /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          {text && <p className="text-muted">{text}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-md border border-line bg-white ${className}`}>
      {title && (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 border-b border-line px-5 py-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

const looks = {
  active: ["bg-green-50 text-green-900 border-green-300", CircleCheck],
  trial: ["bg-sky-50 text-sky-900 border-sky-300", Clock],
  suspended: ["bg-red-50 text-red-900 border-red-300", Ban],
} as const;

const badge = "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium whitespace-nowrap";

export function StatusBadge({ institution }: { institution: Institution }) {
  const [look, Icon] = looks[institution.status];
  const due = monthsDue(institution);
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <span className={`${badge} ${look}`}><Icon size={14} aria-hidden /> {STATUSES[institution.status]}</span>
      {due > 0 && (
        <span className={`${badge} border-amber-400 bg-amber-50 text-amber-900`}>
          <TriangleAlert size={14} aria-hidden /> {num(due)} মাস বাকি
        </span>
      )}
    </span>
  );
}

export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto w-[min(92vw,28rem)] rounded-md bg-white p-6 text-ink shadow-xl backdrop:bg-black/50">
      <h2 className="text-xl font-bold">{title}</h2>
      {open && children}
    </dialog>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-8 text-center text-muted">{children}</p>;
