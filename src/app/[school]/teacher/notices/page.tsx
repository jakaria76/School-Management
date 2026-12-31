"use client";

import { Card, Empty, PageHead } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin/data";
import { usePanel } from "@/lib/panel/store";

export default function TeacherNotices() {
  const { notices } = usePanel();
  return (
    <>
      <PageHead title="নোটিশ" />
      <Card className="max-w-3xl">
        {notices.length === 0 && <Empty>এখনো কোনো নোটিশ নেই।</Empty>}
        <ul className="-my-4 divide-y divide-line">
          {notices.map((n) => <li key={n.id} className="py-4"><h2 className="text-lg font-semibold">{n.title}</h2><p className="text-sm text-muted">{formatDate(n.date)}</p><p className="mt-1 break-words whitespace-pre-line">{n.text}</p></li>)}
        </ul>
      </Card>
    </>
  );
}
