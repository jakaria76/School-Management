import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Crest } from "@/components/crest";
import { LangButton } from "@/components/lang-button";
import { LoginForm } from "@/components/login/form";
import { DEMO_ADMIN } from "@/lib/auth/roles";
import { getT } from "@/lib/i18n/server";
import { company } from "@/lib/site";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT())("সুপার অ্যাডমিন লগইন"), robots: { index: false } });

export default async function AdminLogin() {
  if (!company.demo) notFound(); // like the panel itself, until its records are in the database
  const t = await getT();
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
          place="admin"
          demos={[{ label: t("সুপার অ্যাডমিন"), phone: DEMO_ADMIN }]}
          help={<p>{t("কোম্পানির অন্য একজন অ্যাডমিন আপনার পাসওয়ার্ড বদলে দিতে পারবেন।")}</p>}
        />
      </div>
    </main>
  );
}
