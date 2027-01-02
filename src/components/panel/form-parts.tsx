"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, WandSparkles } from "lucide-react";
import { phone } from "@/components/admin/institution-form";
import { Card } from "@/components/admin/ui";
import { PhotoField, type Upload } from "@/components/panel/photo-field";
import { RowsField, withIds } from "@/components/panel/rows-field";
import { COLOURS } from "@/lib/admin/site-fields";
import { TODAY } from "@/lib/panel/data";
import { CHECK_BREAK, rowsOf, type Field, type Info, type Row, type Section } from "@/lib/panel/form";
import { ask } from "@/lib/i18n/lang";

export const Star = () => <span aria-hidden className="text-red-700"> *</span>;
export const western = (v: string) => v.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
export const chip = "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-slate-400 px-4 font-medium has-checked:border-brand has-checked:bg-brand-tint has-checked:text-brand";
/** A list as one answer, without the lines left empty. */
const written = (rows: Row[]) => {
  const kept = rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)) as Row).filter((r) => Object.keys(r).some((k) => k !== "id"));
  return kept.length > 0 ? JSON.stringify(kept) : "";
};
export const grid = "grid items-start gap-x-6 gap-y-5 sm:grid-cols-2";
export const formClass = "grid gap-5 xl:grid-cols-2 [&_.field]:scroll-mt-28 [&_.field]:scroll-mb-28";

