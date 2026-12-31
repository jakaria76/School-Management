"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

const SIZE = 240;

/** A square, small copy: the demo keeps pictures in the browser, which has little room. */
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const draw = canvas.getContext("2d")!;
  draw.fillStyle = "white";
  draw.fillRect(0, 0, SIZE, SIZE);
  draw.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

/** Click, or drop a picture on the box. */
export function PhotoField({ label, value, onChange }: { label: string; value?: string; onChange: (photo: string) => void }) {
  const [error, setError] = useState("");
  return (
    <div>
      <p aria-hidden className="font-medium">{label}</p>
      <div className={`relative mt-1.5 flex min-h-12 items-center gap-3 rounded-md border border-dashed bg-white px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30 hover:border-brand ${error ? "border-red-600" : "border-slate-400"}`}>
        {value ? <img src={value} alt="" className="my-1.5 size-14 rounded-md object-cover" /> : <ImagePlus size={19} aria-hidden className="shrink-0 text-muted" />}
        <span aria-hidden className="flex-1 text-sm text-muted">{value ? "বদলাতে চাপুন" : "ছবি দিন বা টেনে আনুন"}</span>
        <input
          type="file"
          accept="image/*"
          aria-label={value ? `${label} বদলান` : label}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            try {
              onChange(await shrink(file));
              setError("");
            } catch {
              setError("ছবিটি খোলা যায়নি। JPG বা PNG ছবি দিন।");
            }
            input.value = "";
          }}
        />
        {value && <button type="button" onClick={() => onChange("")} aria-label={`${label} সরান`} className="relative grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-700"><X size={18} /></button>}
      </div>
      {error && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
