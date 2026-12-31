"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import type { Group } from "@/lib/panel/data";

/** The class chosen in the address (?class=), or the first of the given ones. */
export function useGroup(groups: Group[]) {
  const wanted = useSearchParams().get("class");
  return groups.find((g) => g.key === wanted) ?? groups[0];
}

export const NoClass = ({ title }: { title: string }) => <><PageHead title={title} /><Card><Empty>আপনার শ্রেণিতে এখনো কোনো শিক্ষার্থী নেই।</Empty></Card></>;

export function GroupTabs({ current, groups }: { current: string; groups: Group[] }) {
  const path = usePathname();
  if (groups.length < 2) return null;
  return (
    <nav aria-label="শ্রেণি বাছাই" className="mb-4 flex flex-wrap gap-2">
      {groups.map((g) => (
        <Link key={g.key} href={`${path}?class=${encodeURIComponent(g.key)}`} aria-current={g.key === current ? "true" : undefined} className={`btn-sm ${g.key === current ? "btn-brand" : "btn-line"}`}>{g.label}</Link>
      ))}
    </nav>
  );
}
