"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogIn, Menu, X } from "lucide-react";
import { Crest } from "./crest";
import { useT } from "@/lib/i18n/provider";
import { LangButton } from "@/components/lang-button";

const sections = [
  ["about", "পরিচিতি"],
  ["notices", "নোটিশ"],
  ["academics", "শিক্ষা কার্যক্রম"],
  ["teachers", "শিক্ষক"],
  ["gallery", "গ্যালারি"],
  ["admission", "ভর্তি"],
  ["contact", "যোগাযোগ"],
] as const;

type Props = { slug: string; name: string; tagline: string; admissionOpen: boolean; crescent: boolean };

export function SiteHeader({ slug, name, tagline, admissionOpen, crescent }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const links = sections.filter(([id]) => id !== "admission" || admissionOpen);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) setActive(target.id);
          else setActive((current) => (current === target.id ? "" : current));
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    for (const [id] of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-18 items-center justify-between gap-4">
        <Link href={`/${slug}`} className="group flex items-center gap-3">
          <Crest crescent={crescent} className="h-11 w-auto shrink-0 transition-transform duration-300 group-hover:-rotate-6" />
          <span>
            <span className="block font-display text-lg leading-tight font-bold text-brand sm:text-xl">{name}</span>
            <span className="block text-sm leading-snug text-muted">{tagline}</span>
          </span>
        </Link>
        <nav aria-label={t("প্রধান মেনু")} className="hidden items-center gap-5 lg:flex">
          {links.map(([id, label]) => (
            <Link key={id} href={`/${slug}#${id}`} aria-current={active === id ? "location" : undefined} className="nav-link py-2 font-medium whitespace-nowrap">
              {t(label)}
            </Link>
          ))}
          <LangButton className="border border-line text-brand hover:border-brand" />
          <Link href={`/${slug}/login`} className="btn btn-brand min-h-11 px-5">
            <LogIn size={18} aria-hidden /> {t("লগইন")}
          </Link>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={t(open ? "মেনু বন্ধ করুন" : "মেনু খুলুন")}
          className="grid size-12 shrink-0 place-items-center rounded-md border border-line text-brand lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent" />
      {open && (
        <nav id="mobile-menu" aria-label={t("মোবাইল মেনু")} className="menu-drop absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line bg-white shadow-lg lg:hidden">
          <div className="wrap py-3">
            {links.map(([id, label]) => (
              <Link key={id} href={`/${slug}#${id}`} onClick={() => setOpen(false)} className="block border-b border-line py-2.5 text-lg font-medium">
                {t(label)}
              </Link>
            ))}
            <LangButton className="mt-4 w-full border border-line text-brand" />
            <Link href={`/${slug}/login`} className="btn btn-brand mt-3 mb-2 w-full">
              <LogIn size={18} aria-hidden /> {t("লগইন")}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
