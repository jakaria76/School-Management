"use client";

import { useState, type FormEvent } from "react";
import { Phone, Send } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

const field = "h-12 border-input bg-white text-base md:text-base";

// Until the database exists, the form opens a ready-written email to the school.
export function AdmissionForm({ classes, campuses, email, phone, schoolName }: { classes: string[]; campuses: string[]; email: string; phone: string; schoolName: string }) {
  const t = useT();
  const [opened, setOpened] = useState(false);

  if (!email) return (
    <Card className="block p-6 sm:p-8">
      <h3 className="text-2xl font-bold text-brand">{t("ভর্তির আবেদন")}</h3>
      <p className="mt-3 text-lg">{t("ভর্তির ফরম ও তথ্যের জন্য অফিসে আসুন অথবা ফোন করুন।")}</p>
      <Button asChild size="xl" className="mt-6 w-full"><a href={`tel:${phone}`}><Phone aria-hidden /> {phone}</a></Button>
    </Card>
  );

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
    <Card asChild className="block p-6 sm:p-8"><form onSubmit={submit}>
      <h3 className="text-2xl font-bold text-brand">{t("ভর্তির আবেদন")}</h3>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Label className="flex-col items-stretch gap-1.5 text-base leading-normal font-medium">
          {t("শিক্ষার্থীর নাম")}
          <Input name="student" required className={field} />
        </Label>
        <Label className="flex-col items-stretch gap-1.5 text-base leading-normal font-medium">
          {t("যে শ্রেণিতে ভর্তি হবে")}
          <NativeSelect name="class" required defaultValue="" className={field}>
            <NativeSelectOption value="" disabled>{t("শ্রেণি বাছাই করুন")}</NativeSelectOption>
            {classes.map((c) => <NativeSelectOption key={c} value={c}>{c}</NativeSelectOption>)}
          </NativeSelect>
        </Label>
        {campuses.length > 1 && (
          <Label className="flex-col items-stretch gap-1.5 text-base leading-normal font-medium sm:col-span-2">
            {t("যে ব্রাঞ্চে ভর্তি হবে")}
            <NativeSelect name="campus" required defaultValue="" className={field}>
              <NativeSelectOption value="" disabled>{t("ব্রাঞ্চ বাছাই করুন")}</NativeSelectOption>
              {campuses.map((c) => <NativeSelectOption key={c} value={c}>{c}</NativeSelectOption>)}
            </NativeSelect>
          </Label>
        )}
        <Label className="flex-col items-stretch gap-1.5 text-base leading-normal font-medium">
          {t("অভিভাবকের নাম")}
          <Input name="guardian" required autoComplete="name" className={field} />
        </Label>
        <Label className="flex-col items-stretch gap-1.5 text-base leading-normal font-medium">
          {t("মোবাইল নম্বর")}
          <Input name="mobile" type="tel" required autoComplete="tel" pattern="[0-9০-৯+ \-]{11,17}" title={t("১১ সংখ্যার মোবাইল নম্বর লিখুন")} placeholder="01XXXXXXXXX" className={field} />
        </Label>
        <Label className="flex-col items-stretch gap-1.5 text-base leading-normal font-medium sm:col-span-2">
          {t("কিছু জানাতে চাইলে (ঐচ্ছিক)")}
          <Textarea name="message" rows={3} className="min-h-24 border-input bg-white text-base md:text-base" />
        </Label>
      </div>
      <Button type="submit" size="xl" className="mt-6 w-full">
        <Send aria-hidden /> {t("ইমেইলে আবেদন পাঠান")}
      </Button>
      <p role="status" className="mt-3 text-sm text-muted">
        {t(opened
          ? `আপনার ইমেইল অ্যাপে আবেদনটি লেখা আছে, সেখান থেকে পাঠিয়ে দিন। অ্যাপ না খুললে ফোন করুন: ${phone}`
          : "বোতামে চাপ দিলে আপনার ইমেইল অ্যাপ খুলবে।")}
      </p>
    </form></Card>
  );
}
