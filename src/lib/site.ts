// The software's own website. Change the company's details here only.
// Client components import this file, so nothing from the admin records belongs in it.

import type { InstitutionType, Status } from "@/lib/admin/data";

export const company = {
  name: "বিদ্যাসেতু", // temporary, until the real name is chosen
  tagline: "শিক্ষাপ্রতিষ্ঠানের সফটওয়্যার",
  phone: "০১৭০০-০০০০০০",
  phoneHref: "+8801700000000",
  email: "info@example.com",
  demo: true, // sample institutions, the panels open to anyone with the demo password, no search results. Set to false before real records are kept.
};

/** What anyone may see about an institution. Bills, heads' numbers and the like stay in the admin. */
export type Listed = {
  slug: string;
  name: string;
  type: InstitutionType;
  typeLabel: string;
  address: string;
  branches: string[];
  students: number;
  website: boolean;
  theme: { brand: string; accent: string };
};
export type PublicPlan = { id: string; name: string; price: number; studentLimit: number | null; features: string[] };
export type PublicData = { institutions: Listed[]; plans: PublicPlan[]; features: { id: string; label: string; madrasaOnly: boolean }[] };
export const LISTED_STATUSES: Status[] = ["active", "trial"];

export const bn = (n: number) => n.toLocaleString("bn-BD");

export const KINDS = {
  school: {
    label: "স্কুল", title: "আপনার স্কুল", brand: "#17386b", accent: "#f5b83d", site: "demo-school",
    text: "ওয়েবসাইট, হাজিরা, ফি, পরীক্ষার ফল, হোমওয়ার্ক ও নোটিশ, সব এক সফটওয়্যারে। প্রধান শিক্ষক, শিক্ষক ও শিক্ষার্থী প্রত্যেকের আলাদা প্যানেল।",
    head: "কতজন এসেছে, কত ফি উঠেছে, কোন শিক্ষক ছুটি চেয়েছেন, এক পাতায় দেখেন। শিক্ষকের দেওয়া নম্বর অনুমোদন করলে তবেই ফল প্রকাশ হয়।",
    teacher: "মোবাইল থেকেই ক্লাসের হাজিরা নেন, নম্বর দেন, হোমওয়ার্ক লেখেন ও ছুটির আবেদন দেখেন।",
    student: "রুটিন, হোমওয়ার্ক, ফল, উপস্থিতি আর বাকি ফি, শিক্ষার্থী ও অভিভাবক নিজেরাই দেখে নেন।",
  },
  kindergarten: {
    label: "কিন্ডারগার্টেন", title: "আপনার কিন্ডারগার্টেন", brand: "#0b665b", accent: "#ffa877", site: "demo-kindergarten",
    text: "ওয়েবসাইট, হাজিরা, ফি, বাড়ির কাজ ও নোটিশ, সব এক সফটওয়্যারে। ছোটদের জন্য নম্বর নেই, আছে শিশু কেমন করছে তার মূল্যায়ন।",
    head: "আজ কতজন শিশু এসেছে, কার ফি বাকি, কোন শিক্ষক ছুটি চেয়েছেন, অধ্যক্ষ এক পাতায় দেখেন।",
    teacher: "শ্রেণি শিক্ষক মোবাইল থেকেই নিজের শ্রেণির হাজিরা নেন, বাড়ির কাজ লেখেন ও ছুটির আবেদন দেখেন।",
    student: "শিশু কোন কাজ কতটা পারছে, কবে এসেছে, কত ফি বাকি, অভিভাবক ঘরে বসে দেখেন।",
  },
  madrasa: {
    label: "মাদ্রাসা", title: "আপনার মাদ্রাসা", brand: "#1d5427", accent: "#e3b34c", site: "darul-ilm",
    text: "ওয়েবসাইট, হাজিরা, ফি, ফল ও নোটিশের সঙ্গে হিফজের সবক আর দান-তহবিলের হিসাব, সব এক সফটওয়্যারে।",
    head: "উপস্থিতি, ফি, আবাসিক ছাত্র, হিফজের অগ্রগতি ও যাকাত-দানের হিসাব মুহতামিম এক পাতায় দেখেন।",
    teacher: "উস্তাদ মোবাইল থেকেই হাজিরা নেন আর প্রতিদিনের সবক, সবকী ও আমুখতা লিখে রাখেন।",
    student: "কত পারা মুখস্থ হলো, আজকের সবক কেমন হলো, কত ফি বাকি, ছাত্র ও অভিভাবক দেখে নেন।",
  },
} as const;
export type Kind = keyof typeof KINDS;

/** What each panel does, as listed on the landing page. Only what the software really has. */
export type PanelName = "head" | "teacher" | "student";
export const PANELS: Record<PanelName, (kind: Kind) => string[]> = {
  head: (kind) => [
    "শ্রেণি অনুযায়ী আজকের উপস্থিতি", "ফি আদায় ও বাকির তালিকা", "ছুটির আবেদনের সিদ্ধান্ত",
    ...(kind === "madrasa" ? ["হিফজের অগ্রগতি", "যাকাত, দান ও নির্মাণ তহবিল"] : ["পরীক্ষার রুটিন ও প্রবেশপত্র", "ক্লাস রুটিন ও শ্রেণিকক্ষ"]),
    "নোটিশ, অনুষ্ঠান ও নতুন ব্রাঞ্চ",
  ],
  teacher: (kind) => [
    "নিজের ক্লাসের হাজিরা", kind === "kindergarten" ? "শিশুর মূল্যায়ন" : "পরীক্ষা ও ক্লাস টেস্টের নম্বর",
    ...(kind === "madrasa" ? ["সবক, সবকী ও আমুখতা"] : []),
    "হোমওয়ার্ক ও জমার তারিখ", "নিজের ক্লাস রুটিন", "নিজের ছুটির আবেদন",
  ],
  student: (kind) => [
    "ক্লাস ও পরীক্ষার রুটিন", "হোমওয়ার্ক ও জমার তারিখ", kind === "kindergarten" ? "শিশুর মূল্যায়ন" : "পরীক্ষা ও ক্লাস টেস্টের ফল",
    ...(kind === "madrasa" ? ["মুখস্থের হিসাব"] : []),
    "মাসের উপস্থিতি", "বাকি ফি ও ছুটির আবেদন",
  ],
};

