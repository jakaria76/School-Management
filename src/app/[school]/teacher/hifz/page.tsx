"use client";

import { useState } from "react";
import { CircleCheck, Save } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { formatDate, num } from "@/lib/admin/data";
import { HIFZ_PAGES, hifzPosition, QUALITY, TODAY, type Group, type HifzEntry, type Quality } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

const AMOUNTS = [0, 0.5, 1, 1.5, 2, 3, 4, 5];
const fresh: HifzEntry = { sabak: 1, sabki: "good", amukhta: "good" };

function Sheet({ group }: { group: Group }) {
  const { hifzEntries, saveHifz } = usePanel();
  const [draft, setDraft] = useState<Record<string, HifzEntry>>(() =>
    Object.fromEntries(group.students.map((s) => [s.id, hifzEntries[s.id] ?? { ...fresh, sabak: s.hifz! >= HIFZ_PAGES ? 0 : 1 }])),
  );
  const [changed, setChanged] = useState(false);
  const present = group.students.filter((s) => s.today !== "absent" && s.today !== "leave");
  const saved = present.every((s) => hifzEntries[s.id]);
  const change = (id: string, part: Partial<HifzEntry>) => {
    setDraft((d) => ({ ...d, [id]: { ...d[id], ...part } }));
    setChanged(true);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveHifz(Object.fromEntries(present.map((s) => [s.id, draft[s.id]])));
        setChanged(false);
      }}
    >
      <ul className="grid gap-4 lg:grid-cols-2">
        {group.students.map((s) => {
          const here = present.includes(s);
          // Position before today's lesson, so changing the lesson never counts it twice.
          const before = s.hifz! - (hifzEntries[s.id]?.sabak ?? 0);
          const entry = draft[s.id];
          return (
            <li key={s.id} className="rounded-md border border-line bg-white p-4">
              <p className="flex items-start justify-between gap-3">
                <span><span className="block text-lg leading-snug font-semibold">{s.name}</span><span className="text-sm text-muted">রোল {num(s.roll)}</span></span>
                <span className="text-right text-sm font-medium">{hifzPosition(Math.min(HIFZ_PAGES, before + (here ? entry.sabak : 0)))}</span>
              </p>
              {here ? (
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm font-medium">
                  <label>
                    সবক
                    <select value={entry.sabak} onChange={(e) => change(s.id, { sabak: Number(e.target.value) })} disabled={before >= HIFZ_PAGES} aria-label={`${s.name}, সবক`} className="field scroll-mb-32 px-2">
                      {AMOUNTS.map((a) => <option key={a} value={a}>{a ? `${num(a)} পৃষ্ঠা` : "নেই"}</option>)}
                    </select>
                  </label>
                  {(["sabki", "amukhta"] as const).map((k) => (
                    <label key={k}>
                      {k === "sabki" ? "সবকী" : "আমুখতা"}
                      <select value={entry[k]} onChange={(e) => change(s.id, { [k]: e.target.value as Quality })} aria-label={`${s.name}, ${k === "sabki" ? "সবকী" : "আমুখতা"}`} className={`field scroll-mb-32 px-2 ${entry[k] === "weak" ? "border-red-700 text-red-800" : ""}`}>
                        {Object.entries(QUALITY).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
              ) : <p className="mt-3 text-muted">আজ আসেনি</p>}
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-t-md border border-line bg-white p-4 shadow-[0_-6px_20px_rgb(0_0_0/0.08)]">
        <p>আজ মোট নতুন সবক <strong>{num(present.reduce((sum, s) => sum + draft[s.id].sabak, 0))}</strong> পৃষ্ঠা</p>
        {saved && !changed ? (
          <p role="status" className="flex min-h-11 items-center gap-2 font-semibold text-green-900"><CircleCheck size={19} aria-hidden /> সেভ হয়েছে</p>
        ) : (
          <button type="submit" className="btn-sm btn-brand max-sm:w-full"><Save size={18} aria-hidden /> আজকের সবক সেভ করুন</button>
        )}
      </div>
    </form>
  );
}

export default function HifzToday() {
  const { hifzGroup } = usePanel();
  if (!hifzGroup) return <Card><Empty>আপনার কোনো হিফজ ক্লাস নেই।</Empty></Card>;
  return (
    <>
      <PageHead title="হিফজের সবক" text={`${hifzGroup.label}, ${formatDate(TODAY)}`} />
      <Sheet group={hifzGroup} />
    </>
  );
}
