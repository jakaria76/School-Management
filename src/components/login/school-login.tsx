"use client";

import { useEffect, useState } from "react";
import { GraduationCap, ShieldCheck, Users } from "lucide-react";
import { LoginForm } from "@/components/login/form";
import { demoAccount, findAccount, openAs, type AccountRole } from "@/lib/panel/accounts";
import type { School } from "@/lib/schools";
import { DEMO_PASSWORD, safeNext, signIn } from "@/lib/session";
import { company } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";

const PATHS: Record<AccountRole, string> = { head: "panel", teacher: "teacher", student: "student" };
const isRole = (v: string | null): v is AccountRole => !!v && v in PATHS;

export function SchoolLogin({ school }: { school: School }) {
  const t = useT();
  const [role, setRole] = useState<AccountRole>("student");
  const [next, setNext] = useState<string | null>(null);
  const [demo, setDemo] = useState("");
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search);
    const wanted = asked.get("role");
    if (isRole(wanted)) setRole(wanted);
    setNext(asked.get("next"));
  }, []);
  useEffect(() => setDemo(demoAccount(school, role)), [school, role]);

  const { terms, contact } = school;
  const roles = [["student", "শিক্ষার্থী\u200c", GraduationCap], ["teacher", "শিক্ষক\u200c", Users], ["head", terms.head, ShieldCheck]] as const;
  return (
    <>
      <div role="group" aria-label={t("কে লগইন করছেন")} className="mb-6 grid grid-cols-3 gap-2">
        {roles.map(([value, label, Icon]) => (
          <button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)} className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-md border px-1 text-center text-sm leading-tight font-semibold transition-colors sm:text-base ${role === value ? "border-brand bg-brand text-white" : "border-slate-400 hover:border-brand hover:text-brand"}`}>
            <Icon size={22} aria-hidden /> {t(label)}
          </button>
        ))}
      </div>
      <LoginForm
        key={role}
        demoId={demo}
        idLabel={t(role === "student" ? "শিক্ষার্থীর আইডি" : "আইডি বা মোবাইল নম্বর")}
        idHint={role === "student" ? t("ভর্তির রসিদ ও আইডি কার্ডে লেখা আছে। অভিভাবকও এই আইডি দিয়ে ঢুকবেন।") : undefined}
        onSubmit={(id, password, remember) => {
          const account = password === DEMO_PASSWORD ? findAccount(school, role, id) : null;
          if (!account || !signIn(school.slug, role, account.id, remember)) return null;
          openAs(school, role, account);
          return safeNext(next, `/${school.slug}/${PATHS[role]}`);
        }}
        help={role === "head"
          ? <p>{t("সফটওয়্যারের সাপোর্টে ফোন করুন:")} <a href={`tel:${company.phoneHref}`} className="font-semibold text-brand hover:underline">{t(company.phone)}</a>{t("। পরিচয় মিলিয়ে নতুন পাসওয়ার্ড দেওয়া হবে।")}</p>
          : <p>{t(`${terms.of} অফিসে যোগাযোগ করুন:`)} <a href={`tel:${contact.phoneHref}`} className="font-semibold text-brand hover:underline">{t(contact.phone)}</a>{t("। অফিস থেকে নতুন পাসওয়ার্ড দেওয়া হবে।")}</p>}
      />
    </>
  );
}
