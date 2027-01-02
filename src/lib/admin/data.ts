import type { Info } from "@/lib/panel/form";
import { demoRecord } from "./demo-record";

// Types, demo records and calculations for the super admin panel.
// The records will come from the database later; the shapes should carry over.

export const TYPES = {
  kindergarten: "কিন্ডারগার্টেন",
  school: "স্কুল",
  college: "কলেজ",
  madrasa: "মাদ্রাসা",
  coaching: "কোচিং সেন্টার",
  training: "ট্রেনিং সেন্টার",
} as const;
export type InstitutionType = keyof typeof TYPES;

export const FEATURES = {
  website: "ল্যান্ডিং পেজ",
  attendance: "উপস্থিতি",
  exams: "পরীক্ষা ও ফলাফল",
  homework: "হোমওয়ার্ক",
  fees: "ফি ব্যবস্থাপনা",
  sms: "এসএমএস",
  hifz: "হিফজের অগ্রগতি",
  funds: "দান ও তহবিল",
} as const;
export type Feature = keyof typeof FEATURES;

// Come with every plan, but only for madrasas.
const MADRASA_ONLY: Feature[] = ["hifz", "funds"];
export const featuresOf = (type?: InstitutionType) =>
  (Object.keys(FEATURES) as Feature[]).filter((f) => type === "madrasa" || !MADRASA_ONLY.includes(f));
export const planFeatures = (plan: Plan, type: InstitutionType) => (type === "madrasa" ? [...plan.features, ...MADRASA_ONLY] : plan.features);

export const STATUSES = { active: "চালু", trial: "ট্রায়াল", suspended: "বন্ধ" } as const;
export type Status = keyof typeof STATUSES;

export const METHODS = ["বিকাশ", "নগদ", "ব্যাংক", "ক্যাশ"] as const;

export type Plan = { id: string; name: string; price: number; studentLimit: number | null; features: Feature[] };

/** One branch of an institution, with its own head, staff, students and records. */
export type AdminCampus = {
  id: string;
  name: string;
  address: string;
  headName: string;
  headPhone: string;
  headGender?: "male" | "female"; // asked when a branch is added
  students: number;
  teachers: number;
  from: string; // first billed month, YYYY-MM
  until: string | null; // last billed month once closed; null while open
};

export type Institution = {
  id: string;
  slug: string;
  name: string;
  type: InstitutionType;
  address: string;
  phone: string;
  headName: string;
  headPhone: string;
  planId: string;
  status: Status;
  joined: string; // YYYY-MM-DD
  paidUntil: string | null; // last paid month, YYYY-MM; null while on trial
  campuses: AdminCampus[]; // at least one
  features: Feature[];
  info?: Info; // the rest of the record, by the keys in record.ts
  site?: boolean; // its public page is in the database
};

export type Payment = { id: string; institutionId: string; month: string; amount: number; date: string; method: string; ref?: string }; // ref: transaction or cheque number
export type Notice = { id: string; date: string; audience: InstitutionType | "all"; title: string; text: string };
export type Ticket = {
  id: string;
  institutionId: string;
  date: string;
  subject: string;
  text: string;
  resolved: boolean;
  replies: { date: string; text: string }[];
};

export type AdminData = {
  plans: Plan[];
  institutions: Institution[];
  payments: Payment[];
  notices: Notice[];
  tickets: Ticket[];
  read?: string[]; // notifications already seen
};

// The demo is frozen on this day so its numbers always add up.
export const TODAY = "2026-12-31";
export const THIS_MONTH = TODAY.slice(0, 7);

// Paths the app itself uses, so no school may take them as its address.
const RESERVED = ["pictures", "admin", "api", "login", "demo", "www", "app", "support", "help", "public"];

export function slugProblem(slug: string, institutions: Institution[]) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return "শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও মাঝে হাইফেন দিন। যেমন: abc-school";
  if (RESERVED.includes(slug)) return "এই ঠিকানাটি সফটওয়্যারের জন্য সংরক্ষিত, অন্য একটি দিন।";
  if (institutions.some((i) => i.slug === slug)) return "এই ঠিকানা আরেকটি প্রতিষ্ঠান ব্যবহার করছে।";
  return "";
}

/* ---------- Formatting ---------- */

export const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

export const num = (n: number) => n.toLocaleString("bn-BD");
export const taka = (n: number) => `৳${num(n)}`;
export const digits = (s: string) => s.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
export const monthName = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1];
export const formatMonth = (month: string) => `${monthName(month)} ${digits(month.slice(0, 4))}`;
export const formatDate = (date: string) => `${digits(String(Number(date.slice(8, 10))))} ${formatMonth(date)}`;

