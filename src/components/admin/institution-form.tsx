"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CircleAlert } from "lucide-react";
import { Star, useAnswers } from "@/components/panel/form-parts";
import { AnswerCards, Facts } from "@/components/panel/record-parts";
import { num, slugProblem, taka, TYPES, type Institution, type InstitutionType } from "@/lib/admin/data";
import { headTitle, institutionSteps, recordOf, splitRecord } from "@/lib/admin/record";
import { useAdmin, type InstitutionInput } from "@/lib/admin/store";
import { ask } from "@/lib/i18n/lang";
import { addPicture, saveSite } from "@/lib/admin/site-actions";
import type { Upload } from "@/components/panel/photo-field";
import { publicInfo } from "@/lib/admin/site-fields";
import type { Info } from "@/lib/panel/form";
import { mobile } from "@/lib/phone";
import { Card } from "./ui";

export const phone = { type: "tel", pattern: "[0-9০-৯+ \\-]{11,17}", title: "১১ সংখ্যার মোবাইল নম্বর লিখুন", placeholder: "01XXXXXXXXX", required: true };

const SIGNED_OUT = "আপনার লগইনের সময় শেষ। আরেকটি ট্যাবে আবার লগইন করে এখানে ফিরে আসুন, লেখা থেকে যাবে।";

