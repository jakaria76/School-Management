"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, UserRound } from "lucide-react";
import { signOut, type SessionRole } from "@/lib/session";

type Props = { name: string; role: string; avatar: React.ReactNode; place: string; as: SessionRole; login: string; profile?: string; phoneOnly?: React.ReactNode };

/** The picture at the end of the header: who is signed in, and the way out. */
export function AccountMenu({ name, role, avatar, place, as, login, profile, phoneOnly }: Props) {
  const router = useRouter();
  const item = "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left font-medium hover:bg-brand-tint";
  return (
    <>
      <button type="button" popoverTarget="account" aria-label={`${name}: অ্যাকাউন্ট মেনু`} className="shrink-0 rounded-full transition-shadow hover:ring-2 hover:ring-brand">{avatar}</button>
      <div id="account" popover="auto" className="inset-auto top-18 right-2 m-0 w-64 rounded-md border border-line bg-white p-2 text-ink shadow-xl sm:right-6">
        <p className="border-b border-line px-3 pt-1 pb-3 leading-snug"><span className="block font-semibold">{name}</span><span className="text-sm text-muted">{role}</span></p>
        <div className="pt-2">
          {profile && <Link href={profile} onClick={(e) => e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()} className={item}><UserRound size={19} aria-hidden className="text-brand" /> প্রোফাইল</Link>}
          {phoneOnly && <div className="sm:hidden">{phoneOnly}</div>}
          <button type="button" onClick={() => { signOut(place, as); router.replace(login); }} className={`${item} text-red-700`}><LogOut size={19} aria-hidden /> লগআউট</button>
        </div>
      </div>
    </>
  );
}
