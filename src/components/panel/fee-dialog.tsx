"use client";

import { Dialog } from "@/components/admin/ui";
import { digits, num, taka } from "@/lib/admin/data";
import type { Student } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

/** Records fee money the head has received; open while a student is given. */
export function FeeDialog({ student: s, onClose }: { student: Student | null; onClose: () => void }) {
  const { collectFee } = usePanel();
  return (
    <Dialog open={!!s} onClose={onClose} title="ফি নিন">
      {s && (
        <form onSubmit={(e) => { e.preventDefault(); collectFee(s.id, Number(new FormData(e.currentTarget).get("months"))); onClose(); }}>
          <p className="mt-2 font-semibold">{s.name}</p>
          <p className="text-muted">{s.className} ({s.section}), রোল {num(s.roll)}, আইডি {digits(s.id)}</p>
          <label className="mt-4 block font-medium">
            কত মাসের ফি
            <select name="months" defaultValue={s.due} className="field">
              {Array.from({ length: s.due }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{num(m)} মাস, {taka(m * s.fee)}</option>)}
            </select>
          </label>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-sm btn-line" onClick={onClose}>বাতিল</button>
            <button type="submit" className="btn-sm btn-brand">টাকা পেয়েছি</button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
