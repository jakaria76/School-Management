import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Notice } from "@/lib/schools";
import { Card } from "@/components/ui/card";
import { DateLeaf } from "./section-title";

export function NoticeList({ slug, notices }: { slug: string; notices: Notice[] }) {
  return (
    <ul className="mt-8 space-y-3">
      {notices.map((n) => (
        <li key={n.id} data-reveal>
          <Card asChild className="group flex-row items-center gap-4 p-4 transition-[border-color,box-shadow] hover:border-brand hover:shadow-md sm:gap-5">
            <Link href={`/${slug}/notices/${n.id}`}>
              <DateLeaf day={n.day} month={n.month} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl leading-snug font-semibold group-hover:text-brand">{n.title}</span>
                <span className="mt-1 block text-muted">{n.text}</span>
              </span>
              <ArrowRight className="shrink-0 text-brand transition-transform group-hover:translate-x-1.5 max-sm:hidden" size={20} aria-hidden />
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  );
}
