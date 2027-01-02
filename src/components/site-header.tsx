"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogIn, Menu } from "lucide-react";
import { Crest } from "./crest";
import { useT } from "@/lib/i18n/provider";
import { LangButton } from "@/components/lang-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const sections = [
  ["about", "পরিচিতি"],
  ["notices", "নোটিশ"],
  ["academics", "শিক্ষা কার্যক্রম"],
  ["teachers", "শিক্ষক"],
  ["gallery", "গ্যালারি"],
  ["admission", "ভর্তি"],
  ["contact", "যোগাযোগ"],
] as const;

type Props = { slug: string; name: string; tagline: string; crescent: boolean; logo?: string; empty: string[] }; // empty: parts of the page that are not there

export function SiteHeader({ slug, name, tagline, crescent, logo, empty }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const wanted = useRef(""); // the section chosen in the phone menu
  const links = sections.filter(([id]) => !empty.includes(id));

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

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-18 items-center justify-between gap-4">
        <Link href={`/${slug}`} className="group flex items-center gap-3">
          <Crest crescent={crescent} logo={logo} className="h-11 w-auto max-w-24 shrink-0 transition-transform duration-300 group-hover:-rotate-6" />
          <span>
            <span className="block font-display text-lg leading-tight font-bold text-brand sm:text-xl">{name}</span>
            <span className="line-clamp-1 text-sm leading-snug text-muted">{tagline}</span>
          </span>
        </Link>
        <nav aria-label={t("প্রধান মেনু")} className="hidden items-center gap-5 lg:flex">
          {links.map(([id, label]) => (
            <Link key={id} href={`/${slug}#${id}`} aria-current={active === id ? "location" : undefined} className="nav-link py-2 font-medium whitespace-nowrap">
              {t(label)}
            </Link>
          ))}
          <LangButton className="border border-line text-brand hover:border-brand" />
          <Button asChild size="touch"><Link href={`/${slug}/login`}><LogIn aria-hidden /> {t("লগইন")}</Link></Button>
        </nav>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" aria-label={t("মেনু খুলুন")} className="size-12 shrink-0 lg:hidden"><Menu className="size-6" /></Button>
          </SheetTrigger>
          <SheetContent closeLabel={t("মেনু বন্ধ করুন")} aria-describedby={undefined} onCloseAutoFocus={(e) => {
            // The page cannot scroll while the menu is open, so it goes to the section once it has closed.
            const section = document.getElementById(wanted.current);
            wanted.current = "";
            if (!section) return;
            e.preventDefault();
            section.scrollIntoView();
          }} className="w-[85%] gap-0 overflow-y-auto">
            <SheetHeader className="border-b pr-16"><SheetTitle className="font-display text-xl text-brand">{name}</SheetTitle></SheetHeader>
            <nav aria-label={t("মোবাইল মেনু")} className="p-4">
              {links.map(([id, label]) => (
                <Link key={id} href={`/${slug}#${id}`} onClick={() => { wanted.current = id; setOpen(false); }} className="block border-b border-line py-3 text-lg font-medium">{t(label)}</Link>
              ))}
              <LangButton className="mt-5 w-full border border-line text-brand" />
              <Button asChild size="xl" className="mt-3 w-full"><Link href={`/${slug}/login`}><LogIn aria-hidden /> {t("লগইন")}</Link></Button>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
      <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent" />
    </header>
  );
}