/* ---------- Calculations ---------- */

const monthIndex = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;

export function addMonths(month: string, n: number) {
  const i = monthIndex(month) + n;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
}

export const lastMonths = (count: number) => Array.from({ length: count }, (_, i) => addMonths(THIS_MONTH, i - count + 1));

export function monthsDue(i: Institution) {
  return i.paidUntil ? Math.max(0, monthIndex(THIS_MONTH) - monthIndex(i.paidUntil)) : 0;
}

export const studentsIn = (i: Institution) => i.campuses.reduce((sum, c) => sum + c.students, 0);
export const teachersIn = (i: Institution) => i.campuses.reduce((sum, c) => sum + c.teachers, 0);

// The plan's price is per campus, so a month costs one price for each campus open in it.
export const campusesBilled = (i: Institution, month: string) => i.campuses.filter((c) => c.from <= month && (!c.until || month <= c.until)).length;
export const billFor = (i: Institution, month: string, price: number) => campusesBilled(i, month) * price;
export const dueAmount = (i: Institution, price: number) =>
  Array.from({ length: monthsDue(i) }, (_, n) => billFor(i, addMonths(i.paidUntil!, n + 1), price)).reduce((a, b) => a + b, 0);

/** The month the next payment will cover. */
export const nextMonth = (i: Institution) => (i.paidUntil ? addMonths(i.paidUntil, 1) : THIS_MONTH);

export const incomeIn = (payments: Payment[], month: string) =>
  payments.filter((p) => p.date.startsWith(month)).reduce((sum, p) => sum + p.amount, 0);

/* ---------- Demo records ---------- */

const plans: Plan[] = [
  { id: "basic", name: "বেসিক", price: 1500, studentLimit: 200, features: ["website", "attendance", "fees"] },
  { id: "standard", name: "স্ট্যান্ডার্ড", price: 3000, studentLimit: 600, features: ["website", "attendance", "exams", "homework", "fees"] },
  { id: "premium", name: "প্রিমিয়াম", price: 6000, studentLimit: null, features: ["website", "attendance", "exams", "homework", "fees", "sms"] },
];

type Row = [slug: string, name: string, type: InstitutionType, address: string, head: string, plan: string, status: Status, joined: string, paidUntil: string | null, students: number, teachers: number];

const rows: Row[] = [
  ["demo-school", "আলোকধারা মডেল স্কুল", "school", "মিরপুর ১০, ঢাকা", "রেহানা পারভীন", "premium", "active", "2026-03-12", "2026-12", 850, 42],
  ["demo-kindergarten", "রঙিন পাখি কিন্ডারগার্টেন", "kindergarten", "ধানমন্ডি, ঢাকা", "ফারজানা ইসলাম", "basic", "active", "2026-05-04", "2026-12", 120, 14],
  ["nobodoy-school", "নবোদয় উচ্চ বিদ্যালয়", "school", "কুমিল্লা সদর", "আব্দুল করিম", "standard", "active", "2026-06-18", "2026-10", 540, 26],
  ["medha-coaching", "মেধা কোচিং সেন্টার", "coaching", "ফার্মগেট, ঢাকা", "সাইফুল ইসলাম", "standard", "active", "2026-07-02", "2026-12", 310, 12],
  ["darul-ilm", "দারুল ইলম মাদ্রাসা", "madrasa", "পাঁচলাইশ, চট্টগ্রাম", "মাওলানা ইউসুফ আলী", "standard", "active", "2026-08-09", "2026-11", 420, 21],
  ["shapla-kg", "শাপলা কিন্ডারগার্টেন", "kindergarten", "উত্তরা, ঢাকা", "নাজমা বেগম", "basic", "suspended", "2026-06-01", "2026-08", 95, 9],
  ["padma-college", "পদ্মা সিটি কলেজ", "college", "রাজশাহী সদর", "ড. কামরুল হাসান", "premium", "active", "2026-09-15", "2026-12", 1150, 58],
  ["skill-hub", "স্কিল হাব ট্রেনিং সেন্টার", "training", "জিন্দাবাজার, সিলেট", "তানিয়া রহমান", "basic", "active", "2026-10-11", "2026-12", 140, 7],
  ["shishu-kanon", "শিশু কানন স্কুল", "school", "খুলনা সদর", "শফিকুর রহমান", "standard", "trial", "2026-12-20", null, 60, 8],
];

