import { translator, type Lang, type Translate } from "./translate";

// The language of this browser. The panels are drawn only in the browser, so one language for
// the whole module is enough for them; the public pages, also drawn on the server, use
// getT (server.ts) and useT (provider.tsx) and must not use tr.

export const LANG_COOKIE = "lang";
export const asLang = (v: string | undefined): Lang => (v === "en" ? "en" : "bn");

let current: Translate | null = null;
/** Bangla text in the language of the panel. */
export const tr: Translate = (text) => (current ? current(text) : text);
/** Whether a record says what was typed, in Bangla or as it is shown. */
export const says = (text: string, typed: string) => text.includes(typed) || tr(text).toLowerCase().includes(typed.toLowerCase());
export const isEnglish = () => current !== null;

export const browserLang = () => asLang(/(?:^|; )lang=(\w+)/.exec(document.cookie)?.[1]);

/** Fetches the English only for those who read it. */
export async function loadPanelWords() {
  if (browserLang() === "bn" || current) return;
  const [{ site }, { panel }] = await Promise.all([import("./en-site"), import("./en-panel")]);
  current = translator({ ...panel, ...site });
}

export function chooseLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  window.location.reload();
}

export const ask = (question: string) => window.confirm(tr(question));
export const tell = (text: string) => window.alert(tr(text));
