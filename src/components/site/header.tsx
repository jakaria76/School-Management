"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogIn, Menu, X } from "lucide-react";
import { Crest } from "@/components/crest";
import { company, siteLinks } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";
import { LangButton } from "@/components/lang-button";

export function Header() {
  const t = useT();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  // The section being read is marked in the menu.
  const [here, setHere] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) setHere((now) => (isIntersecting ? target.id : now === target.id ? "" : now));
    }, { rootMargin: "-45% 0px -54% 0px" });
    for (const [id] of siteLinks) { const el = document.getElementById(id); if (el) observer.observe(el); }
    return () => observer.disconnect();
  }, []);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="site-wrap flex h-18 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <Crest className="h-11 w-auto shrink-0" />
          <span><span className="block font-display text-xl leading-tight font-bold text-brand">{t(company.name)}</span><span className="block text-sm leading-snug text-muted">{t(company.tagline)}</span></span>
        </Link>
        <nav aria-label={t("প্রধান মেনু")} className="hidden items-center gap-6 xl:flex">
          {siteLinks.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={here === id ? "location" : undefined} className="nav-link py-2 font-medium">{t(label)}</a>)}
          <span className="ml-2 flex items-center gap-2">
            <LangButton className="text-brand hover:bg-brand-tint" />
            {/* Everyone logs in on their own institution's site, so this leads to the list of them. */}
            <a href="#institutions" className="btn min-h-11 border border-line px-4 text-brand hover:border-brand"><LogIn size={18} aria-hidden /> {t("লগইন")}</a>
            <a href="#contact" className="btn btn-brand min-h-11 px-5">{t("ডেমো চান")}</a>
          </span>
        </nav>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label={t(open ? "মেনু বন্ধ করুন" : "মেনু খুলুন")} className="grid size-12 shrink-0 place-items-center rounded-md border border-line text-brand xl:hidden">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav id="site-menu" aria-label={t("মোবাইল মেনু")} className="menu-drop absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line bg-white shadow-lg xl:hidden">
          <div className="site-wrap py-3">
            {siteLinks.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="block border-b border-line py-2.5 text-lg font-medium">{t(label)}</a>)}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <LangButton className="min-h-12 border border-line text-brand" />
              <a href="#institutions" onClick={() => setOpen(false)} className="btn border border-line px-4 text-brand"><LogIn size={18} aria-hidden /> {t("লগইন")}</a>
            </div>
            <a href="#contact" onClick={() => setOpen(false)} className="btn btn-brand mt-3 mb-2 w-full">{t("ডেমো চান")}</a>
          </div>
        </nav>
      )}
      <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-px h-[3px] origin-left bg-accent" />
    </header>
  );
}
