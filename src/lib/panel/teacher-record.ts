import type { InstitutionType } from "@/lib/admin/data";
import { addressSection, healthSection, moneySection, NID, noteSection, papersSection, RELIGION, type Field, type Section } from "./form";

/** What an institution keeps on a teacher beyond name, subject, classes and phone. */
export function teacherSections({ type, sameAddress, payBy }: { type: InstitutionType; sameAddress: boolean; payBy: string }): Section[] {
  const small = type === "kindergarten";
  const madrasa = type === "madrasa";
  return [
    {
      id: "job", title: "চাকরির তথ্য",
      fields: [
        { key: "joined", label: "যোগদানের তারিখ", kind: "date", required: true },
        { key: "contract", label: "চাকরির ধরন", kind: "select", options: ["স্থায়ী", "অস্থায়ী", "চুক্তিভিত্তিক", "খণ্ডকালীন"] },
        madrasa
          ? { key: "stay", label: "থাকা", kind: "select", options: ["অনাবাসিক", "আবাসিক"] }
          : { key: "shift", label: "শিফট", kind: "select", options: ["প্রভাতি", "দিবা", "দুই শিফট"] },
        { key: "salary", label: "মাসিক বেতন (টাকা)", kind: "number", max: 1000000 },
        ...(small ? [] : [
          { key: "ntrca", label: "শিক্ষক নিবন্ধন (এনটিআরসিএ) নম্বর" },
          { key: "mpo", label: "এমপিও ইনডেক্স নম্বর" },
        ]),
      ],
    },
    {
      id: "personal", title: "ব্যক্তিগত তথ্য",
      fields: [
        { key: "nameEn", label: "নাম (ইংরেজিতে)", hint: "এনআইডিতে যেমন আছে" },
        { key: "born", label: "জন্ম তারিখ", kind: "date", required: true },
        { key: "nid", label: "এনআইডি নম্বর", ...NID },
        { key: "fatherName", label: "বাবার নাম" },
        { key: "motherName", label: "মায়ের নাম" },
        { key: "marital", label: "বৈবাহিক অবস্থা", kind: "select", options: ["অবিবাহিত", "বিবাহিত", "অন্যান্য"] },
        ...(madrasa ? [] : [RELIGION]),
        { key: "email", label: "ইমেইল", kind: "email" },
        { key: "emergencyName", label: "জরুরি প্রয়োজনে কাকে জানাব" },
        { key: "emergencyPhone", label: "তাঁর মোবাইল", kind: "phone" },
        { key: "photo", label: "শিক্ষকের ছবি", kind: "photo" },
      ],
    },
    {
      id: "study", title: "শিক্ষা ও অভিজ্ঞতা",
      fields: [
        { key: "degree", label: "সর্বোচ্চ ডিগ্রি", required: true, hint: madrasa ? "যেমন দাওরায়ে হাদিস, কামিল" : "যেমন বিএ (অনার্স), এমএসসি" },
        { key: "degreeFrom", label: "যে প্রতিষ্ঠান থেকে" },
        { key: "degreeYear", label: "পাসের বছর", kind: "digits", pattern: "[0-9০-৯]{4}", hint: "৪ সংখ্যা" },
        ...(madrasa ? [{ key: "hafez", label: "হাফেজ কি না", kind: "select", options: ["হ্যাঁ", "না"] } as Field] : []),
        { key: "training", label: "প্রশিক্ষণ", hint: madrasa ? "যেমন নূরানি, তাজভিদ, ইফতা" : small ? "যেমন মন্টেসরি, প্রাক-প্রাথমিক" : "যেমন বিএড, এমএড" },
        { key: "years", label: "অভিজ্ঞতা (বছর)", kind: "number", min: 0, max: 60, required: true },
      ],
    },
    addressSection(sameAddress),
    healthSection("থাকলে লিখুন"),
    {
      id: "previous", title: "আগের কর্মস্থল", half: true,
      fields: [
        { key: "oldSchool", label: "প্রতিষ্ঠানের নাম" },
        { key: "oldRole", label: "পদ" },
        { key: "oldAddress", label: "প্রতিষ্ঠানের ঠিকানা", wide: true },
      ],
    },
    moneySection("বেতন পাঠানোর হিসাব", payBy),
    papersSection(["এনআইডির কপি", "পাসপোর্ট সাইজ ছবি", "শিক্ষা সনদের কপি", "অভিজ্ঞতার সনদ", "চারিত্রিক সনদ", "নিয়োগপত্র", ...(small ? [] : ["নিবন্ধন সনদ (এনটিআরসিএ)"])]),
    {
      id: "social", title: "সামাজিক যোগাযোগ",
      fields: (["Facebook", "LinkedIn", "Instagram", "YouTube"] as const).map((name) => ({ key: name.toLowerCase(), label: name, kind: "url" })),
    },
    noteSection(),
  ];
}
