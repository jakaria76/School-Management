import { NID, noteSection, papersSection, type Field, type Info, type Section } from "@/lib/panel/form";
import { getSchool } from "@/lib/schools";
import type { Institution, InstitutionType } from "./data";
import { siteSteps } from "./site-fields";

// Everything the company keeps on an institution. These steps drive the opening form,
// the institution's page and its printed copy.

export const DISTRICTS: [division: string, districts: string[]][] = [
  ["ঢাকা বিভাগ", ["ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "নরসিংদী", "মানিকগঞ্জ", "মুন্সিগঞ্জ", "টাঙ্গাইল", "কিশোরগঞ্জ", "ফরিদপুর", "গোপালগঞ্জ", "মাদারীপুর", "রাজবাড়ী", "শরীয়তপুর"]],
  ["চট্টগ্রাম বিভাগ", ["চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ব্রাহ্মণবাড়িয়া", "চাঁদপুর", "নোয়াখালী", "ফেনী", "লক্ষ্মীপুর", "রাঙামাটি", "খাগড়াছড়ি", "বান্দরবান"]],
  ["রাজশাহী বিভাগ", ["রাজশাহী", "নাটোর", "নওগাঁ", "চাঁপাইনবাবগঞ্জ", "পাবনা", "সিরাজগঞ্জ", "বগুড়া", "জয়পুরহাট"]],
  ["খুলনা বিভাগ", ["খুলনা", "যশোর", "সাতক্ষীরা", "বাগেরহাট", "ঝিনাইদহ", "মাগুরা", "নড়াইল", "কুষ্টিয়া", "চুয়াডাঙ্গা", "মেহেরপুর"]],
  ["বরিশাল বিভাগ", ["বরিশাল", "ভোলা", "পটুয়াখালী", "পিরোজপুর", "বরগুনা", "ঝালকাঠি"]],
  ["সিলেট বিভাগ", ["সিলেট", "মৌলভীবাজার", "হবিগঞ্জ", "সুনামগঞ্জ"]],
  ["রংপুর বিভাগ", ["রংপুর", "দিনাজপুর", "ঠাকুরগাঁও", "পঞ্চগড়", "নীলফামারী", "লালমনিরহাট", "কুড়িগ্রাম", "গাইবান্ধা"]],
  ["ময়মনসিংহ বিভাগ", ["ময়মনসিংহ", "জামালপুর", "শেরপুর", "নেত্রকোণা"]],
];

const BOARDS = ["ঢাকা", "চট্টগ্রাম", "রাজশাহী", "কুমিল্লা", "যশোর", "বরিশাল", "সিলেট", "দিনাজপুর", "ময়মনসিংহ"].map((b) => `${b} শিক্ষা বোর্ড`);
const EARLY = ["প্লে", "নার্সারি", "কেজি"];
const PRIMARY = ["প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম"];
const SECONDARY = ["ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম", "দশম"];
const HIGHER = ["একাদশ", "দ্বাদশ"];
const CLASSES: Record<InstitutionType, string[]> = {
  kindergarten: [...EARLY, ...PRIMARY],
  school: [...EARLY, ...PRIMARY, ...SECONDARY],
  college: [...HIGHER, "স্নাতক (পাস)", "স্নাতক (সম্মান)", "স্নাতকোত্তর"],
  madrasa: ["নূরানি", "নাজেরা", "হিফজ", "ইবতেদায়ি", "দাখিল", "আলিম", "ফাজিল", "কামিল", "কিতাব বিভাগ", "দাওরায়ে হাদিস"],
  coaching: [...SECONDARY, ...HIGHER, "বিশ্ববিদ্যালয় ভর্তি", "চাকরির প্রস্তুতি"],
  training: ["কম্পিউটার", "গ্রাফিক ডিজাইন", "ওয়েব ডেভেলপমেন্ট", "ফ্রিল্যান্সিং", "ভাষা শিক্ষা", "কারিগরি ট্রেড", "অন্যান্য কোর্স"],
};
const HEADS: Record<InstitutionType, string> = { kindergarten: "অধ্যক্ষ", school: "প্রধান শিক্ষক", college: "অধ্যক্ষ", madrasa: "মুহতামিম", coaching: "পরিচালক", training: "পরিচালক" };
export const headTitle = (type: InstitutionType) => HEADS[type];

export type Step = { id: string; title: string; text: string; site?: boolean; sections: Section[] }; // site: for the public page

const made: Partial<Record<InstitutionType, Step[]>> = {};
/** slug: of an institution that exists. The demo pages are written in lib/schools.ts, so nothing is asked about them. */
export function institutionSteps(type: InstitutionType, slug = ""): Step[] {
  const steps = (made[type] ??= stepsFor(type));
  return getSchool(slug) ? steps.filter((s) => !s.site) : steps;
}
function stepsFor(type: InstitutionType): Step[] {
  const business = type === "coaching" || type === "training";
  const madrasa = type === "madrasa";
  const small = type === "kindergarten";
  const code = { kind: "digits", pattern: "[0-9০-৯]{3,12}" } as const;

  const approval: Field[] = business ? [
    { key: "trade", label: "ট্রেড লাইসেন্স নম্বর", wanted: true },
    { key: "tradeUntil", label: "লাইসেন্সের মেয়াদ কোন অর্থবছর পর্যন্ত", hint: "যেমন ২০২৬-২০২৭" },
    ...(type === "training" ? [{ key: "bteb", label: "কারিগরি বোর্ডের কোড", ...code } as Field] : []),
  ] : [
    { key: "eiin", label: "ইআইআইএন (EIIN)", kind: "digits", pattern: "[0-9০-৯]{6}", hint: "৬ সংখ্যা", wanted: !small && !madrasa },
    { key: "board", label: "শিক্ষা বোর্ড", kind: "select", options: madrasa ? ["মাদ্রাসা শিক্ষা বোর্ড", "বেফাকুল মাদারিস", "অন্য কওমি বোর্ড", "বোর্ডের অধীনে নয়"] : [...BOARDS, ...(small ? ["বোর্ডের অধীনে নয়"] : [])], wanted: !small },
    { key: "code", label: "বোর্ডের দেওয়া প্রতিষ্ঠান কোড", ...code },
    { key: "regNo", label: small ? "প্রাথমিক শিক্ষা অধিদপ্তরের নিবন্ধন নম্বর" : "স্বীকৃতি বা নিবন্ধন নম্বর", wanted: small || madrasa },
    { key: "regDate", label: "স্বীকৃতির তারিখ", kind: "date" },
    ...(small ? [] : [{ key: "mpo", label: "এমপিও কোড", ...code } as Field]),
  ];

  return [
    {
      id: "identity", title: "পরিচয়", text: "নাম, ধরন ও লোগো",
      sections: [{
        id: "basic", title: "প্রতিষ্ঠানের পরিচয়",
        fields: [
          { key: "name", label: "প্রতিষ্ঠানের নাম (বাংলায়)", required: true, wide: true },
          { key: "nameEn", label: "প্রতিষ্ঠানের নাম (ইংরেজিতে)", required: true, wide: true, hint: "সনদ ও রসিদে যেমন থাকবে" },
          { key: "founded", label: "প্রতিষ্ঠার বছর", kind: "digits", pattern: "[0-9০-৯]{4}", hint: "৪ সংখ্যা", wanted: true },
          { key: "owner", label: "মালিকানা", kind: "select", options: business || small ? ["ব্যক্তি মালিকানা", "অংশীদারি", "কোম্পানি", "ট্রাস্ট বা ফাউন্ডেশন"] : ["সরকারি", "এমপিওভুক্ত", "বেসরকারি", "ট্রাস্ট বা ফাউন্ডেশন"], wanted: true },
          { key: "forWhom", label: "কাদের জন্য", kind: "select", options: ["ছেলে ও মেয়ে", "শুধু ছেলে", "শুধু মেয়ে"], wanted: true },
          { key: "medium", label: "পড়ানোর ভাষা", kind: "select", options: madrasa ? ["আরবি ও বাংলা", "বাংলা", "আরবি"] : ["বাংলা", "ইংরেজি ভার্সন", "ইংলিশ মিডিয়াম", "বাংলা ও ইংরেজি"] },
          { key: "motto", label: "নীতিবাক্য", hint: "ওয়েবসাইটে নামের নিচে থাকবে" },
          { key: "logoPhoto", label: "লোগো", kind: "photo", whole: true, wanted: true },
        ],
      }],
    },
    {
      id: "approval", title: "অনুমোদন ও কাগজ", text: business ? "লাইসেন্স ও জমা কাগজ" : "বোর্ড, নিবন্ধন ও জমা কাগজ",
      sections: [
        { id: "approval", title: business ? "লাইসেন্সের তথ্য" : "সরকারি অনুমোদন", fields: [...approval, { key: "tin", label: "টিআইএন", kind: "digits", pattern: "[0-9০-৯]{12}", hint: "১২ সংখ্যা, থাকলে" }, { key: "bin", label: "ভ্যাট নিবন্ধন (বিআইএন)", kind: "digits", pattern: "[0-9০-৯]{9,13}", hint: "থাকলে" }] },
        papersSection(papersFor(type)),
      ],
    },
    {
      id: "contact", title: "ঠিকানা ও যোগাযোগ", text: "অবস্থান, ফোন ও ইমেইল",
      sections: [
        {
          id: "place", title: "ঠিকানা", half: true,
          fields: [
            { key: "address", label: "পুরো ঠিকানা", required: true, wide: true, hint: "বাড়ি, রোড, এলাকা, জেলা" },
            { key: "district", label: "জেলা", kind: "select", groups: DISTRICTS, required: true },
            { key: "upazila", label: "উপজেলা বা থানা", required: true },
            { key: "postcode", label: "পোস্ট কোড", kind: "digits", pattern: "[0-9০-৯]{4}", hint: "৪ সংখ্যা" },
            { key: "map", label: "গুগল ম্যাপের লিংক", kind: "url" },
          ],
        },
        {
          id: "office", title: "অফিসের যোগাযোগ", half: true,
          fields: [
            { key: "phone", label: "অফিসের ফোন", kind: "phone", required: true },
            { key: "phone2", label: "বিকল্প ফোন", kind: "phone" },
            { key: "email", label: "অফিসের ইমেইল", kind: "email", wanted: true },
            { key: "whatsapp", label: "হোয়াটসঅ্যাপ", kind: "phone" },
            { key: "facebook", label: "ফেসবুক পেজ", kind: "url" },
            { key: "oldSite", label: "আগের ওয়েবসাইট", kind: "url" },
          ],
        },
      ],
    },
    {
      id: "people", title: "দায়িত্বপ্রাপ্ত ব্যক্তি", text: "প্রধান, সফটওয়্যার প্রতিনিধি ও কমিটি",
      sections: [
        {
          id: "head", title: "প্রতিষ্ঠানের প্রধান", note: "প্রধানের মোবাইল নম্বরটিই তাঁর লগইন নম্বর হবে, তাই এটি আর কারও নামে থাকতে পারবে না।",
          fields: [
            { key: "headName", label: "নাম", required: true },
            { key: "headRole", label: "পদবি", required: true },
            { key: "headGender", label: "পুরুষ বা মহিলা", kind: "select", options: ["পুরুষ", "মহিলা"], required: true },
            { key: "headPhone", label: "মোবাইল (লগইনের জন্য)", kind: "phone", required: true },
            { key: "headEmail", label: "ইমেইল", kind: "email" },
            { key: "headNid", label: "এনআইডি নম্বর", ...NID, wanted: true },
            { key: "headPhoto", label: "ছবি", kind: "photo" },
          ],
        },
        {
          id: "operator", title: "সফটওয়্যার দেখাশোনা করবেন", half: true, note: "রোজকার কাজে ও সমস্যায় আমরা যাঁর সঙ্গে কথা বলব।",
          fields: [
            { key: "opName", label: "নাম", wanted: true },
            { key: "opRole", label: "পদবি", hint: "যেমন অফিস সহকারী, আইসিটি শিক্ষক" },
            { key: "opPhone", label: "মোবাইল", kind: "phone", wanted: true },
            { key: "opEmail", label: "ইমেইল", kind: "email" },
          ],
        },
        {
          id: "chair", title: business ? "মালিক বা পরিচালক" : "কমিটির সভাপতি", half: true, note: "চুক্তি ও বড় সিদ্ধান্তের জন্য।",
          fields: [
            { key: "chairName", label: "নাম" },
            { key: "chairPhone", label: "মোবাইল", kind: "phone" },
            { key: "chairEmail", label: "ইমেইল", kind: "email" },
          ],
        },
      ],
    },
    {
      id: "study", title: "শিক্ষা কার্যক্রম", text: "শ্রেণি, শিফট ও সংখ্যা",
      sections: [
        { id: "classes", title: type === "training" ? "যেসব কোর্স চলে" : madrasa ? "যেসব বিভাগ চলে" : "যেসব শ্রেণি চলে", fields: [{ key: "classes", label: "শ্রেণি", kind: "checks", options: CLASSES[type] }] },
        ...(type === "school" || type === "college" ? [{ id: "groups", title: "নবম শ্রেণি থেকে যেসব বিভাগ আছে", fields: [{ key: "groups", label: "বিভাগ", kind: "checks", options: ["বিজ্ঞান", "মানবিক", "ব্যবসায় শিক্ষা", "কারিগরি"] }] } as Section] : []),
        {
          id: "running", title: "যেভাবে চলে",
          fields: [
            { key: "session", label: "শিক্ষাবর্ষ", kind: "select", options: ["জানুয়ারি থেকে ডিসেম্বর", "জুলাই থেকে জুন", ...(madrasa ? ["শাওয়াল থেকে শাবান"] : []), ...(business ? ["কোর্স অনুযায়ী"] : [])], wanted: true },
            { key: "shift", label: "শিফট", kind: "select", options: ["এক শিফট", "প্রভাতি ও দিবা", ...(business ? ["সকাল, বিকাল ও সন্ধ্যা"] : [])], wanted: true },
            { key: "weekend", label: "সাপ্তাহিক ছুটি", kind: "select", options: ["শুক্র ও শনিবার", "শুধু শুক্রবার"], wanted: true },
            ...(business ? [] : [{ key: "hostel", label: "আবাসিক ব্যবস্থা", kind: "select", options: ["নেই", "আছে"] } as Field]),
            { key: "expectStudents", label: "আনুমানিক শিক্ষার্থী", kind: "number", max: 100000, wanted: true },
            { key: "expectTeachers", label: "আনুমানিক শিক্ষক", kind: "number", max: 5000, wanted: true },
            { key: "expectStaff", label: "অন্যান্য কর্মচারী", kind: "number", min: 0, max: 5000 },
            { key: "oldData", label: "আগের তথ্য এখন কোথায়", kind: "select", options: ["কাগজের খাতায়", "এক্সেল ফাইলে", "অন্য সফটওয়্যারে", "আগের তথ্য নেই"] },
          ],
        },
      ],
    },
    ...siteSteps(type, CLASSES[type]),
    {
      id: "deal", title: "প্যাকেজ ও চুক্তি", text: "প্যাকেজ, বিল ও চুক্তি",
      sections: [
        {
          id: "bill", title: "বিল ও চুক্তি",
          fields: [
            { key: "billName", label: "বিল যাঁর কাছে যাবে", wanted: true },
            { key: "billPhone", label: "তাঁর মোবাইল", kind: "phone", wanted: true },
            { key: "billEmail", label: "বিলের ইমেইল", kind: "email" },
            { key: "billBy", label: "যেভাবে টাকা দেবেন", kind: "select", options: ["বিকাশ", "নগদ", "ব্যাংক", "ক্যাশ"] },
            { key: "contractNo", label: "চুক্তিপত্রের নম্বর" },
            { key: "contractDate", label: "চুক্তির তারিখ", kind: "date", wanted: true },
            { key: "source", label: "আমাদের খোঁজ যেভাবে পেয়েছেন", kind: "select", options: ["পরিচিত কেউ বলেছেন", "ফেসবুক", "ওয়েবসাইট", "আমাদের প্রতিনিধি", "অন্যভাবে"] },
          ],
        },
        noteSection(),
      ],
    },
  ];
}

export const papersFor = (type: InstitutionType) =>
  type === "coaching" || type === "training"
    ? ["ট্রেড লাইসেন্সের কপি", "মালিকের এনআইডির কপি", "স্বাক্ষর করা চুক্তিপত্র", "লোগোর ফাইল"]
    : ["স্বীকৃতি বা নিবন্ধনের কপি", "প্রধানের এনআইডির কপি", "প্রধানের নিয়োগপত্র", "কমিটির অনুমোদনপত্র", "স্বাক্ষর করা চুক্তিপত্র", "লোগোর ফাইল"];

// Kept on the institution itself, as other pages use them; every other answer is in info.
const OWN = ["name", "address", "phone", "headName", "headPhone"] as const;
/** All the answers about an institution in one list. */
export const recordOf = (i: Institution): Info => ({ headRole: headTitle(i.type), ...i.info, ...Object.fromEntries(OWN.map((k) => [k, i[k]])) });
export function splitRecord(all: Info) {
  const own = Object.fromEntries(OWN.map((k) => [k, all[k] ?? ""])) as Record<(typeof OWN)[number], string>;
  return { ...own, info: Object.fromEntries(Object.entries(all).filter(([k]) => !(OWN as readonly string[]).includes(k))) };
}

/** How much of what matters is filled in, and what is not, by step. */
export function progressOf(i: Institution) {
  const record = recordOf(i);
  const fields = institutionSteps(i.type, i.slug).flatMap((step) => step.sections.flatMap((s) => s.fields.filter((f) => f.required || f.wanted || f.key === "classes").map((f) => ({ ...f, step, section: s }))));
  const missing = fields.filter((f) => !record[f.key]);
  return { percent: Math.round(((fields.length - missing.length) / fields.length) * 100), missing };
}
