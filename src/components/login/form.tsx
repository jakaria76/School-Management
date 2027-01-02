"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, CircleAlert, Eye, EyeOff, GraduationCap, KeyRound, LogIn, ShieldCheck, Smartphone, Users } from "lucide-react";
import { logIn, type LoginAnswer } from "@/lib/auth/actions";
import { DEMO_PASSWORD, homeOf, safeNext, type Choice, type Role } from "@/lib/auth/roles";
import { useT } from "@/lib/i18n/provider";
import { mobile } from "@/lib/phone";
import { leaveFor } from "./signed-in";

const ICONS: Record<Role, typeof Users> = { student: GraduationCap, teacher: Users, head: ShieldCheck, admin: ShieldCheck };
const ERRORS: Record<Extract<LoginAnswer, { error: string }>["error"], string> = {
  wrong: "মোবাইল নম্বর বা পাসওয়ার্ড মিলছে না। আবার দেখে লিখুন।",
  wait: "অনেকবার ভুল হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।",
  elsewhere: "এই নম্বরে এখানে কোনো অ্যাকাউন্ট নেই। নিজের প্রতিষ্ঠানের লগইন পাতা থেকে ঢুকুন।",
  down: "এখন সংযোগ পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।",
};

type Props = {
  place: string; // the institution's slug, or "admin"
  demos: { label: string; phone: string }[];
  help: React.ReactNode;
};

/** Mobile number and password, and then whose panel to open when the number has several. */
export function LoginForm({ place, demos, help }: Props) {
  const t = useT();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [choices, setChoices] = useState<Choice[] | null>(null);
  const phoneBox = useRef<HTMLInputElement>(null);
  const passwordBox = useRef<HTMLInputElement>(null);
  const question = useRef<HTMLHeadingElement>(null);
  // Until React is running, a sent form would put the password in the address.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => question.current?.focus(), [choices]);

  async function send(choice?: string) {
    setError("");
    setBusy(true);
    const answer = await logIn({ place, phone, password, remember, choice }).catch((): LoginAnswer => ({ error: "down" }));
    if ("role" in answer) return leaveFor(safeNext(new URLSearchParams(window.location.search).get("next"), homeOf(place, answer.role)), place, answer.role);
    setBusy(false);
    if ("choices" in answer) return setChoices(answer.choices);
    setChoices(null);
    setError(ERRORS[answer.error]);
    if (answer.error === "wrong") {
      setPassword("");
      passwordBox.current?.focus();
    }
  }

  if (choices) return (
    <div>
      <h2 ref={question} tabIndex={-1} className="text-xl font-bold outline-none">{t("কার প্যানেল খুলবেন?")}</h2>
      <p className="mt-1 mb-4 text-muted">{t("এই নম্বরে একাধিক অ্যাকাউন্ট আছে। পরে প্যানেলের ভেতর থেকেও বদলাতে পারবেন।")}</p>
      <ul className="space-y-3">
        {choices.map((c) => {
          const Icon = ICONS[c.role];
          return (
            <li key={c.id}>
              <button type="button" disabled={busy} onClick={() => send(c.id)} className="group flex min-h-18 w-full items-center gap-4 rounded-md border border-slate-400 px-4 py-3 text-left transition-colors hover:border-brand hover:bg-brand-tint disabled:opacity-60">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white"><Icon size={22} aria-hidden /></span>
                <span className="flex-1 leading-snug"><span className="block text-lg font-semibold">{c.name}</span><span className="text-sm text-muted">{c.detail}</span></span>
                <ChevronRight size={20} aria-hidden className="text-brand transition-transform motion-safe:group-hover:translate-x-1" />
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" disabled={busy} onClick={() => { setChoices(null); setPassword(""); }} className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-brand hover:underline"><ArrowLeft size={18} aria-hidden /> {t("অন্য নম্বর দিয়ে লগইন করুন")}</button>
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        if (!mobile(phone)) {
          setError("১১ সংখ্যার সঠিক মোবাইল নম্বর লিখুন।");
          return phoneBox.current?.focus();
        }
        if (!password) {
          setError("পাসওয়ার্ড লিখুন।");
          return passwordBox.current?.focus();
        }
        send();
      }}
    >
      <div role="alert">{error && <p className="mb-5 flex items-start gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 font-medium text-red-900"><CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0" />{t(error)}</p>}</div>
      <label className="block font-medium">{t("মোবাইল নম্বর")}
        <span className="relative mt-1.5 block">
          <Smartphone size={19} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input ref={phoneBox} name="phone" type="tel" inputMode="tel" autoComplete="username" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="field mt-0 pl-11" />
        </span>
      </label>
      <div className="relative mt-5">
        <label htmlFor="password" className="block font-medium">{t("পাসওয়ার্ড")}</label>
        <KeyRound size={19} aria-hidden className="absolute bottom-3.5 left-3.5 text-muted" />
        <input ref={passwordBox} id="password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field px-11" />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label={t("পাসওয়ার্ড দেখান")} className="absolute right-0.5 bottom-0.5 grid size-11 place-items-center rounded-md text-muted hover:text-brand">{visible ? <EyeOff size={19} aria-hidden /> : <Eye size={19} aria-hidden />}</button>
      </div>
      <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2.5"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-5 accent-brand" /> {t("এই ফোন বা কম্পিউটারে লগইন রাখুন")}</label>
      <button type="submit" disabled={!ready || busy} className="btn btn-brand mt-4 w-full disabled:opacity-60"><LogIn size={19} aria-hidden /> {t(busy ? "ঢুকছেন..." : "লগইন করুন")}</button>
      <details className="mt-4 border-b border-line pb-4">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium text-brand hover:underline">{t("পাসওয়ার্ড ভুলে গেছেন?")}</summary>
        <div className="space-y-2 text-muted">{help}</div>
      </details>
      {demos.length > 0 && (
        <div className="mt-5 rounded-md bg-brand-tint px-4 py-3">
          <p className="text-sm font-semibold">{t("ডেমো দেখতে একজনকে বেছে নিন")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {demos.map((d) => <button key={d.phone} type="button" aria-pressed={phone === d.phone} onClick={() => { setPhone(d.phone); setPassword(DEMO_PASSWORD); setError(""); }} className={`btn-sm ${phone === d.phone ? "btn-brand" : "btn-line bg-white"}`}>{d.label}</button>)}
          </div>
          <p className="mt-2 text-sm text-muted">{t("সবার পাসওয়ার্ড")} <strong className="text-ink">{DEMO_PASSWORD}</strong></p>
        </div>
      )}
    </form>
  );
}
