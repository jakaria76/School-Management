"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { NoClass } from "@/components/panel/group-tabs";
import { formatDate } from "@/lib/admin/data";
import { TODAY } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import { ask } from "@/lib/i18n/lang";

export default function HomeworkPage() {
  const { groups, homework: all, homeworkBy, me, addHomework, removeHomework } = usePanel();
  const homework = all.filter((h) => homeworkBy(h)?.id === me.id);
  const [saved, setSaved] = useState(false);
  if (groups.length === 0) return <NoClass title="হোমওয়ার্ক" />;
  return (
    <>
      <PageHead title="হোমওয়ার্ক" />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card title="নতুন হোমওয়ার্ক">
          <form
            onChange={() => setSaved(false)}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const get = (k: string) => String(form.get(k)).trim();
              addHomework({ group: get("group"), title: get("title"), text: get("text"), due: get("due") });
              e.currentTarget.reset();
              setSaved(true);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="font-medium">শ্রেণি<select name="group" className="field">{groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}</select></label>
              <label className="font-medium">জমার শেষ দিন<input name="due" type="date" required min={TODAY} className="field" /></label>
            </div>
            <label className="mt-4 block font-medium">শিরোনাম<input name="title" required maxLength={120} className="field" /></label>
            <label className="mt-4 block font-medium">বিস্তারিত<textarea name="text" required rows={3} className="field py-2.5" /></label>
            <button type="submit" className="btn-sm btn-brand mt-5">হোমওয়ার্ক দিন</button>
            <p role="status" className="mt-2 min-h-6 text-sm font-medium text-green-800">{saved && "হোমওয়ার্ক যোগ হয়েছে।"}</p>
          </form>
        </Card>
        <Card title="দেওয়া হোমওয়ার্ক">
          {homework.length === 0 ? <Empty>কোনো হোমওয়ার্ক দেওয়া নেই।</Empty> : (
            <ul className="-my-4 divide-y divide-line">
              {homework.map((h) => (
                <li key={h.id} className="flex gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold">{h.title}</h3>
                    <p className="text-sm text-muted">{groups.find((g) => g.key === h.group)?.label}, দেওয়া {formatDate(h.given)}</p>
                    <p className="mt-1 break-words whitespace-pre-line">{h.text}</p>
                    <p className="mt-1 font-medium">জমা {formatDate(h.due)}</p>
                  </div>
                  <button type="button" onClick={() => ask(`"${h.title}" মুছে ফেলবেন?`) && removeHomework(h.id)} aria-label={`${h.title} মুছুন`} className="grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-700"><Trash2 size={19} /></button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
