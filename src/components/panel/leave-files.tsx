"use client";

import { useState } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import { hasRoom, smaller } from "@/lib/panel/browser-file";
import type { LeaveFile } from "@/lib/panel/data";

const MOST = 3;
const PDF_LIMIT = 500 * 1024;

/** Pictures are made smaller: the demo keeps them in the browser. PDFs go in as they are. */
async function read(file: File): Promise<string> {
  if (file.type === "application/pdf") {
    if (file.size > PDF_LIMIT) throw Error("ডেমোতে PDF ৫০০ কিলোবাইটের বেশি হলে রাখা যায় না।");
    return new Promise((done, fail) => {
      const reader = new FileReader();
      reader.onload = () => done(String(reader.result));
      reader.onerror = () => fail(Error("ফাইলটি খোলা যায়নি।"));
      reader.readAsDataURL(file);
    });
  }
  return smaller(file, 1100).catch(() => { throw Error("ফাইলটি খোলা যায়নি। PDF, JPG বা PNG দিন।"); });
}

export function LeaveFiles({ files, onChange }: { files: LeaveFile[]; onChange: (files: LeaveFile[]) => void }) {
  const [error, setError] = useState("");
  const add = async (chosen: File[]) => {
    setError("");
    const next = [...files];
    try {
      for (const file of chosen) {
        if (next.length === MOST) throw Error("সর্বোচ্চ ৩টি ফাইল দেওয়া যায়।");
        const data = await read(file);
        if (!hasRoom(next.reduce((n, f) => n + f.data.length, data.length))) throw Error("ডেমোর জায়গা শেষ। ছোট ফাইল দিন।");
        next.push({ name: file.name, data });
      }
    } catch (e) {
      setError((e as Error).message);
    }
    onChange(next);
  };
  return (
    <div>
      <p aria-hidden className="font-medium">কাগজপত্র</p>
      {files.length < MOST && (
        <div className="relative mt-1.5 flex min-h-12 items-center gap-3 rounded-md border border-dashed border-slate-400 bg-white px-3.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30 hover:border-brand">
          <Paperclip size={18} aria-hidden className="shrink-0 text-muted" />
          <span aria-hidden className="text-muted">ফাইল বাছাই করুন</span>
          <input type="file" multiple accept="image/*,application/pdf" aria-label="কাগজপত্র, PDF বা ছবি, সর্বোচ্চ ৩টি" className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => { const input = e.currentTarget; add([...(input.files ?? [])]).then(() => { input.value = ""; }); }} />
        </div>
      )}
      {error ? <p role="alert" className="mt-1 text-sm font-medium text-red-700">{error}</p> : <p className="mt-1 text-sm text-muted">PDF বা ছবি, সর্বোচ্চ ৩টি। না দিলেও চলবে।</p>}
      {files.length > 0 && (
        <ul className="mt-2 space-y-2">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-2 rounded-md border border-line pl-3">
              <FileText size={17} aria-hidden className="shrink-0 text-brand" /><span className="min-w-0 flex-1 truncate">{f.name}</span>
              <button type="button" onClick={() => { setError(""); onChange(files.filter((_, x) => x !== i)); }} aria-label={`${f.name} সরান`} className="grid size-11 shrink-0 place-items-center text-muted hover:text-red-700"><X size={17} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Files sent with a request, for whoever reads it. */
export const SentFiles = ({ files }: { files: LeaveFile[] }) => (
  <ul className="flex flex-wrap gap-3">
    {files.map((f, i) => (
      <li key={i}>
        <a href={f.data} download={f.name} className="flex max-w-56 items-center gap-2.5 rounded-md border border-line bg-white p-2 pr-3 font-medium hover:border-brand hover:text-brand">
          {f.data.startsWith("data:image/") ? <img src={f.data} alt="" className="size-12 shrink-0 rounded-sm object-cover" /> : <FileText size={28} aria-hidden className="m-2 shrink-0 text-brand" />}
          <span className="min-w-0"><span className="block truncate">{f.name}</span><span className="text-sm font-normal text-muted">ডাউনলোড করুন</span></span>
        </a>
      </li>
    ))}
  </ul>
);
