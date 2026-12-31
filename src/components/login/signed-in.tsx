"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/provider";
import { loadPanelWords } from "@/lib/i18n/lang";
import { readSession, type SessionRole } from "@/lib/session";

/** Opens a panel to whoever is signed in for it, and sends everyone else to the login page. */
export function SignedIn({ place, role, login, children }: { place: string; role: SessionRole; login: string; children: React.ReactNode }) {
  const t = useT();
  const router = useRouter();
  const path = usePathname();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const check = () => {
      const signedIn = !!readSession(place, role);
      if (signedIn) loadPanelWords().then(() => setOk(true)); // the page is drawn once its language is here
      else setOk(false);
      if (!signedIn) router.replace(`${login}?${new URLSearchParams({ role, next: window.location.pathname + window.location.search })}`);
    };
    check();
    // Signing out in one tab closes the others.
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, [place, role, login, path, router]);
  return ok ? children : <p role="status" className="py-24 text-center text-muted">{t("লোড হচ্ছে...")}</p>;
}
