"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Phone } from "lucide-react";
import { useT } from "@/lib/i18n/provider";

export function QuickActions({ phoneHref }: { phoneHref: string }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(window.scrollY > 700);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className={`fixed right-4 bottom-4 z-30 flex flex-col gap-2 transition-[opacity,translate,visibility] duration-300 ${shown ? "" : "invisible translate-y-4 opacity-0"}`}>
      <a href={`tel:${phoneHref}`} aria-label={t("ফোন করুন")} className="grid size-12 place-items-center rounded-full bg-accent text-ink shadow-lg md:hidden">
        <Phone size={21} />
      </a>
      <button type="button" onClick={() => window.scrollTo({ top: 0 })} aria-label={t("পাতার উপরে যান")} className="grid size-12 place-items-center rounded-full border border-white/40 bg-brand text-white shadow-lg hover:bg-brand-deep">
        <ArrowUp size={21} />
      </button>
    </div>
  );
}
