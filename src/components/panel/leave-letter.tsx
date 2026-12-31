"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Printer, X } from "lucide-react";
import { SentFiles } from "@/components/panel/leave-files";
import { usePrinting } from "@/components/panel/list-parts";
import { DecisionBadge } from "@/components/panel/parts";
import { digits, formatDate, num } from "@/lib/admin/data";
import type { LeaveInput } from "@/lib/panel/data";
import { lastDay, type Applicant, type LeaveRequest } from "@/lib/panel/leave";
import { usePanel } from "@/lib/panel/store";
import { isEnglish, tr } from "@/lib/i18n/lang";
import { inClass } from "@/lib/i18n/translate";

const Blank = () => <><span aria-hidden className="inline-block w-24 border-b border-ink align-baseline">&nbsp;</span><span className="sr-only">খালি</span></>;

/** The written application. Anything not filled in yet stays a blank line. */
export function LeaveLetter({ by, leave, applied }: { by: Applicant; leave: Partial<LeaveInput>; applied: string }) {
  const { school, head, madrasa, small, multi, campus } = usePanel();
  const { terms } = school;
  const her = head.gender === "female";
  const { kind, from, days, reason, contact, files = [] } = leave;
  const to = from && days ? lastDay({ from, days }) : "";
  // Small children do not write for themselves: a guardian does.
  const guardian = by.who === "student" && small;
  const when: ReactNode = to && days === 1 ? <>{formatDate(to)} তারিখে</> : <>{from ? formatDate(from) : <Blank />} থেকে {to ? formatDate(to) : <Blank />} পর্যন্ত</>;
  const who = by.who === "teacher"
    ? { intro: `আমি ${by.person.name}, আপনার ${terms.of} ${by.person.role}${by.person.subject ? ` (${by.person.subject})` : ""}।`, lines: [by.person.role, by.person.subject, /^T\d+$/.test(by.person.id) && `আইডি: ${digits(by.person.id)}`] }
    : { intro: `${guardian ? "আমার সন্তান" : "আমি"} ${by.person.name}, আপনার ${terms.of} ${by.person.className} (${by.person.section}) শাখার শিক্ষার্থী, রোল ${num(by.person.roll)}।`, lines: [guardian && `${by.person.name} এর অভিভাবক`, `${by.person.className} (${by.person.section}), রোল ${num(by.person.roll)}`, `আইডি: ${digits(by.person.id)}`] };
  if (isEnglish()) {
    const role = by.who === "teacher" ? tr(by.person.role) : "";
    const study = by.who === "student" ? `${inClass(tr(by.person.className))} (${tr(by.person.section)}), roll ${num(by.person.roll)}` : "";
    const name = tr(by.person.name);
    const dates = to && days === 1 ? <>on {formatDate(to)}</> : <>from {from ? formatDate(from) : <Blank />} to {to ? formatDate(to) : <Blank />}</>;
    const leaveName = kind ? tr(kind).toLowerCase() : "leave";
    return (
      <div className="letter space-y-5 leading-relaxed break-words">
        <p>Date: {formatDate(applied)}</p>
        <p>To<br />{head.name}<br />{terms.head}<br />{school.name}{multi && `, ${campus.name}`}<br />{campus.address}</p>
        <p className="font-bold">Subject: Application for {leaveName} {dates}</p>
        <p>{madrasa && <>Assalamu Alaikum,<br /></>}Dear {her ? "Madam" : "Sir"},</p>
        <p>{by.who === "teacher" ? `I am ${name}, ${role}${by.person.subject ? ` (${tr(by.person.subject)})` : ""} at ${tr(school.name)}.` : guardian ? `My child ${name} is a student of ${study}.` : `I am ${name}, a student of ${study}.`} {guardian ? "My child needs" : "I need"} leave {dates}{days ? `, ${num(days)} ${days === 1 ? "day" : "days"} in total` : ""}. The reason is:</p>
        <p className="whitespace-pre-line">{reason?.trim() || <Blank />}</p>
        <p>I would be grateful if you would grant {guardian ? "my child" : "me"} leave for this time.</p>
        {contact?.trim() && <p>Contact during leave: {digits(contact.trim())}</p>}
        <p className="pt-3">Yours faithfully,</p>
        <p>
          <strong>{guardian ? by.person.info?.fatherName ?? "Guardian" : name}</strong>
          {guardian && <span className="block">Guardian of {name}</span>}
          <span className="block">{study || role}</span>
          <span className="block">ID: {digits(by.person.id)}</span>
          <span className="block">Mobile: {digits(by.person.phone)}</span>
        </p>
        {files.length > 0 && <p>Attached: {files.map((f) => f.name).join(", ")}</p>}
      </div>
    );
  }
  return (
    <div className="letter space-y-5 leading-relaxed break-words">
      <p>তারিখ: {formatDate(applied)}</p>
      <p>বরাবর<br />{head.name}<br />{terms.head}<br />{school.name}{multi && `, ${campus.name}`}<br />{campus.address}</p>
      <p className="font-bold">বিষয়: {when} {kind ? `${kind}র` : <><Blank /> ছুটির</>} আবেদন।</p>
      <p>{madrasa ? <>{her ? "মুহতারামা" : "মুহতারাম"},<br />আসসালামু আলাইকুম।</> : `${her ? "মহোদয়া" : "মহোদয়"},`}</p>
      <p>সবিনয় নিবেদন এই যে, {who.intro} {when} {guardian ? "তার" : "আমার"} {days ? `${num(days)} দিনের` : ""} {kind ?? "ছুটি"} প্রয়োজন। কারণ:</p>
      <p className="whitespace-pre-line">{reason?.trim() || <Blank />}</p>
      <p>অতএব, {guardian ? "তাকে" : "আমাকে"} উল্লিখিত সময়ের ছুটি দিতে আপনার কাছে বিনীত অনুরোধ করছি।</p>
      {contact?.trim() && <p>ছুটির সময় যোগাযোগ: {digits(contact.trim())}</p>}
      <p className="pt-3">বিনীত,</p>
      <p>
        <strong>{guardian ? by.person.info?.fatherName ?? "অভিভাবক" : by.person.name}</strong>
        {who.lines.filter(Boolean).map((x) => <span key={String(x)} className="block">{x}</span>)}
        <span className="block">মোবাইল: {digits(by.person.phone)}</span>
      </p>
      {files.length > 0 && <p>সংযুক্তি: {files.map((f) => f.name).join(", ")}</p>}
    </div>
  );
}