/** Opens an institution step by step, or with `initial` changes what was written about one. first: the step to begin at. */
export function InstitutionForm({ initial, first, back, onSave }: { initial?: Institution; first?: string; back: string; onSave: (input: InstitutionInput) => void }) {
  const { plans, institutions } = useAdmin();
  const router = useRouter();
  const [type, setType] = useState<InstitutionType | "">(initial?.type ?? "");
  const [planId, setPlan] = useState(initial?.planId ?? plans[0].id);
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [sending, setSending] = useState(0); // pictures on their way
  const [saving, setSaving] = useState(false);
  const [trouble, setTrouble] = useState("");
  const upload: Upload = async (picture) => {
    const form = new FormData();
    form.set("picture", picture);
    setSending((n) => n + 1);
    const kept = await addPicture(form).catch(() => ({ error: "failed" as const }));
    setSending((n) => n - 1);
    return "url" in kept ? kept : { error: kept.error === "signedOut" ? SIGNED_OUT : "ছবিটি পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।" };
  };
  const answers = useAnswers(initial ? recordOf(initial) : {}, upload);
  const [at, setAt] = useState(() => Math.max(0, institutionSteps(type || "school", initial?.slug).findIndex((s) => s.id === first)));
  const [reached, setReached] = useState(initial ? 99 : 0);
  const [review, setReview] = useState<Info>({});
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  const steps = institutionSteps(type || "school", initial?.slug);
  const last = steps.length; // the review, after the questions
  const names = [...steps, { id: "review", title: "যাচাই", text: "সব মিলিয়ে দেখে নিন" }];
  const plan = plans.find((p) => p.id === planId)!;
  const read = () => answers.read(new FormData(form.current!), steps.flatMap((s) => s.sections));

  /** What a browser cannot check for itself. */
  const problems = (step: string, all: Info): Info => {
    const others = institutions.filter((i) => i.id !== initial?.id);
    if (step === "identity" && !initial) {
      const problem = slugProblem(slug, institutions);
      return problem ? { slug: problem } : {};
    }
    const sameEiin = step === "approval" && all.eiin && others.find((i) => i.info?.eiin === all.eiin);
    if (sameEiin) return { eiin: `এই ইআইআইএন ${sameEiin.name} এর নামে আছে।` };
    if (step === "people") {
      const number = mobile(all.headPhone ?? "");
      if (!number) return { headPhone: "১১ সংখ্যার সঠিক মোবাইল নম্বর লিখুন।" };
      const same = others.find((i) => [i.headPhone, ...i.campuses.map((c) => c.headPhone)].some((p) => mobile(p) === number));
      if (same) return { headPhone: `এই মোবাইল ${same.name} এর প্রধানের নামে আছে।` };
    }
    if (step === "study" && !all.classes) return { classes: "অন্তত একটি বাছাই করুন।" };
    return {};
  };
  /** Opens the first step before `end` that is not right yet and shows what is wrong there. */
  const stopped = (from: number, end: number) => {
    const all = read();
    for (let i = from; i < end; i++) {
      const boxes = [...form.current!.querySelectorAll<HTMLInputElement>(`[data-step="${i}"] :is(input, select, textarea)`)];
      const wrong = boxes.find((b) => !b.checkValidity());
      const found = problems(steps[i].id, all);
      if (!wrong && Object.keys(found).length === 0) continue;
      flushSync(() => setAt(i));
      if (wrong) wrong.reportValidity();
      else answers.fail(form.current!, found);
      return true;
    }
    answers.fail(form.current!, {});
    return false;
  };
  const go = (to: number) => {
    if (to > at && stopped(initial ? at : 0, Math.min(to, last))) return;
    if (to === last) setReview(read());
    setReached((r) => Math.max(r, to));
    flushSync(() => setAt(to));
    window.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  };
  const save = async () => {
    if (saving || sending > 0 || stopped(0, last) || !type) return;
    const all = read();
    const site = steps.some((s) => s.site);
    setTrouble("");
    if (site) {
      const open = initial?.campuses.filter((c) => !c.until) ?? [];
      const campuses = open.length > 1 ? open.map(({ id, name, address }) => ({ id, name, address })) : [{ id: open[0]?.id ?? "main", name: open[0]?.name ?? "মূল ব্রাঞ্চ", address: all.address }];
      setSaving(true);
      const answer = await saveSite({ slug, type, info: publicInfo(all), campuses, isNew: !initial }).catch(() => "failed" as const);
      setSaving(false);
      if (answer === "taken") {
        flushSync(() => setAt(0));
        answers.fail(form.current!, { slug: "এই ঠিকানা আরেকটি প্রতিষ্ঠান ব্যবহার করছে।" });
        return;
      }
      if (answer !== "saved") return setTrouble(answer === "signedOut" ? SIGNED_OUT : "সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন, যা লিখেছেন তা এখানেই আছে।");
    }
    onSave({ ...splitRecord(all), type, slug, planId, site });
  };

  const typeAndAddress = (
    <div className="mb-5 grid items-start gap-x-6 gap-y-5 border-b border-line pb-5 sm:grid-cols-2">
      <label className="font-medium">
        ধরন<Star />
        <select required value={type} onChange={(e) => setType(e.target.value as InstitutionType)} className="field">
          <option value="" disabled>ধরন বাছাই করুন</option>
          {Object.entries(TYPES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <div>
        <label htmlFor="slug" className="font-medium">ওয়েব ঠিকানা (ইংরেজিতে)<Star /></label>
        <input id="slug" name="slug" required disabled={!!initial} value={slug} onChange={(e) => { setSlug(e.target.value.trim().toLowerCase()); answers.clear("slug"); }} autoCapitalize="none" autoComplete="off" spellCheck={false} maxLength={40} placeholder="abc-school" aria-describedby="slug-hint" aria-invalid={!!answers.errors.slug} className="field disabled:bg-brand-tint" />
        {answers.errorText("slug") || <p id="slug-hint" className="mt-1 text-sm text-muted">{initial ? "ওয়েব ঠিকানা বদলানো যায় না।" : "ওয়েবসাইট ও লগইনের লিংকে এটি থাকবে। পরে বদলানো যাবে না।"}</p>}
      </div>
    </div>
  );
  const planPicker = !initial && (
    <Card title="প্যাকেজ বাছাই করুন" className="xl:col-span-2">
      <fieldset>
        <legend className="sr-only">প্যাকেজ বাছাই করুন</legend>
        <div className="grid gap-3 md:grid-cols-3">
          {plans.map((p) => (
            <label key={p.id} className="flex cursor-pointer gap-3 rounded-md border border-slate-400 p-4 has-checked:border-brand has-checked:bg-brand-tint has-checked:ring-1 has-checked:ring-brand">
              <input type="radio" name="planId" value={p.id} checked={planId === p.id} onChange={() => setPlan(p.id)} className="mt-1 size-5 shrink-0 accent-brand" />
              <span>
                <span className="block text-lg font-semibold">{p.name}</span>
                <span className="block font-medium text-brand">{`${taka(p.price)} / মাস, প্রতি ব্রাঞ্চ`}</span>
                <span className="text-sm text-muted">{p.studentLimit === null ? "শিক্ষার্থীর সীমা নেই" : `প্রতি ব্রাঞ্চে সর্বোচ্চ ${num(p.studentLimit)} শিক্ষার্থী`}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-3 text-sm text-muted">নতুন প্রতিষ্ঠান ট্রায়াল হিসেবে শুরু হয়। প্রথম পেমেন্ট যোগ করলে চালু হবে।</p>
    </Card>
  );

  return (
    <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); if (at === last) save(); else go(at + 1); }} className="grid items-start gap-5 lg:grid-cols-[16rem_1fr] [&_.field]:scroll-mt-28 [&_.field]:scroll-mb-28">
      <nav aria-label="ফরমের ধাপ" className="rounded-md border border-line bg-white p-2 max-lg:hidden lg:sticky lg:top-24">
        <ol>
          {names.map((s, i) => {
            const open = i <= reached;
            const done = i < at || (i < reached && i !== at);
            return (
              <li key={s.id}>
                <button type="button" disabled={!open} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className={`flex min-h-14 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${i === at ? "bg-brand-tint" : open ? "hover:bg-brand-tint" : "opacity-60"}`}>
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold ${i === at ? "border-brand bg-brand text-white" : done ? "border-brand text-brand" : "border-slate-400 text-muted"}`}>{done && !initial ? <Check size={16} aria-hidden /> : num(i + 1)}</span>
                  <span className="leading-snug"><span className={`block font-semibold ${i === at ? "text-brand" : ""}`}>{s.title}</span><span className="text-sm text-muted">{s.text}</span></span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="min-w-0">
        <div className="mb-4 rounded-md border border-line bg-white px-5 py-4">
          <p className="text-sm font-medium text-muted">ধাপ {num(at + 1)} / {num(names.length)}</p>
          <h2 ref={title} tabIndex={-1} className="text-xl font-bold outline-none">{names[at].title}</h2>
          <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-tint"><div className="h-full rounded-full bg-brand motion-safe:transition-[width]" style={{ width: `${((at + 1) / names.length) * 100}%` }} /></div>
        </div>

        {steps.map((s, i) => (
          <div key={s.id} data-step={i} className={i === at ? "grid gap-5 xl:grid-cols-2" : "hidden"}>
            {s.id === "deal" && planPicker}
            {s.sections.map((section) => answers.card(section.id === "head" && type ? { ...section, fields: section.fields.map((f) => (f.key === "headRole" ? { ...f, hint: `যেমন ${headTitle(type)}` } : f)) } : section, section.id === "basic" ? typeAndAddress : undefined))}
          </div>
        ))}
        {at === last && type && (
          <div className="grid gap-5 xl:grid-cols-2">
            <Card className="xl:col-span-2"><p className="mb-4 flex items-start gap-2 font-medium"><CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0 text-brand" /> সব ঠিক আছে কি না দেখে নিন। কোনো ধাপ বদলাতে হলে সেই ধাপে ফিরে যান।</p>
              <Facts items={[["ধরন", TYPES[type]], ["ওয়েব ঠিকানা", `/${slug}`], ["প্যাকেজ", `${plan.name}, ${taka(plan.price)} / মাস`]]} />
            </Card>
            <AnswerCards info={review} sections={steps.flatMap((s) => s.sections)} />
          </div>
        )}

        {steps[at]?.site && <p className="mt-4 text-sm text-muted">“নমুনা বসান” চাপলে শুধু খালি ঘরে নমুনা লেখা বসে। সেভ করার আগে নিজেদের তথ্য দিয়ে বদলে নিন, কারণ যা থাকবে তা সবাই দেখবে। যে অংশ খালি থাকবে, ওয়েবসাইটে তা দেখাবে না।</p>}
        {trouble && <p role="alert" className="mt-5 flex items-start gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 font-medium text-red-900"><CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0" /> {trouble}</p>}
        <div className="sticky bottom-0 z-10 mt-5 flex flex-wrap items-center gap-3 rounded-t-md border border-line bg-white p-4 shadow-[0_-6px_20px_rgb(0_0_0/0.08)]">
          <button type="button" onClick={() => ask("যা লিখেছেন তা জমা হবে না। বের হবেন?") && router.push(back)} className="btn-sm btn-line mr-auto">বাতিল</button>
          {at > 0 && <button type="button" onClick={() => go(at - 1)} className="btn-sm btn-line"><ArrowLeft size={17} aria-hidden /> আগের ধাপ</button>}
          {initial && at < last && <button type="button" onClick={save} disabled={saving || sending > 0} className="btn-sm btn-line disabled:opacity-60"><Check size={17} aria-hidden /> সেভ করুন</button>}
          <button type="submit" disabled={saving || sending > 0} className="btn-sm btn-brand disabled:opacity-60">{saving ? "সেভ হচ্ছে…" : sending > 0 ? "ছবি পাঠানো হচ্ছে…" : at < last ? <>পরের ধাপ <ArrowRight size={17} aria-hidden /></> : <><Check size={18} aria-hidden /> {initial ? "সেভ করুন" : "প্রতিষ্ঠান খুলুন"}</>}</button>
        </div>
      </div>
    </form>
  );
}