// Institutions with more than one campus. The first entry is the original one,
// which keeps the student and teacher counts from its row above.
type CampusRow = [id: string, name: string, address: string, head: string, students?: number, teachers?: number, from?: string];
const campusRows: Record<string, CampusRow[]> = {
  "demo-school": [["mirpur", "মিরপুর ব্রাঞ্চ", "মিরপুর ১০, ঢাকা", "রেহানা পারভীন"], ["uttara", "উত্তরা ব্রাঞ্চ", "উত্তরা সেক্টর ৭, ঢাকা", "মনিরুজ্জামান খান", 320, 16, "2026-09"]],
  "demo-kindergarten": [["dhanmondi", "ধানমন্ডি ব্রাঞ্চ", "ধানমন্ডি, ঢাকা", "ফারজানা ইসলাম"], ["banani", "বনানী ব্রাঞ্চ", "বনানী, ঢাকা", "শাহনাজ পারভীন", 75, 9, "2026-10"]],
  "darul-ilm": [["panchlaish", "পাঁচলাইশ ব্রাঞ্চ", "পাঁচলাইশ, চট্টগ্রাম", "মাওলানা ইউসুফ আলী"], ["halishahar", "হালিশহর ব্রাঞ্চ", "হালিশহর, চট্টগ্রাম", "মাওলানা জাকারিয়া হোসেন", 180, 12, "2026-10"]],
};

const institutions: Institution[] = rows.map(([slug, name, type, address, headName, planId, status, joined, paidUntil, students, teachers], i) => ({
  id: slug, slug, name, type, address, headName, planId, status, joined, paidUntil,
  campuses: (campusRows[slug] ?? [["main", "মূল ব্রাঞ্চ", address, headName] as CampusRow]).map(([cid, cname, caddress, chead, cstudents, cteachers, from], c) => ({
    id: cid, name: cname, address: caddress, headName: chead, headPhone: `01800-0000${10 + i + c * 50}`,
    students: cstudents ?? students, teachers: cteachers ?? teachers, from: from ?? joined.slice(0, 7), until: null,
  })),
  phone: `01700-0000${10 + i}`,
  headPhone: `01800-0000${10 + i}`,
  features: planFeatures(plans.find((p) => p.id === planId)!, type),
  info: demoRecord(slug, type, i, joined, students, teachers, METHODS[i % METHODS.length]),
}));

// One payment per month from joining until paidUntil, so income and dues agree.
const payments: Payment[] = institutions
  .flatMap((inst, n) => {
    if (!inst.paidUntil) return [];
    const first = inst.joined.slice(0, 7);
    const count = monthIndex(inst.paidUntil) - monthIndex(first) + 1;
    return Array.from({ length: count }, (_, i) => {
      const month = addMonths(first, i);
      return {
        id: `${inst.id}-${month}`,
        institutionId: inst.id,
        month,
        amount: billFor(inst, month, plans.find((p) => p.id === inst.planId)!.price),
        date: i === 0 ? inst.joined : `${month}-${String(3 + n).padStart(2, "0")}`,
        method: METHODS[n % METHODS.length] as string,
      };
    });
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export const demoData: AdminData = {
  plans,
  institutions,
  payments,
  notices: [
    { id: "n1", date: "2026-12-28", audience: "all", title: "নতুন শিক্ষাবর্ষের প্রস্তুতি", text: "১ জানুয়ারির আগে নতুন সেশন ও শ্রেণির তালিকা ঠিক করে নিন।" },
    { id: "n2", date: "2026-12-15", audience: "kindergarten", title: "মূল্যায়ন কার্ডের নতুন নকশা", text: "নম্বরের বদলে মন্তব্যভিত্তিক মূল্যায়ন কার্ড ব্যবহার করা যাবে।" },
  ],
  tickets: [
    { id: "t1", institutionId: "nobodoy-school", date: "2026-12-30", subject: "শিক্ষকের লগইন সমস্যা", text: "দুইজন শিক্ষক পাসওয়ার্ড ভুলে গেছেন, নতুন করে দেওয়া দরকার।", resolved: false, replies: [] },
    { id: "t2", institutionId: "padma-college", date: "2026-12-29", subject: "বিভাগ অনুযায়ী বিষয় যোগ", text: "বিজ্ঞান ও মানবিক বিভাগের জন্য আলাদা বিষয় কীভাবে যোগ করব?", resolved: false, replies: [] },
    { id: "t3", institutionId: "demo-kindergarten", date: "2026-12-21", subject: "লোগো বদলানো", text: "আমাদের নতুন লোগো ওয়েবসাইটে দিতে চাই।", resolved: true, replies: [{ date: "2026-12-22", text: "লোগো বদলে দেওয়া হয়েছে, দেখে জানাবেন।" }] },
  ],
};
