"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeftRight, LogOut, UserRound } from "lucide-react";
import { leaveFor, useWho } from "@/components/login/signed-in";
import { logOut, switchTo } from "@/lib/auth/actions";
import { homeOf } from "@/lib/auth/roles";
import { tell } from "@/lib/i18n/lang";

type Props = { name: string; role: string; avatar: React.ReactNode; place: string; profile?: string; phoneOnly?: React.ReactNode };

/** The picture at the end of the header: who is signed in, and the way out. */
export function AccountMenu({ name, role, avatar, place, profile, phoneOnly }: Props) {
  const who = useWho();
  const [busy, setBusy] = useState(false);
  const others = who.choices.filter((c) => c.id !== who.id);
  const login = `/${place}/login`;
  const go = (work: () => Promise<void>) => {
    setBusy(true);
    work().catch(() => {
      setBusy(false);
      tell("সংযোগ পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।");
    });
  };
  const item = "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left font-medium hover:bg-brand-tint";
  return (
    <>
      <button type="button" popoverTarget="account" aria-label={`${name}: অ্যাকাউন্ট মেনু`} className="shrink-0 rounded-full transition-shadow hover:ring-2 hover:ring-brand">{avatar}</button>
      <div id="account" popover="auto" className="inset-auto top-18 right-2 m-0 w-64 rounded-md border border-line bg-white p-2 text-ink shadow-xl sm:right-6">
        <p className="border-b border-line px-3 pt-1 pb-3 leading-snug"><span className="block font-semibold">{name}</span><span className="text-sm text-muted">{role}</span></p>
        <div className="pt-2">
          {profile && <Link href={profile} onClick={(e) => e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()} className={item}><UserRound size={19} aria-hidden className="text-brand" /> প্রোফাইল</Link>}
          {phoneOnly && <div className="sm:hidden">{phoneOnly}</div>}
          {others.length > 0 && (
            <div className="my-2 border-y border-line py-2">
              <p className="px-3 text-sm text-muted">এই নম্বরের অন্য অ্যাকাউন্ট</p>
              {others.map((c) => (
                <button key={c.id} type="button" disabled={busy} onClick={() => go(async () => {
                  const role = await switchTo(place, who.role, c.id);
                  leaveFor(role ? homeOf(place, role) : login, place, role ?? who.role);
                })} className={`${item} py-1.5 leading-snug`}>
                  <ArrowLeftRight size={19} aria-hidden className="shrink-0 text-brand" /><span><span className="block">{c.name}</span><span className="text-sm font-normal text-muted">{c.detail}</span></span>
                </button>
              ))}
            </div>
          )}
          <button type="button" disabled={busy} onClick={() => go(async () => {
            await logOut(place, who.role);
            leaveFor(login, place, who.role);
          })} className={`${item} text-red-700`}><LogOut size={19} aria-hidden /> লগআউট</button>
        </div>
      </div>
    </>
  );
}
