"use client";

import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import { ask } from "@/lib/i18n/lang";

type Props = { title: string; label: string; dirty: boolean; onSubmit: () => boolean; onClose: () => void; children: React.ReactNode };

/** A form in a panel from the right. onSubmit: true once saved. dirty: ask before typed work is lost. */
export function Drawer({ title, label, dirty, onSubmit, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const sure = () => !dirty || ask("যা লিখেছেন তা জমা হবে না। বের হবেন?");
  const leave = () => sure() && dialog.current?.close();
  return (
    <dialog ref={dialog} onClose={onClose} onCancel={(e) => { if (!sure()) e.preventDefault(); }} aria-label={title} className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl bg-white text-ink shadow-xl backdrop:bg-black/50">
      <form onSubmit={(e) => { e.preventDefault(); if (onSubmit()) dialog.current?.close(); }} className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex min-h-18 items-center justify-between gap-4 border-b border-line bg-white px-5 sm:px-6">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={leave} aria-label="বন্ধ করুন" className="grid size-11 place-items-center rounded-md hover:bg-red-50 hover:text-red-700"><X size={22} /></button>
        </div>
        <div className="grid flex-1 content-start gap-5 p-5 sm:grid-cols-2 sm:p-6 [&_.field]:scroll-my-28">{children}</div>
        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-line bg-white p-4 sm:px-6">
          <button type="button" onClick={leave} className="btn-sm btn-line">বাতিল</button>
          <button type="submit" className="btn-sm btn-brand"><Check size={18} aria-hidden /> {label}</button>
        </div>
      </form>
    </dialog>
  );
}

export const DrawerError = ({ children }: { children: string }) => children && <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 font-medium text-red-900 sm:col-span-2">{children}</p>;
