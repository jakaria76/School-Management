"use client";

import { useState } from "react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin/data";
import { usePanel } from "@/lib/panel/store";

export default function PanelNotices() {
  const { notices, addNotice } = usePanel();
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHead title="নোটিশ" text="শিক্ষক, শিক্ষার্থী ও অভিভাবকদের জন্য।" />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card title="নতুন নোটিশ">
          <form
            onChange={() => setSaved(false)}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              addNotice(String(form.get("title")).trim(), String(form.get("text")).trim());
              e.currentTarget.reset();
              setSaved(true);
            }}
          >
            <label className="block font-medium">শিরোনাম<input name="title" required maxLength={120} className="field" /></label>
            <label className="mt-4 block font-medium">বিস্তারিত<textarea name="text" required rows={4} className="field py-2.5" /></label>
            <button type="submit" className="btn-sm btn-brand mt-5">নোটিশ যোগ করুন</button>
            <p role="status" className="mt-2 min-h-6 text-sm font-medium text-green-800">{saved && "নোটিশ যোগ হয়েছে।"}</p>
          </form>
        </Card>
        <Card title="আগের নোটিশ">
          {notices.length === 0 && <Empty>এখনো কোনো নোটিশ নেই।</Empty>}
          <ul className="-my-4 divide-y divide-line">
            {notices.map((n) => (
              <li key={n.id} className="py-4"><h3 className="text-lg font-semibold">{n.title}</h3><p className="text-sm text-muted">{formatDate(n.date)}</p><p className="mt-1 break-words whitespace-pre-line">{n.text}</p></li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