/** The made-up class of the roll call that visitors can try. */
type Child = { name: string; gender: "male" | "female" };
const children: Child[] = [{ name: "আরিয়ান রহমান", gender: "male" }, { name: "মাইশা ইসলাম", gender: "female" }, { name: "তাহমিদ হোসেন", gender: "male" }, { name: "রাইসা আক্তার", gender: "female" }, { name: "সিয়াম খান", gender: "male" }];
export const DAY: Record<Kind, { group: string; teacher: string; head: string; students: Child[] }> = {
  school: { group: "ষষ্ঠ শ্রেণি (ক)", teacher: "শিক্ষক হাজিরা নিচ্ছেন", head: "প্রধান শিক্ষক", students: children },
  kindergarten: { group: "নার্সারি (ক)", teacher: "শিক্ষক হাজিরা নিচ্ছেন", head: "অধ্যক্ষ", students: children },
  madrasa: { group: "হিফজ বিভাগ (বালক)", teacher: "উস্তাদ হাজিরা নিচ্ছেন", head: "মুহতামিম", students: ["আব্দুল্লাহ রহমান", "ইউসুফ ইসলাম", "হামজা হোসেন", "তালহা খান", "আনাস রহমান"].map((name) => ({ name, gender: "male" })) },
};

/** What the software has for one kind of institution only. */
export const SPECIAL: Record<Kind, { photo: string; points: string[] }> = {
  school: { photo: "/demo/lesson.jpg", points: ["জিপিএ ও মেধাক্রমসহ পরীক্ষার ফল", "পরীক্ষার রুটিন থেকে প্রবেশপত্র", "প্রধান অনুমোদন দিলে তবেই ফল প্রকাশ"] },
  kindergarten: { photo: "/demo/kg-reading.jpg", points: ["নম্বরের বদলে শিশুর মূল্যায়ন", "ছুটির পর কে নিতে আসবেন, তার তালিকা", "বাড়ির কাজ অভিভাবকের মোবাইলে"] },
  madrasa: { photo: "/demo/quran-open.jpg", points: ["প্রতিদিনের সবক, সবকী ও আমুখতা", "যাকাত, দান ও নির্মাণ তহবিলের হিসাব", "আবাসিক ও লিল্লাহ ছাত্রের তথ্য"] },
};

/** The sections in the menu, top to bottom. */
export const siteLinks = [["live", "কীভাবে কাজ করে"], ["panels", "প্যানেল"], ["plans", "প্যাকেজ\u200c"], ["institutions", "প্রতিষ্ঠান"], ["faq", "প্রশ্ন"]] as const;

export const steps = [
  { title: "আমাদের জানান", text: "প্রতিষ্ঠানের নাম, ধরন ও ব্রাঞ্চের সংখ্যা জানিয়ে ডেমো চান।" },
  { title: "আমরা সাজিয়ে দিই", text: "আপনার নাম, লোগোর রং ও ঠিকানা দিয়ে ওয়েবসাইট ও প্যানেল তৈরি করি।" },
  { title: "প্রধান কাজ শুরু করেন", text: "শিক্ষক ও শিক্ষার্থী যোগ করলেই হাজিরা, ফি ও ফলের কাজ চালু।" },
];

export const faq = [
  { q: "আমাদের তথ্য কি অন্য প্রতিষ্ঠান দেখতে পাবে?", a: "না। প্রতিটি প্রতিষ্ঠানের তথ্য আলাদা। একই প্রতিষ্ঠানের এক ব্রাঞ্চের তথ্যও আরেক ব্রাঞ্চে যায় না।" },
  { q: "পরে নতুন ব্রাঞ্চ খুলতে পারব?", a: "পারবেন। মূল ব্রাঞ্চের প্রধান নিজের প্যানেল থেকেই নতুন ব্রাঞ্চ খোলেন। প্রতিটি ব্রাঞ্চের জন্য প্যাকেজের মাসিক মূল্য আলাদা করে যোগ হয়।" },
  { q: "কম্পিউটার ছাড়া চালানো যাবে?", a: "যাবে। সব পাতা মোবাইল, ট্যাব ও কম্পিউটারে চলে, আলাদা অ্যাপ নামাতে হয় না।" },
  { q: "কলেজ বা কোচিং সেন্টারে ব্যবহার করা যাবে?", a: "কলেজ, কোচিং ও ট্রেনিং সেন্টারের জন্য কী কী লাগবে তা জানতে আমাদের সঙ্গে কথা বলুন। স্কুল, কিন্ডারগার্টেন ও মাদ্রাসার নকশা এখনই দেখতে পারেন।" },
  { q: "আমাদের শিক্ষকেরা কোথা থেকে ঢুকবেন?", a: "নিজের প্রতিষ্ঠানের ওয়েবসাইটের লগইন বোতাম থেকে। প্রতিটি প্রতিষ্ঠানের নিজস্ব ঠিকানা থাকে।" },
];