/** A sent application, opened to read or print. children: what can be done with it. */
export function LetterDialog({ request, onClose, children }: { request: LeaveRequest; onClose: () => void; children?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [printing, print] = usePrinting();
  useEffect(() => dialog.current?.showModal(), []);
  const letter = <LeaveLetter by={request} leave={request} applied={request.applied} />;
  return (
    <>
      <dialog ref={dialog} onClose={onClose} aria-label={`${request.person.name} এর আবেদনপত্র`} className="m-auto max-h-[94dvh] w-[min(96vw,46rem)] rounded-md bg-white text-ink shadow-xl backdrop:bg-black/50 print:hidden">
        <div className="sticky top-0 z-10 flex min-h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
          <h2 className="mr-auto text-xl font-bold">আবেদনপত্র</h2>
          {!children && <DecisionBadge status={request.status} />}
          <button type="button" onClick={print} className="btn-sm btn-line"><Printer size={17} aria-hidden /> প্রিন্ট</button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="বন্ধ করুন" className="grid size-11 place-items-center rounded-md hover:bg-red-50 hover:text-red-700"><X size={22} /></button>
        </div>
        <div className="bg-brand-tint p-3 sm:p-6">
          <div className="border border-line bg-white p-5 sm:p-10">{letter}</div>
          {!!request.files?.length && <div className="mt-5"><h3 className="mb-2 font-semibold">সঙ্গে দেওয়া কাগজ</h3><SentFiles files={request.files} /></div>}
        </div>
        {children && <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-white px-4 py-3 sm:px-6">{children}</div>}
      </dialog>
      {printing && <div className="hidden print:block">{letter}</div>}
    </>
  );
}
