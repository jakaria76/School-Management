"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Choice, Role, Who } from "@/lib/auth/roles";
import { loadPanelWords } from "@/lib/i18n/lang";
import { useT } from "@/lib/i18n/provider";

type Account = Who & { choices: Choice[] };
const Context = createContext<Account | null>(null);
/** Who the server says is signed in to this panel. */
export function useWho() {
  const who = useContext(Context);
  if (!who) throw new Error("useWho needs SignedIn");
  return who;
}

const changeKey = (place: string, role: Role) => `login-changed-${place}-${role}`;
/** Opens a page afresh after a login or logout, in the other tabs of that panel as well. */
export function leaveFor(page: string, place: string, role: Role) {
  try {
    localStorage.setItem(changeKey(place, role), String(Date.now()));
  } catch {
    // The other tabs find out when they are next loaded.
  }
  window.location.assign(page);
}

/** The panel, once its language is here; without a login, the way to the login page. */
export function SignedIn({ place, role, who, children }: { place: string; role: Role; who: Account | null; children?: React.ReactNode }) {
  const t = useT();
  const [ok, setOk] = useState(false);
  const known = !!who;
  useEffect(() => {
    if (known) loadPanelWords().then(() => setOk(true));
    else window.location.replace(`/${place}/login?${new URLSearchParams({ next: window.location.pathname + window.location.search })}`);
  }, [known, place]);
  useEffect(() => {
    const changed = (e: StorageEvent) => e.key === changeKey(place, role) && window.location.reload();
    // The Back button must not bring back the panel of someone who has logged out.
    const back = (e: PageTransitionEvent) => e.persisted && window.location.reload();
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", back);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", back);
    };
  }, [place, role]);
  return ok && who ? <Context value={who}>{children}</Context> : <p role="status" className="py-24 text-center text-muted">{t("লোড হচ্ছে...")}</p>;
}
