import type { InstitutionType } from "@/lib/admin/data";
import { addressSection, healthSection, moneySection, NID, noteSection, papersSection, RELIGION, type Field, type Info, type Section } from "./form";

/** Answers that decide which other questions are asked. */
export type Choices = { type: InstitutionType; guardian: string; residential: boolean; sameAddress: boolean; payBy: string };

export const GUARDIANS = { father: "বাবা", mother: "মা", other: "অন্য কেউ" } as const;
const parent = (key: "father" | "mother", label: string, guardian: string): Field[] => [
  { key: `${key}Name`, label: `${label} নাম`, required: true },
  { key: `${key}Phone`, label: `${label} মোবাইল`, kind: "phone", required: guardian === key },
  { key: `${key}Job`, label: `${label} পেশা` },
  { key: `${key}Nid`, label: `${label} এনআইডি নম্বর`, ...NID },
  { key: `${key}Photo`, label: `${label} ছবি`, kind: "photo" },
];

export function admissionSections({ type, guardian, residential, sameAddress, payBy }: Choices): Section[] {
  const small = type === "kindergarten";
  const madrasa = type === "madrasa";
  const sections: (Section | false)[] = [
    {
      id: "personal", title: "ব্যক্তিগত তথ্য",
      fields: [
        { key: "nameEn", label: "নাম (ইংরেজিতে)", hint: "জন্ম নিবন্ধনে যেমন আছে" },
        ...(small ? [{ key: "nick", label: "ডাকনাম" }] : []),
        { key: "born", label: "জন্ম তারিখ", kind: "date", required: true },
        { key: "birthReg", label: "জন্ম নিবন্ধন নম্বর", kind: "digits", pattern: "[0-9০-৯]{17}", hint: "১৭ সংখ্যা" },
        ...(madrasa ? [] : [RELIGION]),
        ...(small ? [] : [{ key: "ownPhone", label: "শিক্ষার্থীর নিজের মোবাইল", kind: "phone" } as Field]),
        { key: "photo", label: "শিক্ষার্থীর ছবি", kind: "photo" },
      ],
    },
    { id: "father", title: "বাবার তথ্য", half: true, fields: parent("father", "বাবার", guardian) },
    { id: "mother", title: "মায়ের তথ্য", half: true, fields: parent("mother", "মায়ের", guardian) },
    {
      id: "guardian", title: "অভিভাবক", note: "ফি, নোটিশ ও জরুরি খবর এই অভিভাবকের মোবাইলে যাবে।",
      fields: [
        ...(guardian === "other" ? [
          { key: "guardianName", label: "অভিভাবকের নাম", required: true },
          { key: "guardianRelation", label: "সম্পর্ক", required: true, hint: "যেমন চাচা, নানা" },
          { key: "guardianPhone", label: "অভিভাবকের মোবাইল", kind: "phone", required: true },
          { key: "guardianJob", label: "অভিভাবকের পেশা" },
          { key: "guardianAddress", label: "অভিভাবকের ঠিকানা", wide: true },
          { key: "guardianPhoto", label: "অভিভাবকের ছবি", kind: "photo" },
        ] as Field[] : []),
        { key: "emergencyPhone", label: "জরুরি প্রয়োজনে আরেকটি মোবাইল", kind: "phone" },
      ],
    },
    small && {
      id: "pickup", title: "ছুটির পর কে নিতে আসবেন", note: "এই তালিকার বাইরে কারও হাতে শিশুকে দেওয়া হবে না।",
      fields: [
        { key: "pickup1Name", label: "প্রথম জনের নাম", required: true },
        { key: "pickup1Relation", label: "প্রথম জনের সম্পর্ক", required: true },
        { key: "pickup1Phone", label: "প্রথম জনের মোবাইল", kind: "phone", required: true },
        { key: "pickup1Photo", label: "প্রথম জনের ছবি", kind: "photo" },
        { key: "pickup2Name", label: "দ্বিতীয় জনের নাম" },
        { key: "pickup2Relation", label: "দ্বিতীয় জনের সম্পর্ক" },
        { key: "pickup2Phone", label: "দ্বিতীয় জনের মোবাইল", kind: "phone" },
        { key: "pickup2Photo", label: "দ্বিতীয় জনের ছবি", kind: "photo" },
      ],
    },
    madrasa && {
      id: "stay", title: "কুরআন শিক্ষা ও থাকা",
      fields: [
        { key: "quran", label: "কুরআন পড়া কতদূর", kind: "select", options: ["শুরু করেনি", "কায়দা", "আমপারা", "নাজেরা চলছে", "নাজেরা শেষ", "হিফজ চলছে", "হাফেজ"] },
        { key: "orphan", label: "এতিম কি না", kind: "select", options: ["না", "বাবা নেই", "মা নেই", "বাবা-মা কেউ নেই"] },
        ...(residential ? [{ key: "room", label: "রুম নম্বর" }, { key: "bed", label: "সিট নম্বর" }] : []),
      ],
    },
    addressSection(sameAddress),
    healthSection("থাকলে লিখুন, শ্রেণির শিক্ষকও দেখবেন"),
    !small && {
      id: "previous", title: "আগের প্রতিষ্ঠান", half: true,
      fields: [
        { key: "oldSchool", label: "প্রতিষ্ঠানের নাম" },
        { key: "oldClass", label: "সর্বশেষ শ্রেণি" },
        { key: "oldAddress", label: "প্রতিষ্ঠানের ঠিকানা" },
        { key: "tc", label: "ছাড়পত্র (টিসি) নম্বর" },
      ],
    },
    !small && moneySection("উপবৃত্তির টাকা পাওয়ার হিসাব", payBy),
    papersSection(["জন্ম নিবন্ধনের কপি", "পাসপোর্ট সাইজ ছবি", "অভিভাবকের এনআইডির কপি", ...(small ? ["টিকা কার্ডের কপি"] : ["ছাড়পত্র (টিসি)", "আগের পরীক্ষার নম্বরপত্র"])], small),
    noteSection(small),
  ];
  return sections.filter((s) => !!s);
}

/** The questions that applied to a student when the answers were given. */
export const choicesOf = (type: InstitutionType, residential: boolean, info: Info = {}): Choices => ({
  type, residential, guardian: info.guardian ?? "father", sameAddress: false, payBy: info.payBy ?? "",
});