/** State and drawing for the sections of a long form, starting from earlier answers. upload: keeps pictures on the server. */
export function useAnswers(earlier: Info, upload?: Upload) {
  const [info] = useState(earlier);
  const [sameAddress, setSame] = useState(!!info.address && info.address === info.homeAddress);
  const [payBy, setPayBy] = useState(info.payBy ?? "");
  const [photos, setPhotos] = useState<Info>(() => Object.fromEntries(Object.entries(info).filter(([key]) => key.toLowerCase().endsWith("photo"))));
  const [lists, setLists] = useState<Record<string, Row[]>>({});
  const [errors, setErrors] = useState<Info>({});
  const rows = (key: string) => lists[key] ?? withIds(rowsOf(info[key]));

  const read = (form: FormData, sections: Section[]) => {
    const given: Info = {};
    for (const f of sections.flatMap((s) => s.fields)) {
      const typed = String(form.get(f.key) ?? "").trim();
      const value = f.kind === "photo" ? photos[f.key] : f.kind === "rows" ? written(rows(f.key)) : f.kind === "checks" ? form.getAll(f.key).join(CHECK_BREAK) : f.kind === "digits" || f.kind === "phone" ? western(typed) : typed;
      if (value) given[f.key] = value;
    }
    if (sameAddress) given.homeAddress = given.address;
    return given;
  };
  /** Shows what is wrong and goes to the first of it. */
  const fail = (form: HTMLFormElement, found: Info) => {
    setErrors(found);
    const [first] = Object.keys(found);
    if (!first) return false;
    const element = form.elements.namedItem(first);
    ((element instanceof RadioNodeList ? element[0] : element) as HTMLElement).focus();
    return true;
  };
  const clear = (key: string) => errors[key] && setErrors(({ [key]: _, ...rest }) => rest);
  const errorText = (key: string) => errors[key] && <span role="alert" className="mt-1 block text-sm font-medium text-red-700">{errors[key]}</span>;

  const field = (f: Field) => {
    const common = { name: f.key, required: f.required, defaultValue: info[f.key], className: "field" };
    if (f.kind === "photo") return <PhotoField key={f.key} label={f.label} whole={f.whole} large={f.large} hint={f.hint} upload={upload} value={photos[f.key]} onChange={(photo) => setPhotos((p) => ({ ...p, [f.key]: photo }))} />;
    if (f.kind === "rows") return <RowsField key={f.key} field={f} rows={rows(f.key)} upload={upload} onChange={(change) => setLists((l) => ({ ...l, [f.key]: change(l[f.key] ?? withIds(rowsOf(info[f.key]))) }))} />;
    if (f.kind === "colours") return (
      <fieldset key={f.key} className="col-span-full">
        <legend className="font-medium">{f.label}</legend>
        <div className="mt-1.5 flex flex-wrap gap-3">
          {COLOURS.map(([name, brand, accent]) => (
            <label key={name} className={chip}>
              <input type="radio" name={f.key} value={name} defaultChecked={info[f.key] === name} className="size-5 accent-brand" />
              <span aria-hidden className="flex overflow-hidden rounded-full border border-line"><span className="h-6 w-4" style={{ background: brand }} /><span className="h-6 w-4" style={{ background: accent }} /></span>
              {name}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-sm text-muted">কোনোটি না দিলে প্রতিষ্ঠানের ধরন অনুযায়ী রং বসবে।</p>
      </fieldset>
    );
    if (f.kind === "checks") return (
      <fieldset key={f.key} className="col-span-full">
        <legend className="sr-only">{f.label}</legend>
        <div className="flex flex-wrap gap-3">
          {f.options!.map((o) => <label key={o} className={chip}><input type="checkbox" name={f.key} value={o} defaultChecked={info[f.key]?.split(CHECK_BREAK).includes(o)} onChange={() => clear(f.key)} className="size-5 accent-brand" /> {o}</label>)}
        </div>
        {errorText(f.key)}
      </fieldset>
    );
    return (
      <label key={f.key} className={`block font-medium ${f.kind === "area" ? "col-span-full" : f.wide ? "sm:col-span-2" : ""}`}>
        {f.label}{f.required && <Star />}
        {f.kind === "select" ? (
          <select {...common} {...(f.key === "payBy" ? { defaultValue: undefined, value: payBy, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setPayBy(e.target.value) } : { defaultValue: info[f.key] ?? "" })}>
            <option value="">{f.key === "payBy" ? "লাগবে না" : f.key === "blood" ? "জানা নেই" : "বাছাই করুন"}</option>
            {f.groups?.map(([name, list]) => <optgroup key={name} label={name}>{list.map((o) => <option key={o}>{o}</option>)}</optgroup>)}
            {f.options?.map((o) => <option key={o}>{o}</option>)}
          </select>
        ) : f.kind === "area" ? <textarea {...common} rows={f.max && f.max > 500 ? 5 : 3} maxLength={f.max ?? 500} className="field py-3" />
          : f.kind === "phone" ? <input {...phone} {...common} aria-invalid={!!errors[f.key]} onChange={() => clear(f.key)} />
          : f.kind === "date" ? <input {...common} type="date" min="1940-01-01" max={f.future ? "2100-12-31" : TODAY} />
          : f.kind === "number" ? <input {...common} type="number" min={f.min ?? 1} max={f.max} step="0.1" />
          : f.kind === "email" ? <input {...common} type="email" maxLength={120} placeholder="name@example.com" />
          : f.kind === "url" ? <input {...common} type="url" pattern="https?://.+" title="https:// সহ পুরো লিংক দিন" maxLength={200} placeholder="https://" />
          : f.kind === "digits" ? <input {...common} inputMode="numeric" pattern={f.pattern ?? "[0-9০-৯]{6,20}"} title={f.hint ?? "শুধু সংখ্যা লিখুন"} placeholder={f.hint} aria-invalid={!!errors[f.key]} onChange={() => clear(f.key)} />
          : <input {...common} pattern={f.required ? ".*\\S.*" : undefined} maxLength={160} placeholder={f.hint} />}
        {errorText(f.key)}
      </label>
    );
  };

  /** Puts the sample words where nothing is written yet. */
  const fillSample = (form: HTMLFormElement, { fields, sample }: Section) => {
    for (const f of fields) {
      const words = sample?.[f.key];
      if (!words) continue;
      if (f.kind === "rows") setLists((l) => ((l[f.key] ?? rowsOf(info[f.key])).length > 0 ? l : { ...l, [f.key]: withIds(rowsOf(words)) }));
      else {
        const box = form.elements.namedItem(f.key) as HTMLInputElement;
        if (!box.value.trim()) box.value = words;
      }
    }
  };

  /** One section; `before` stands above its questions. */
  const card = (s: Section, before?: React.ReactNode) => (
    <Card key={s.id} title={s.title} action={s.sample && <button type="button" onClick={(e) => fillSample(e.currentTarget.form!, s)} className="btn-sm btn-line min-h-10"><WandSparkles size={16} aria-hidden /> নমুনা বসান</button>} className={s.half ? "" : "xl:col-span-2"}>
      {s.note && <p className="-mt-1 mb-4 text-muted">{s.note}</p>}
      {before}
      <div className={`${grid} ${s.half ? "" : "lg:grid-cols-3 2xl:grid-cols-4"}`}>
        {s.fields.map(field)}
        {s.id === "address" && <label className="flex min-h-11 items-center gap-2.5 font-medium sm:col-span-2"><input type="checkbox" checked={sameAddress} onChange={(e) => setSame(e.target.checked)} className="size-5 accent-brand" /> স্থায়ী ঠিকানা একই</label>}
      </div>
    </Card>
  );

  return { info, sameAddress, payBy, errors, read, fail, clear, errorText, card };
}

export function SaveBar({ label, back }: { label: string; back: string }) {
  const router = useRouter();
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 rounded-t-md border border-line bg-white p-4 shadow-[0_-6px_20px_rgb(0_0_0/0.08)] xl:col-span-2">
      <button type="button" onClick={() => ask("যা লিখেছেন তা জমা হবে না। বের হবেন?") && router.push(back)} className="btn-sm btn-line max-sm:flex-1">বাতিল</button>
      <button type="submit" className="btn-sm btn-brand max-sm:flex-1"><Check size={18} aria-hidden /> {label}</button>
    </div>
  );
}
