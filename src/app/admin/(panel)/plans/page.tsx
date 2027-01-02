"use client";

import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Dialog, PageHead } from "@/components/admin/ui";
import { FEATURES, featuresOf, num, taka, type Plan } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";

export default function Plans() {
  const { plans, institutions, savePlan } = useAdmin();
  const [editing, setEditing] = useState<Plan | null>(null);
  const features = featuresOf();

  return (
    <>
      <PageHead title="প্যাকেজ" text="দাম ও সীমা বদলালে আগের পেমেন্টের হিসাব বদলাবে না।" />
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <section key={p.id} className="flex flex-col rounded-md border border-line bg-white p-6">
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="mt-1"><span className="font-display text-3xl font-bold text-brand">{taka(p.price)}</span> <span className="text-muted">/ মাস, প্রতি ব্রাঞ্চ</span></p>
            <p className="mt-1 text-muted">{p.studentLimit === null ? "শিক্ষার্থীর সীমা নেই" : `প্রতি ব্রাঞ্চে সর্বোচ্চ ${num(p.studentLimit)} শিক্ষার্থী`}</p>
            <ul className="mt-5 flex-1 space-y-2 border-t border-line pt-5">
              {features.map((f) => {
                const has = p.features.includes(f);
                return (
                  <li key={f} className={`flex items-center gap-2 ${has ? "" : "text-muted"}`}>
                    {has ? <Check size={18} className="text-brand" aria-hidden /> : <X size={18} aria-hidden />}
                    {FEATURES[f]}{!has && <span className="sr-only"> নেই</span>}
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-sm text-muted">{num(institutions.filter((i) => i.planId === p.id).length)}টি প্রতিষ্ঠান ব্যবহার করছে</p>
            <button type="button" onClick={() => setEditing(p)} className="btn-sm btn-line mt-3"><Pencil size={16} aria-hidden /> বদলান</button>
          </section>
        ))}
      </div>
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={`${editing?.name ?? ""} প্যাকেজ`}>
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const limit = String(form.get("limit")).trim();
              savePlan({ ...editing, price: Number(form.get("price")), studentLimit: limit ? Number(limit) : null, features: features.filter((f) => form.has(f)) });
              setEditing(null);
            }}
          >
            <label className="mt-4 block font-medium">মাসিক দাম (টাকা)<input name="price" type="number" min={1} step={1} required defaultValue={editing.price} className="field" /></label>
            <label className="mt-4 block font-medium">সর্বোচ্চ শিক্ষার্থী<input name="limit" type="number" min={1} step={1} defaultValue={editing.studentLimit ?? ""} placeholder="খালি রাখলে সীমা নেই" className="field" /></label>
            <fieldset className="mt-4">
              <legend className="font-medium">ফিচার</legend>
              <div className="mt-1 grid grid-cols-2 gap-x-4">
                {features.map((f) => (
                  <label key={f} className="flex min-h-10 items-center gap-2"><input type="checkbox" name={f} defaultChecked={editing.features.includes(f)} className="size-5 accent-brand" /> {FEATURES[f]}</label>
                ))}
              </div>
            </fieldset>
            <p className="mt-3 text-sm text-muted">ফিচারের বদল শুধু এরপর যারা এই প্যাকেজ নেবে তাদের জন্য।</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-sm btn-line" onClick={() => setEditing(null)}>বাতিল</button>
              <button type="submit" className="btn-sm btn-brand">সেভ করুন</button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
