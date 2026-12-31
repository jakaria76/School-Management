"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useT } from "@/lib/i18n/provider";

// Until the database exists, the form opens a ready-written email to the school.
export function AdmissionForm({ classes, campuses, email, phone, schoolName }: { classes: string[]; campuses: string[]; email: string; phone: string; schoolName: string }) {
  const t = useT();
  const [opened, setOpened] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = [
      t(`শিক্ষার্থীর নাম: ${data.get("student")}`),
      ...(data.has("campus") ? [t(`ব্রাঞ্চ: ${data.get("campus")}`)] : []),
      t(`শ্রেণি: ${data.get("class")}`),
      t(`অভিভাবকের নাম: ${data.get("guardian")}`),
      t(`মোবাইল: ${data.get("mobile")}`),
      t(`বার্তা: ${data.get("message") || t("নেই")}`),
    ].join("\r\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(t(`ভর্তির আবেদন - ${schoolName}`))}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={submit} className="rounded-md bg-white p-6 text-ink sm:p-8">
      <h3 className="text-2xl font-bold text-brand">{t("ভর্তির আবেদন")}</h3>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="font-medium">
          {t("শিক্ষার্থীর নাম")}
          <input name="student" required className="field" />
        </label>
        <label className="font-medium">
          {t("যে শ্রেণিতে ভর্তি হবে")}
          <select name="class" required defaultValue="" className="field">
            <option value="" disabled>{t("শ্রেণি বাছাই করুন")}</option>
            {classes.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        {campuses.length > 1 && (
          <label className="font-medium sm:col-span-2">
            {t("যে ব্রাঞ্চে ভর্তি হবে")}
            <select name="campus" required defaultValue="" className="field">
              <option value="" disabled>{t("ব্রাঞ্চ বাছাই করুন")}</option>
              {campuses.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        )}
        <label className="font-medium">
          {t("অভিভাবকের নাম")}
          <input name="guardian" required autoComplete="name" className="field" />
        </label>
        <label className="font-medium">
          {t("মোবাইল নম্বর")}
          <input name="mobile" type="tel" required autoComplete="tel" pattern="[0-9০-৯+ \-]{11,17}" title={t("১১ সংখ্যার মোবাইল নম্বর লিখুন")} placeholder="01XXXXXXXXX" className="field" />
        </label>
        <label className="font-medium sm:col-span-2">
          {t("কিছু জানাতে চাইলে (ঐচ্ছিক)")}
          <textarea name="message" rows={3} className="field py-2.5" />
        </label>
      </div>
      <button type="submit" className="btn btn-brand mt-6 w-full">
        <Send size={18} aria-hidden /> {t("ইমেইলে আবেদন পাঠান")}
      </button>
      <p role="status" className="mt-3 text-sm text-muted">
        {t(opened
          ? `আপনার ইমেইল অ্যাপে আবেদনটি লেখা আছে, সেখান থেকে পাঠিয়ে দিন। অ্যাপ না খুললে ফোন করুন: ${phone}`
          : "বোতামে চাপ দিলে আপনার ইমেইল অ্যাপ খুলবে।")}
      </p>
    </form>
  );
}
