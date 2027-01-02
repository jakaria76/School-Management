// What the long forms (student admission, teacher record) are made of. One list of sections
// drives the form, the person's page and its printed copy.

export type Info = Record<string, string>; // answers by field key; unanswered ones are left out
export type Field = {
  key: string;
  label: string;
  kind?: "text" | "date" | "phone" | "number" | "digits" | "select" | "photo" | "area" | "checks" | "email" | "url" | "colours" | "rows";
  options?: string[];
  groups?: [string, string[]][]; // options of a long select, under headings
  required?: boolean;
  hint?: string;
  pattern?: string; // for digits
  min?: number; // for number
  max?: number; // for number; for area the most letters; for rows the most rows
  future?: boolean; // a date that may lie ahead
  columns?: Field[]; // for rows: what each row asks
  add?: string; // for rows: the button's words
  large?: boolean; // a picture shown big, so kept big
  wide?: boolean;
  whole?: boolean; // a picture kept uncut, such as a logo
  wanted?: boolean; // may be left for later, but the record is not complete without it
};
export type Section = { id: string; title: string; note?: string; half?: boolean; fields: Field[]; sample?: Info }; // sample: words to start from

/** One line of a list answer, such as a teacher or a notice. The list is kept as JSON. */
export type Row = Record<string, string>;
export function rowsOf(answer?: string): Row[] {
  try {
    const list = JSON.parse(answer || "[]");
    return Array.isArray(list) ? list.filter((r) => r && typeof r === "object") : [];
  } catch {
    return [];
  }
}

export const CHECK_BREAK = " | "; // between the ticked options of one answer

export const NID = { kind: "digits", pattern: "[0-9০-৯]{10}|[0-9০-৯]{13}|[0-9০-৯]{17}", hint: "১০, ১৩ বা ১৭ সংখ্যা" } as const;
export const RELIGION: Field = { key: "religion", label: "ধর্ম", kind: "select", options: ["ইসলাম", "হিন্দু", "বৌদ্ধ", "খ্রিস্টান", "অন্যান্য"] };

export const addressSection = (sameAddress: boolean): Section => ({
  id: "address", title: "ঠিকানা", half: true,
  fields: [
    { key: "address", label: "বর্তমান ঠিকানা", required: true, wide: true, hint: "বাসা, রোড, থানা, জেলা" },
    ...(sameAddress ? [] : [{ key: "homeAddress", label: "স্থায়ী ঠিকানা", required: true, wide: true, hint: "গ্রাম, ডাকঘর, উপজেলা, জেলা" }]),
  ],
});

export const healthSection = (careHint: string): Section => ({
  id: "health", title: "স্বাস্থ্য", half: true,
  fields: [
    { key: "blood", label: "রক্তের গ্রুপ", kind: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
    { key: "height", label: "উচ্চতা (সেমি)", kind: "number", max: 250 },
    { key: "weight", label: "ওজন (কেজি)", kind: "number", max: 200 },
    { key: "care", label: "অসুখ, অ্যালার্জি বা বিশেষ যত্ন", wide: true, hint: careHint },
  ],
});

/** Where money is sent: a mobile wallet or a bank account. */
export const moneySection = (title: string, payBy: string): Section => ({
  id: "money", title, half: true,
  fields: [
    { key: "payBy", label: "মাধ্যম", kind: "select", options: ["বিকাশ", "নগদ", "রকেট", "ব্যাংক"] },
    ...(payBy ? [
      { key: "payAccount", label: payBy === "ব্যাংক" ? "হিসাব নম্বর" : `${payBy} নম্বর`, kind: payBy === "ব্যাংক" ? "digits" : "phone", required: true },
      { key: "payHolder", label: "হিসাবধারীর নাম", required: true },
      ...(payBy === "ব্যাংক" ? [{ key: "payBank", label: "ব্যাংক ও শাখার নাম", required: true }] : []),
    ] as Field[] : []),
  ],
});

export const papersSection = (options: string[], half = false): Section => ({
  id: "papers", title: "যেসব কাগজ জমা হয়েছে", half,
  fields: [{ key: "papers", label: "যেসব কাগজ জমা হয়েছে", kind: "checks", wide: true, options }],
});

export const noteSection = (half = false): Section => ({ id: "other", title: "অন্যান্য তথ্য", half, fields: [{ key: "note", label: "আর কিছু জানানোর থাকলে লিখুন", kind: "area", wide: true }] });
