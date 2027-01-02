"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Card, PageHead } from "@/components/admin/ui";
import { formatDate, TYPES, type InstitutionType, type Notice } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";

const audienceName = (a: Notice["audience"]) => (a === "all" ? "সব প্রতিষ্ঠান" : `সব ${TYPES[a as InstitutionType]}`);

export default function Notices() {
  const { notices, addNotice } = useAdmin();
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHead title="নোটিশ" text="প্রতিষ্ঠানের প্রধানেরা নিজের প্যানেলে এই নোটিশ দেখবেন।" />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card title="নতুন নোটিশ">
          <form
            onChange={() => setSaved(false)}
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const get = (k: string) => String(new FormData(form).get(k)).trim();
              addNotice({ audience: get("audience") as Notice["audience"], title: get("title"), text: get("text") });
              form.reset();
              setSaved(true);
            }}
          >
            <label className="block font-medium">
              কাদের জন্য
              <select name="audience" className="field">
                <option value="all">সব প্রতিষ্ঠান</option>
                {Object.entries(TYPES).map(([id, label]) => <option key={id} value={id}>সব {label}</option>)}
              </select>
            </label>
            <label className="mt-4 block font-medium">শিরোনাম<input name="title" required maxLength={120} className="field" /></label>
            <label className="mt-4 block font-medium">বিস্তারিত<textarea name="text" required rows={4} className="field py-2.5" /></label>
            <button type="submit" className="btn-sm btn-brand mt-5"><Send size={17} aria-hidden /> নোটিশ যোগ করুন</button>
            <p role="status" className="mt-2 min-h-6 text-sm font-medium text-green-800">{saved && "নোটিশ যোগ হয়েছে।"}</p>
          </form>
        </Card>
        <Card title="আগের নোটিশ">
          <ul className="-my-4 divide-y divide-line">
            {notices.map((n) => (
              <li key={n.id} className="py-4">
                <h3 className="text-lg font-semibold">{n.title}</h3>
                <p className="text-sm text-muted">{formatDate(n.date)}, {audienceName(n.audience)}</p>
                <p className="mt-1 break-words whitespace-pre-line">{n.text}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
