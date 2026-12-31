"use client";

import { Languages } from "lucide-react";
import { chooseLang } from "@/lib/i18n/lang";
import { useLang } from "@/lib/i18n/provider";

// The mark at the end keeps the panels from turning the word itself into English.
const BANGLA = "বাংলা\u200c";

/** Switches between Bangla and English, each named in its own language. */
export function LangButton({ className = "", icon = true }: { className?: string; icon?: boolean }) {
  const other = useLang() === "bn" ? "en" : "bn";
  return (
    <button type="button" lang={other} onClick={() => chooseLang(other)} title={other === "en" ? "Read in English" : "বাংলায় পড়ুন\u200c"} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 font-semibold transition-colors ${className}`}>
      {icon && <Languages size={18} aria-hidden />}{other === "en" ? "English" : BANGLA}
    </button>
  );
}
