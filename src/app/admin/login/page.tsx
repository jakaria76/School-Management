"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Crest } from "@/components/crest";
import { LoginForm } from "@/components/login/form";
import { DEMO_ADMIN, DEMO_PASSWORD, safeNext, signIn } from "@/lib/session";
import { company } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";
import { LangButton } from "@/components/lang-button";

export default function AdminLogin() {
  const t = useT();
  return (
    <main className="flex min-h-dvh flex-col bg-brand-tint px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 self-start font-medium text-brand hover:underline"><ArrowLeft size={18} aria-hidden /> {t("মূল ওয়েবসাইট")}</Link>
        <LangButton className="border border-line bg-white text-brand hover:border-brand" />
      </div>
      <div className="m-auto w-full max-w-md rounded-md border border-line bg-white p-6 sm:p-8">
        <Crest className="h-14" />
        <h1 className="mt-4 text-2xl font-bold text-brand">{t("সুপার অ্যাডমিন লগইন")}</h1>
        <p className="mt-1 mb-6 text-muted">{t(`${t(company.name)} এর নিজের লোকদের জন্য। প্রতিষ্ঠানের লোকেরা নিজের প্রতিষ্ঠানের পাতা থেকে লগইন করবেন।`)}</p>
        <LoginForm
          idLabel={t("অ্যাডমিন আইডি")}
          demoId={DEMO_ADMIN}
          onSubmit={(id, password, remember) => {
            if (id.trim().toLowerCase() !== DEMO_ADMIN || password !== DEMO_PASSWORD || !signIn("admin", "admin", DEMO_ADMIN, remember)) return null;
            return safeNext(new URLSearchParams(window.location.search).get("next"), "/admin");
          }}
          help={<p>{t("কোম্পানির অন্য একজন অ্যাডমিন আপনার পাসওয়ার্ড বদলে দিতে পারবেন।")}</p>}
        />
      </div>
    </main>
  );
}
