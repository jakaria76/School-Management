"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Building2, Globe, LayoutDashboard, LifeBuoy, Menu, Package, RotateCcw, UserRound, Wallet, X } from "lucide-react";
import { SignedIn } from "@/components/login/signed-in";
import { AccountMenu } from "@/components/panel/account-menu";
import { AlertBell, roundButton } from "@/components/panel/alerts";
import { num } from "@/lib/admin/data";
import { useAdmin } from "@/lib/admin/store";
import { Dialog } from "./ui";
import { LangButton } from "@/components/lang-button";

const links = [
  ["/admin", "ড্যাশবোর্ড", LayoutDashboard],
  ["/admin/institutions", "প্রতিষ্ঠান", Building2],
  ["/admin/payments", "পেমেন্ট", Wallet],
  ["/admin/plans", "প্যাকেজ\u200c", Package],
  ["/admin/notices", "নোটিশ", Bell],
  ["/admin/support", "সাপোর্ট", LifeBuoy],
] as const;

/** Everything under /admin except its login page. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  if (usePathname() === "/admin/login") return children;
  return <SignedIn place="admin" role="admin" login="/admin/login"><Frame>{children}</Frame></SignedIn>;
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { ready, tickets, reset, alertBox } = useAdmin();
  const [open, setOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const waiting = tickets.filter((t) => !t.resolved).length;

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <div className="min-h-dvh bg-brand-tint lg:pl-64">
      <header className="sticky top-0 z-30 flex h-18 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="admin-menu" aria-label="মেনু খুলুন" className="grid size-11 shrink-0 place-items-center rounded-md border border-line text-brand lg:hidden">
          <Menu size={22} />
        </button>
        <span className="mr-auto font-display text-lg leading-tight font-bold text-brand"><span className="lg:hidden">সুপার অ্যাডমিন</span></span>
        <LangButton className="bg-brand-tint text-brand hover:bg-brand hover:text-white" />
        {ready && <AlertBell {...alertBox} />}
        <AccountMenu name="সুপার অ্যাডমিন" role="সফটওয়্যারের মালিক" avatar={<span className={roundButton}><UserRound size={20} aria-hidden /></span>} place="admin" as="admin" login="/admin/login" />
      </header>

      {open && <button type="button" tabIndex={-1} aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}
      <aside id="admin-menu" className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto border-r border-line bg-white transition-[translate,visibility] duration-200 lg:visible lg:translate-x-0 ${open ? "" : "invisible -translate-x-full"}`}>
        <div className="flex h-18 shrink-0 items-center justify-between border-b border-line pr-2 pl-5">
          <Link href="/admin" className="font-display text-xl font-bold text-brand">সুপার অ্যাডমিন</Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="মেনু বন্ধ করুন" className="grid size-11 place-items-center rounded-md lg:hidden"><X size={22} /></button>
        </div>
        <nav aria-label="অ্যাডমিন মেনু" className="flex-1 space-y-1 p-3">
          {links.map(([href, label, Icon]) => {
            const active = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 font-medium transition-colors ${active ? "bg-brand text-white" : "hover:bg-brand-tint"}`}>
                <Icon size={20} aria-hidden /> {label}
                {href === "/admin/support" && ready && waiting > 0 && (
                  <span className="ml-auto rounded-md bg-accent px-2 text-sm font-semibold text-ink">{num(waiting)}<span className="sr-only">টি খোলা</span></span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-line p-4 text-sm text-muted">
          <Link href="/" className="mb-2 inline-flex min-h-9 items-center gap-1.5 font-medium text-brand hover:underline"><Globe size={15} aria-hidden /> মূল ওয়েবসাইট দেখুন</Link>
          <p>ডেমো তথ্য। পরিবর্তন শুধু এই ব্রাউজারে থাকে।</p>
          <button type="button" onClick={() => setResetting(true)} className="mt-1 inline-flex min-h-9 items-center gap-1.5 font-medium text-brand hover:underline">
            <RotateCcw size={15} aria-hidden /> শুরুর অবস্থায় ফেরান
          </button>
        </div>
      </aside>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {ready ? children : <p role="status" className="py-24 text-center text-muted">লোড হচ্ছে...</p>}
      </main>

      <Dialog open={resetting} onClose={() => setResetting(false)} title="ডেমো তথ্য ফেরাবেন?">
        <p className="mt-2 text-muted">এই ব্রাউজারে আপনার যোগ করা বা বদলানো সব তথ্য মুছে শুরুর ডেমো ফিরে আসবে।</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-sm btn-line" onClick={() => setResetting(false)}>থাক</button>
          <button type="button" className="btn-sm btn-danger" onClick={() => { reset(); setResetting(false); }}>মুছে ফেরান</button>
        </div>
      </Dialog>
    </div>
  );
}
