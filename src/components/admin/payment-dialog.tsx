"use client";

import { billFor, campusesBilled, formatMonth, METHODS, nextMonth, num, taka, TODAY, type Institution } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";
import { Dialog } from "./ui";

export function PaymentDialog({ institution, onClose }: { institution: Institution | null; onClose: () => void }) {
  const { planOf, recordPayment } = useAdmin();
  return (
    <Dialog open={!!institution} onClose={onClose} title="পেমেন্ট যোগ করুন">
      {institution && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const get = (key: string) => String(form.get(key) ?? "").trim();
            recordPayment(institution, { method: get("method"), date: get("date"), ref: get("ref") || undefined });
            onClose();
          }}
        >
          <p className="mt-2 text-muted">{institution.name}</p>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            <div className="flex justify-between py-2"><dt>যে মাসের জন্য</dt><dd className="font-semibold">{formatMonth(nextMonth(institution))}</dd></div>
            <div className="flex justify-between py-2"><dt>টাকা ({planOf(institution).name}{campusesBilled(institution, nextMonth(institution)) > 1 && `, ${num(campusesBilled(institution, nextMonth(institution)))}টি ব্রাঞ্চ`})</dt><dd className="font-semibold">{taka(billFor(institution, nextMonth(institution), planOf(institution).price))}</dd></div>
          </dl>
          <label className="mt-4 block font-medium">যেদিন পেয়েছেন<input name="date" type="date" required min={institution.joined} max={TODAY} defaultValue={TODAY} className="field" /></label>
          <label className="mt-4 block font-medium">
            যেভাবে পেয়েছেন
            <select name="method" className="field">{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <label className="mt-4 block font-medium">লেনদেন বা চেক নম্বর<input name="ref" maxLength={40} placeholder="থাকলে লিখুন" autoComplete="off" className="field" /></label>
          {institution.status === "suspended" && <p className="mt-3 text-sm text-muted">প্রতিষ্ঠানটি বন্ধ আছে। পেমেন্টের পর আলাদা করে চালু করতে হবে।</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn-sm btn-line" onClick={onClose}>বাতিল</button>
            <button type="submit" className="btn-sm btn-brand">টাকা পেয়েছি</button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
