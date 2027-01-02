"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useT } from "@/lib/i18n/provider";

type Item = { image: string; caption: string };

export function Gallery({ items }: { items: Item[] }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Item | null>(null);

  return (
    <>
      <div className="mt-10 grid grid-cols-2 gap-3 md:auto-rows-[15rem] md:grid-cols-4">
        {items.map((item, i) => (
          <button
            key={item.image}
            type="button"
            data-reveal
            style={{ "--i": i } as CSSProperties}
            onClick={() => {
              setActive(item);
              dialog.current?.showModal();
            }}
            className={`group relative aspect-[4/3] overflow-hidden rounded-xl md:aspect-auto ${i === 0 ? "col-span-2 md:row-span-2" : ""}`}
          >
            <Image src={item.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-4 pt-10 pb-3 text-left font-medium text-white">
              {item.caption}
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label={active?.caption}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(92vw,64rem)] overflow-hidden rounded-md bg-ink text-white backdrop:bg-black/80"
      >
        {active && (
          <>
            <div className="relative aspect-[3/2] max-h-[78vh] w-full">
              <Image src={active.image} alt={active.caption} fill sizes="92vw" className="object-contain" />
            </div>
            <div className="flex items-center justify-between py-2 pr-2 pl-5">
              <p>{active.caption}</p>
              <button type="button" onClick={() => dialog.current?.close()} aria-label={t("ছবি বন্ধ করুন")} className="grid size-11 place-items-center rounded-md hover:bg-white/15">
                <X />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
