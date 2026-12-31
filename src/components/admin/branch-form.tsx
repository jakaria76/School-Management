"use client";

import { taka, type AdminCampus } from "@/lib/admin/data";
import type { CampusInput } from "@/lib/admin/store";
import { phone } from "./institution-form";

/** Used by the super admin and by a school's own head. Adding shows what it costs. */
export function BranchForm({ initial, price, onSave, onCancel }: { initial?: AdminCampus; price: number; onSave: (input: CampusInput) => void; onCancel: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()])) as unknown as CampusInput);
      }}
    >
      <label className="mt-4 block font-medium">ব্রাঞ্চের নাম<input name="name" required pattern=".*\S.*" maxLength={60} defaultValue={initial?.name} placeholder="যেমন: উত্তরা ব্রাঞ্চ" className="field" /></label>
      <label className="mt-4 block font-medium">ঠিকানা<input name="address" required pattern=".*\S.*" defaultValue={initial?.address} className="field" /></label>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
        <label className="font-medium">ব্রাঞ্চ প্রধানের নাম<input name="headName" required pattern=".*\S.*" defaultValue={initial?.headName} className="field" /></label>
        <label className="font-medium">পুরুষ বা মহিলা<select name="headGender" defaultValue={initial?.headGender ?? "male"} className="field"><option value="male">পুরুষ</option><option value="female">মহিলা</option></select></label>
      </div>
      <label className="mt-4 block font-medium">প্রধানের মোবাইল<input name="headPhone" {...phone} defaultValue={initial?.headPhone} className="field" /></label>
      {!initial && <p className="mt-4 rounded-md bg-brand-tint p-3 text-sm">ব্রাঞ্চটি এখনই চালু হবে এবং মাসিক বিলে আরও <strong>{taka(price)}</strong> যোগ হবে।</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-sm btn-line" onClick={onCancel}>বাতিল</button>
        <button type="submit" className="btn-sm btn-brand">{initial ? "সেভ করুন" : "ব্রাঞ্চ খুলুন"}</button>
      </div>
    </form>
  );
}
