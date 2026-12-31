"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, Eye, EyeOff, KeyRound, LogIn, UserRound } from "lucide-react";
import { DEMO_PASSWORD } from "@/lib/session";
import { useT } from "@/lib/i18n/provider";

type Props = {
  idLabel: string;
  idHint?: string;
  demoId: string;
  /** Signs in and gives the page to open, or null when the two do not match. */
  onSubmit: (id: string, password: string, remember: boolean) => string | null;
  help: React.ReactNode;
};

/** The two boxes, shared by every login. */
export function LoginForm({ idLabel, idHint, demoId, onSubmit, help }: Props) {
  const t = useT();
  const router = useRouter();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Until React is running, a sent form would put the password in the address.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const missing = !id.trim() ? "id" : !password ? "password" : "";
        if (missing) {
          setError(missing === "id" ? t(`${idLabel} লিখুন।`) : t("পাসওয়ার্ড লিখুন।"));
          return form.querySelector<HTMLInputElement>(`[name=${missing}]`)?.focus();
        }
        const remember = new FormData(form).get("remember") === "on";
        const next = onSubmit(id, password, remember);
        if (!next) {
          setPassword("");
          setError(t("আইডি বা পাসওয়ার্ড মিলছে না। আবার দেখে লিখুন।"));
          return form.querySelector<HTMLInputElement>("[name=password]")?.focus();
        }
        setError("");
        setBusy(true);
        router.push(next);
      }}
    >
      <div role="alert">{error && <p className="mb-5 flex items-start gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 font-medium text-red-900"><CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0" />{error}</p>}</div>
      <label className="block font-medium">{idLabel}
        <span className="relative mt-1.5 block">
          <UserRound size={19} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input name="id" autoComplete="username" autoCapitalize="none" spellCheck={false} value={id} onChange={(e) => setId(e.target.value)} aria-describedby={idHint ? "id-hint" : undefined} className="field mt-0 pl-11" />
        </span>
      </label>
      {idHint && <p id="id-hint" className="mt-1 text-sm text-muted">{idHint}</p>}
      <div className="relative mt-5">
        <label htmlFor="password" className="block font-medium">{t("পাসওয়ার্ড")}</label>
        <KeyRound size={19} aria-hidden className="absolute bottom-3.5 left-3.5 text-muted" />
        <input id="password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field px-11" />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label={t("পাসওয়ার্ড দেখান")} className="absolute right-0.5 bottom-0.5 grid size-11 place-items-center rounded-md text-muted hover:text-brand">{visible ? <EyeOff size={19} aria-hidden /> : <Eye size={19} aria-hidden />}</button>
      </div>
      <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2.5"><input type="checkbox" name="remember" defaultChecked className="size-5 accent-brand" /> {t("এই ফোন বা কম্পিউটারে লগইন রাখুন")}</label>
      <button type="submit" disabled={!ready || busy} className="btn btn-brand mt-4 w-full disabled:opacity-60"><LogIn size={19} aria-hidden /> {t(`${busy ? "ঢুকছেন..." : "লগইন করুন"}`)}</button>
      <details className="mt-4 border-b border-line pb-4">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium text-brand hover:underline">{t("পাসওয়ার্ড ভুলে গেছেন?")}</summary>
        <div className="text-muted">{help}</div>
      </details>
      {demoId && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-brand-tint px-4 py-3">
          <p className="text-sm leading-relaxed"><span className="block font-semibold">{t("ডেমো দেখার জন্য")}</span>{t("আইডি")} <strong>{demoId}</strong>{t(", পাসওয়ার্ড")} <strong>{DEMO_PASSWORD}</strong></p>
          <button type="button" onClick={() => { setId(demoId); setPassword(DEMO_PASSWORD); setError(""); }} className="btn-sm btn-line">{t("বসিয়ে দিন")}</button>
        </div>
      )}
    </form>
  );
}
