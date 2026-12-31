import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Notice } from "@/lib/schools";

export function NoticeList({ slug, notices }: { slug: string; notices: Notice[] }) {
  return (
    <ul className="mt-6 divide-y divide-line border-y border-line">
      {notices.map((n) => (
        <li key={n.id} data-reveal>
          <Link href={`/${slug}/notices/${n.id}`} className="group flex items-center gap-5 py-5">
            <span className="w-20 shrink-0 text-center text-sm leading-tight text-muted">
              <span className="block font-display text-3xl leading-tight font-bold text-brand">{n.day}</span>
              {n.month}
            </span>
            <span className="flex-1">
              <span className="block font-display text-xl leading-snug font-semibold group-hover:text-brand group-hover:underline">{n.title}</span>
              <span className="mt-1 block text-muted">{n.text}</span>
            </span>
            <ArrowRight className="shrink-0 text-brand transition-transform group-hover:translate-x-1.5" size={20} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
