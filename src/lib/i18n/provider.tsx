"use client";

import { createContext, useContext, useMemo } from "react";
import { translator, type Lang, type Translate, type Words } from "./translate";

const Context = createContext<{ lang: Lang; t: Translate }>({ lang: "bn", t: (text) => text });

/** words: the English of the public pages' own parts, or null in Bangla. */
export function LangProvider({ lang, words, children }: { lang: Lang; words: Words | null; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, t: words ? translator(words) : (text: string) => text }), [lang, words]);
  return <Context value={value}>{children}</Context>;
}
export const useT = () => useContext(Context).t;
export const useLang = () => useContext(Context).lang;
