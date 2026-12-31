"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { company } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";

// Until the database exists, the form opens a ready-written email to the company.
export function DemoForm({ types }: { types: string[] }) {
  const t = useT();
  const [opened, setOpened] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = [["প্রতিষ্ঠান", "institution"], ["ধরন", "type"], ["নাম", "name"], ["মোবাইল", "mobile"], ["বার্তা", "message"]].map(([label, key]) => `${t(label)}: ${data.get(key) || t("নেই")}`).join("\r\n");
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(t(`ডেমো চাই - ${data.get("institution")}`))}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }
  return (
    <form onSubmit={submit} className="rounded-md bg-white p-6 text-ink sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-medium">{t("প্রতিষ্ঠানের নাম")}<input name="institution" required autoComplete="organization" className="field" /></label>
        <label className="font-medium">{t("ধরন")}<select name="type" required defaultValue="" className="field"><option value="" disabled>{t("বাছাই করুন")}</option>{types.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="font-medium">{t("আপনার নাম")}<input name="name" required autoComplete="name" className="field" /></label>
        <label className="font-medium">{t("মোবাইল নম্বর")}<input name="mobile" type="tel" required autoComplete="tel" pattern="[0-9০-৯+ \-]{11,17}" title={t("১১ সংখ্যার মোবাইল নম্বর লিখুন")} placeholder="01XXXXXXXXX" className="field" /></label>
        <label className="font-medium sm:col-span-2">{t("কিছু জানাতে চাইলে (ঐচ্ছিক)")}<textarea name="message" rows={3} className="field py-2.5" /></label>
      </div>
      <button type="submit" className="btn btn-brand mt-6 w-full"><Send size={18} aria-hidden /> {t("ইমেইলে পাঠান")}</button>
      <p role="status" className="mt-3 text-sm text-muted">{t(opened ? `ইমেইল অ্যাপে বার্তাটি লেখা আছে, সেখান থেকে পাঠিয়ে দিন। অ্যাপ না খুললে ফোন করুন: ${company.phone}` : "বোতামে চাপ দিলে আপনার ইমেইল অ্যাপ খুলবে।")}</p>
    </form>
  );
}
