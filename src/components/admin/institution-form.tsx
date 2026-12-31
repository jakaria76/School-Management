"use client";

import { useState, type FormEvent } from "react";
import { slugProblem, taka, TYPES, type Institution } from "@/lib/admin/data";
import { useAdmin, type InstitutionInput } from "@/lib/admin/store";
import { Card } from "./ui";

export const phone = { type: "tel", pattern: "[0-9০-৯+ \\-]{11,17}", title: "১১ সংখ্যার মোবাইল নম্বর লিখুন", placeholder: "01XXXXXXXXX", required: true };

export function InstitutionForm({ initial, submitLabel, onSave }: { initial?: Institution; submitLabel: string; onSave: (input: InstitutionInput) => void }) {
  const { plans, institutions } = useAdmin();
  const [slugError, setSlugError] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()])) as unknown as InstitutionInput;
    // The address and plan are only chosen here when adding.
    if (initial) return onSave({ ...input, slug: initial.slug, planId: initial.planId });
    const problem = slugProblem(input.slug, institutions);
    setSlugError(problem);
    if (problem) return (form.elements.namedItem("slug") as HTMLInputElement).focus();
    onSave(input);
  }

  return (
    <form onSubmit={submit} className="max-w-4xl space-y-5">
      <Card title="প্রতিষ্ঠানের তথ্য">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="font-medium">প্রতিষ্ঠানের নাম<input name="name" required defaultValue={initial?.name} className="field" /></label>
          <label className="font-medium">
            ধরন
            <select name="type" required defaultValue={initial?.type ?? ""} className="field">
              <option value="" disabled>ধরন বাছাই করুন</option>
              {Object.entries(TYPES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="font-medium">ঠিকানা<input name="address" required defaultValue={initial?.address} className="field" /></label>
          <label className="font-medium">অফিসের ফোন<input name="phone" {...phone} defaultValue={initial?.phone} className="field" /></label>
          {!initial && (
            <div className="sm:col-span-2">
              <label htmlFor="slug" className="font-medium">ওয়েব ঠিকানা (ইংরেজিতে)</label>
              <input id="slug" name="slug" required autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="abc-school" aria-describedby="slug-hint" aria-invalid={!!slugError} onChange={() => setSlugError("")} className="field" />
              <p id="slug-hint" role={slugError ? "alert" : undefined} className={`mt-1 text-sm ${slugError ? "font-medium text-red-700" : "text-muted"}`}>
                {slugError || "ল্যান্ডিং পেজের লিংকে এটি থাকবে। পরে বদলানো যাবে না।"}
              </p>
            </div>
          )}
        </div>
      </Card>
      <Card title="প্রধানের তথ্য">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="font-medium">নাম<input name="headName" required defaultValue={initial?.headName} className="field" /></label>
          <label className="font-medium">মোবাইল<input name="headPhone" {...phone} defaultValue={initial?.headPhone} className="field" /></label>
        </div>
        <p className="mt-3 text-sm text-muted">ডাটাবেস যুক্ত হলে এই নম্বর দিয়ে লগইন তৈরি হবে। ইনি মূল ব্রাঞ্চ চালাবেন এবং চাইলে নতুন ব্রাঞ্চ খুলতে পারবেন।</p>
      </Card>
      {!initial && (
        <Card title="প্যাকেজ">
          <fieldset>
            <legend className="sr-only">প্যাকেজ বাছাই করুন</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {plans.map((p, i) => (
                <label key={p.id} className="flex cursor-pointer gap-3 rounded-md border border-slate-400 p-4 has-checked:border-brand has-checked:bg-brand-tint has-checked:ring-1 has-checked:ring-brand">
                  <input type="radio" name="planId" value={p.id} defaultChecked={i === 0} className="mt-1 size-5 shrink-0 accent-brand" />
                  <span><span className="block font-semibold">{p.name}</span><span className="text-muted">{taka(p.price)} / মাস</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-3 text-sm text-muted">নতুন প্রতিষ্ঠান ট্রায়াল হিসেবে শুরু হয়। প্রথম পেমেন্ট যোগ করলে চালু হবে। দাম প্রতি ব্রাঞ্চের জন্য; আরও ব্রাঞ্চ থাকলে প্রতিষ্ঠান যোগ করার পর বসানো যাবে।</p>
        </Card>
      )}
      <button type="submit" className="btn btn-brand">{submitLabel}</button>
    </form>
  );
}
