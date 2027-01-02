"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

const SIZE = 240;

/** A square, small copy: the demo keeps pictures in the browser, which has little room. whole: with white around it instead of cut. */
async function shrink(file: File, whole: boolean) {
  const image = await createImageBitmap(file);
  const side = Math[whole ? "max" : "min"](image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const draw = canvas.getContext("2d")!;
  draw.fillStyle = "white";
  draw.fillRect(0, 0, SIZE, SIZE);
  draw.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

const MOST = 900_000; // bytes; what one request may carry

/** A copy for the website, no side longer than `side`, light enough to send. */
async function light(file: File, side: number) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, side / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const draw = canvas.getContext("2d")!;
  draw.fillStyle = "white";
  draw.fillRect(0, 0, canvas.width, canvas.height);
  draw.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  for (const quality of [0.82, 0.7, 0.55, 0.4]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size <= MOST) return blob;
  }
  throw new Error("too large");
}

/** Keeps a picture on the server and answers its address, or what went wrong. */
export type Upload = (picture: Blob) => Promise<{ url: string } | { error: string }>;

/** Click, or drop a picture on the box. Without upload the picture itself becomes the answer. */
export function PhotoField({ label, value, whole = false, large = false, hint, required, upload, onChange }: { label: string; value?: string; whole?: boolean; large?: boolean; hint?: string; required?: boolean; upload?: Upload; onChange: (photo: string) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <p aria-hidden className="font-medium">{label}{required && <span className="text-red-700"> *</span>}</p>
      <div className={`relative mt-1.5 flex min-h-12 items-center gap-3 rounded-md border border-dashed bg-white px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30 hover:border-brand ${error ? "border-red-600" : "border-slate-400"}`}>
        {value ? <img src={value} alt="" className={`my-1.5 rounded-md ${large ? "h-14 w-20" : "size-14"} ${whole && !large ? "object-contain" : "object-cover"}`} /> : <ImagePlus size={19} aria-hidden className="shrink-0 text-muted" />}
        <span aria-hidden className="flex-1 text-sm text-muted">{busy ? "ছবি পাঠানো হচ্ছে…" : value ? "বদলাতে চাপুন" : hint ?? "ছবি দিন বা টেনে আনুন"}</span>
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          aria-label={value ? `${label} বদলান` : label}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setBusy(true);
            setError("");
            try {
              if (upload) {
                const kept = await upload(large ? await light(file, 1600) : await (await fetch(await shrink(file, whole))).blob());
                if ("url" in kept) onChange(kept.url);
                else setError(kept.error);
              } else onChange(await shrink(file, whole));
            } catch {
              setError("ছবিটি খোলা যায়নি। JPG বা PNG ছবি দিন।");
            }
            setBusy(false);
            input.value = "";
          }}
        />
        {value && <button type="button" onClick={() => onChange("")} aria-label={`${label} সরান`} className="relative grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-700"><X size={18} /></button>}
      </div>
      {error && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
