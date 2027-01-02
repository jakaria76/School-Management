import { CHECK_BREAK, rowsOf, type Field, type Info, type Row, type Section } from "@/lib/panel/form";
import { getSchool, type School } from "@/lib/schools";
import type { InstitutionType } from "./data";

// What the form asks for an institution's public page. lib/site-page.ts makes the page from the answers.

export const COLOURS: [name: string, brand: string, accent: string][] = [
  ["গাঢ় নীল", "#17386b", "#f5b83d"],
  ["সবুজ নীল", "#0b665b", "#ffa877"],
  ["সবুজ", "#1d5427", "#e3b34c"],
  ["মেরুন", "#6b2433", "#f0b98d"],
  ["খয়েরি", "#7a4310", "#f7c873"],
  ["ধূসর নীল", "#3d4a5c", "#9fd3c7"],
  ["বেগুনি", "#4b2e83", "#f5c451"],
  ["লাল", "#8f1d1d", "#ffd166"],
];
const USUAL: Record<InstitutionType, string> = { school: "গাঢ় নীল", kindergarten: "সবুজ নীল", madrasa: "সবুজ", college: "মেরুন", coaching: "খয়েরি", training: "ধূসর নীল" };
export function colourOf(type: InstitutionType, name?: string) {
  const [, brand, accent] = COLOURS.find(([n]) => n === name) ?? COLOURS.find(([n]) => n === USUAL[type])!;
  return { brand, accent };
}

// The words of a choice, and what the page calls it.
export const CARE_ICONS = { "ছুটি ও নিরাপত্তা": "pickup", "দেখাশোনা": "staff", "খাবার": "food", "অভিভাবকের সঙ্গে যোগাযোগ": "talk", "থাকার জায়গা": "bed" } as const;
export const CLUB_ICONS = { "বিতর্ক": "debate", "বিজ্ঞান": "science", "গান ও আবৃত্তি": "music", "আঁকা ও অন্যান্য": "art" } as const;
const YEAR = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
export const EXAM = "পরীক্ষার মাস";
export const OPEN = "চলছে";
export const SHOWN = "থাকবে";

const keyOf = <T extends Record<string, string>>(icons: T, icon?: string) => Object.keys(icons).find((k) => icons[k] === icon) ?? "";
const lines = (list: string[]) => list.join("\n");
const rows = (list: Omit<Row, "id">[]) => JSON.stringify(list);

/** The words of a demo page as answers, for an admin to start from. */
function wordsOf(s: School): Info {
  return {
    headline: s.hero.title, intro: s.hero.text,
    aboutTitle: s.about.title, about: lines(s.about.paragraphs).replace("২০০৮ সালে ", ""), aboutPoints: rows(s.about.points.map((text) => ({ text }))),
    headMessage: lines(s.head.message),
    levels: rows(s.levels.map(({ name, range, text, subjects }) => ({ name, range, text, subjects }))),
    day: rows(s.day.map(({ time, title, text }) => ({ time, title, text }))),
    facilities: rows(s.facilities.map(({ title, text, image }) => ({ title, text, photo: image }))),
    clubs: rows(s.clubs.map((c) => ({ name: c.name, when: c.when, icon: keyOf(CLUB_ICONS, c.icon) }))),
    year: rows((s.year ?? []).map((m) => ({ month: m.month, title: m.title, exam: m.exam ? EXAM : "" }))),
    care: rows((s.care ?? []).map((c) => ({ icon: keyOf(CARE_ICONS, c.icon), title: c.title, text: c.text }))),
    bag: rows((s.bag ?? []).map((text) => ({ text }))),
    hifzText: s.hifz?.text ?? "", hifz: rows(s.hifz?.stages ?? []),
    fundText: s.donation?.text ?? "", funds: rows(s.donation?.funds ?? []),
    admitNote: s.admission.note, admitSteps: rows(s.admission.steps),
    faq: rows(s.faq), hours: s.contact.hours,
  };
}

const LEVELS: Partial<Record<InstitutionType, Omit<Row, "id">[]>> = {
  college: [
    { name: "বিজ্ঞান বিভাগ", from: "একাদশ", to: "দ্বাদশ", text: "ব্যবহারিক ক্লাসসহ নিয়মিত পাঠদান ও মডেল টেস্ট।", subjects: "পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান, উচ্চতর গণিত" },
    { name: "মানবিক বিভাগ", from: "একাদশ", to: "দ্বাদশ", text: "ভাষা, সমাজ ও ইতিহাস বোঝার ভিত তৈরি।", subjects: "ইতিহাস, অর্থনীতি, পৌরনীতি, যুক্তিবিদ্যা" },
    { name: "ব্যবসায় শিক্ষা বিভাগ", from: "একাদশ", to: "দ্বাদশ", text: "হিসাব ও ব্যবস্থাপনার বাস্তব উদাহরণ দিয়ে পড়ানো।", subjects: "হিসাববিজ্ঞান, ব্যবস্থাপনা, ফিন্যান্স" },
  ],
  coaching: [
    { name: "একাডেমিক ব্যাচ", range: "ষষ্ঠ থেকে দশম", text: "স্কুলের পড়ার সঙ্গে মিলিয়ে ক্লাস ও সাপ্তাহিক পরীক্ষা।", subjects: "গণিত, ইংরেজি, বিজ্ঞান" },
    { name: "এইচএসসি ব্যাচ", range: "একাদশ ও দ্বাদশ", text: "অধ্যায় ধরে ক্লাস, সমস্যা সমাধান ও মডেল টেস্ট।", subjects: "পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত" },
  ],
  training: [
    { name: "কম্পিউটার অফিস অ্যাপ্লিকেশন", range: "৩ মাস", text: "অফিসের কাজে যা লাগে, হাতে-কলমে শেখানো।", subjects: "ওয়ার্ড, এক্সেল, পাওয়ারপয়েন্ট, ইন্টারনেট" },
    { name: "গ্রাফিক ডিজাইন", range: "৬ মাস", text: "নিজের কাজের পোর্টফোলিও বানিয়ে কোর্স শেষ।", subjects: "ফটোশপ, ইলাস্ট্রেটর, লোগো ডিজাইন" },
  ],
};
const DEMO: Partial<Record<InstitutionType, string>> = { kindergarten: "demo-kindergarten", madrasa: "darul-ilm" };
/** Classes of the demo school's four levels, in the form's own words. */
const SPANS = [["প্লে", "কেজি"], ["প্রথম", "পঞ্চম"], ["ষষ্ঠ", "অষ্টম"], ["নবম", "দশম"]];
function sampleOf(type: InstitutionType): Info {
  const all = wordsOf(getSchool(DEMO[type] ?? "demo-school")!);
  if (type === "school") return { ...all, levels: rows(rowsOf(all.levels).map(({ name, text, subjects }, i) => ({ name, text, subjects, from: SPANS[i][0], to: SPANS[i][1] }))) };
  if (!LEVELS[type]) return all;
  // Words about small children do not fit these, so they get fewer.
  const fit = ["admitNote", "admitSteps", "hours", ...(type === "college" ? ["facilities", "clubs", "year"] : [])];
  return { ...Object.fromEntries(fit.map((k) => [k, all[k]])), levels: rows(LEVELS[type]!) };
}

const area = (key: string, label: string, more: Partial<Field> = {}): Field => ({ key, label, kind: "area", max: 1500, ...more });
const list = (key: string, label: string, add: string, columns: Field[], more: Partial<Field> = {}): Field => ({ key, label, kind: "rows", add, columns, max: 12, ...more });
const short = (key: string, label: string, more: Partial<Field> = {}): Field => ({ key, label, required: true, ...more });
const picture = (key: string, label: string, more: Partial<Field> = {}): Field => ({ key, label, kind: "photo", large: true, ...more });

export type SiteStep = { id: string; title: string; text: string; site: true; sections: Section[] };

/** classes: what this kind of institution can teach. */
export function siteSteps(type: InstitutionType, classes: string[]): SiteStep[] {
  const madrasa = type === "madrasa";
  const small = type === "kindergarten";
  const business = type === "coaching" || type === "training";
  const spans = type === "school" || type === "college";
  const sample = sampleOf(type);
  const section = (s: Section): Section => {
    const given = Object.fromEntries(s.fields.filter((f) => sample[f.key] && sample[f.key] !== "[]").map((f) => [f.key, sample[f.key]]));
    return Object.keys(given).length > 0 ? { ...s, sample: given } : s;
  };
  const say = "নিচের খালি জায়গায় আলাদা লাইনে লিখলে আলাদা অনুচ্ছেদ হবে।";

  return [
    {
      id: "siteMain", title: "ওয়েবসাইট: মূল পাতা", text: "শিরোনাম, পরিচিতি, শিক্ষক", site: true,
      sections: ([
        {
          id: "webTop", title: "সবার আগে যা দেখা যাবে",
          fields: [
            { key: "headline", label: "বড় শিরোনাম", wide: true, wanted: true, hint: "এক লাইনে, যেমন: হাসতে হাসতে শেখার প্রথম স্কুল" },
            picture("heroPhoto", "বড় ছবি (ভবন বা শিক্ষার্থী)", { hint: "না দিলে আমাদের আঁকা ছবি থাকবে", whole: true }),
            area("intro", "শিরোনামের নিচের দুই-তিন লাইন", { max: 400, wanted: true }),
            { key: "colour", label: "ওয়েবসাইটের রং", kind: "colours" },
          ],
        },
        {
          id: "webAbout", title: "প্রতিষ্ঠানের পরিচিতি", note: say,
          fields: [
            { key: "aboutTitle", label: "পরিচিতির শিরোনাম", wide: true },
            picture("aboutPhoto", "পরিচিতির পাশের ছবি", { hint: "শ্রেণিকক্ষ বা প্রাঙ্গণ" }),
            { key: "classSize", label: "এক ক্লাসে সর্বোচ্চ শিক্ষার্থী", kind: "number", max: 500 },
            area("about", "পরিচিতি", { wanted: true }),
            list("aboutPoints", "যা আলাদা করে বলার মতো", "আরেকটি", [short("text", "এক লাইনে")], { max: 6 }),
          ],
        },
        { id: "webHead", title: "প্রধানের কথা", note: "নাম, পদবি ও ছবি আগের ধাপ থেকে বসবে।", fields: [area("headMessage", "অভিভাবক ও শিক্ষার্থীদের জন্য কয়েকটি কথা", { wanted: true })] },
        {
          id: "webTeachers", title: "যেসব শিক্ষককে ওয়েবসাইটে দেখানো হবে", note: "প্রতিষ্ঠানের প্রধান নিজে থেকেই সবার আগে থাকবেন। ছবি না দিলে আঁকা ছবি বসবে।",
          fields: [list("teachers", "শিক্ষক", "শিক্ষক যোগ", [
            short("name", "নাম"), short("role", "পদবি"), { key: "subject", label: "বিষয়" },
            short("gender", "পুরুষ বা মহিলা", { kind: "select", options: ["পুরুষ", "মহিলা"] }), { key: "photo", label: "ছবি", kind: "photo" },
          ], { max: 60, wanted: true })],
        },
      ] as Section[]).map(section),
    },
    {
      id: "siteStudy", title: "ওয়েবসাইট: পড়াশোনা", text: "ধাপ, সময়সূচি ও সুবিধা", site: true,
      sections: ([
        {
          id: "webLevels", title: type === "training" ? "কোর্সের পরিচিতি" : madrasa ? "বিভাগের পরিচিতি" : business ? "ব্যাচের পরিচিতি" : "শিক্ষার ধাপ",
          fields: [list("levels", "ধাপ", "আরেকটি যোগ", [
            short("name", "নাম", { hint: spans ? "যেমন প্রাথমিক" : undefined }),
            ...(spans ? [short("from", "কোন শ্রেণি থেকে", { kind: "select", options: classes }), short("to", "কোন শ্রেণি পর্যন্ত", { kind: "select", options: classes })]
              : [short("range", type === "training" ? "মেয়াদ" : small ? "বয়স" : "কাদের জন্য", { hint: type === "training" ? "যেমন ৩ মাস" : small ? "যেমন ৩ থেকে ৪ বছর" : undefined })]),
            short("subjects", "বিষয়", { hint: "কমা দিয়ে আলাদা করুন" }), short("text", "কী শেখানো হয়", { kind: "area", max: 300 }),
          ], { wanted: true })],
        },
        {
          id: "webDay", title: business ? "ক্লাসের সময়সূচি" : "একটি দিনের সময়সূচি", note: madrasa ? "সময় হিসেবে ৮:০০ বা ফজরের পর, দুটিই লেখা যাবে।" : "দিনের শুরু থেকে শেষ, সময় ধরে। ছয়টি দিলে সবচেয়ে সুন্দর দেখায়।",
          fields: [list("day", "সময়", "সময় যোগ", [
            short("time", "সময়", madrasa ? { hint: "৮:০০ বা ফজরের পর" } : { kind: "digits", pattern: "[0-9০-৯]{1,2}:[0-9০-৯]{2}", hint: "যেমন ৮:৩০" }), short("title", "কী হয়"), { key: "text", label: "ছোট করে বিবরণ" },
          ], { max: 10, wanted: !business })],
        },
        {
          id: "webPlaces", title: "সুবিধা ও পরিবেশ", note: "লাইব্রেরি, ল্যাব, মাঠ, আবাসিক ভবনের মতো জায়গা, ছবিসহ।",
          fields: [list("facilities", "সুবিধা", "সুবিধা যোগ", [short("title", "নাম"), picture("photo", "ছবি"), short("text", "এক লাইনে বিবরণ", { wide: true })], { max: 8, wanted: true })],
        },
        {
          id: "webClubs", title: madrasa ? "পড়ার বাইরের আসর" : "ক্লাব ও সহশিক্ষা",
          fields: [list("clubs", "ক্লাব", "আরেকটি যোগ", [short("name", "নাম"), short("when", "কখন হয়", { hint: "যেমন রবিবার, ছুটির পর" }), ...(small || madrasa ? [] : [{ key: "icon", label: "ধরন", kind: "select", options: Object.keys(CLUB_ICONS) } as Field])], { max: 8 })],
        },
        ...(small || madrasa || business ? [] : [{
          id: "webYear", title: "শিক্ষাবর্ষের ক্যালেন্ডার",
          fields: [list("year", "মাস", "মাস যোগ", [short("month", "মাস", { kind: "select", options: YEAR }), short("title", "যা হয়"), { key: "exam", label: "পরীক্ষা", kind: "select", options: [EXAM] }])],
        } as Section]),
        ...(small || madrasa ? [{
          id: "webCare", title: madrasa ? "আবাসিক জীবন" : "শিশুর যত্ন ও নিরাপত্তা", note: madrasa ? "আবাসিক ব্যবস্থা না থাকলে খালি রাখুন।" : undefined,
          fields: [
            list("care", "যত্ন", "আরেকটি যোগ", [short("icon", "কোন বিষয়ে", { kind: "select", options: Object.keys(CARE_ICONS) }), short("title", "শিরোনাম"), short("text", "বিবরণ", { kind: "area", max: 300 })], { max: 6 }),
            list("bag", madrasa ? "সঙ্গে যা আনতে হবে" : "ব্যাগে যা দিতে হবে", "আরেকটি যোগ", [short("text", "জিনিস")]),
          ],
        } as Section] : []),
        ...(madrasa ? [
          { id: "webHifz", title: "হিফজ বিভাগ", note: "হিফজ বিভাগ না থাকলে খালি রাখুন।", fields: [area("hifzText", "হিফজ যেভাবে পড়ানো হয়", { max: 400 }), list("hifz", "হিফজের ধাপ", "ধাপ যোগ", [short("name", "ধাপের নাম"), short("text", "বিবরণ", { wide: true })], { max: 8 })] },
          { id: "webFunds", title: "দান ও তহবিল", note: "ওয়েবসাইটে দান না চাইলে খালি রাখুন।", fields: [area("fundText", "দান নিয়ে কয়েকটি কথা", { max: 400 }), list("funds", "তহবিল", "তহবিল যোগ", [short("name", "তহবিলের নাম"), short("text", "কোথায় খরচ হয়", { wide: true })], { max: 6 })] },
        ] as Section[] : []),
      ] as Section[]).map(section),
    },
    {
      id: "siteNews", title: "ওয়েবসাইট: ভর্তি ও খবর", text: "ভর্তি, নোটিশ ও গ্যালারি", site: true,
      sections: ([
        {
          id: "webAdmit", title: "ভর্তি",
          fields: [
            { key: "admitOpen", label: "ভর্তি", kind: "select", options: [OPEN, "এখন বন্ধ"], wanted: true },
            { key: "admitYear", label: "কোন বছরের ভর্তি", kind: "digits", pattern: "[0-9০-৯]{4}", hint: "যেমন ২০২৭" },
            area("admitNote", "আবেদনকারীর জন্য কথা", { max: 400 }),
            list("admitSteps", "ভর্তির ধাপ", "ধাপ যোগ", [short("title", "ধাপ"), short("text", "কী করতে হবে, কী কাগজ লাগবে", { wide: true })], { max: 6 }),
            list("admitDates", "জরুরি তারিখ", "তারিখ যোগ", [short("label", "কিসের তারিখ", { hint: "যেমন আবেদনের শেষ দিন" }), short("date", "তারিখ", { kind: "date", future: true })], { max: 6 }),
          ],
        },
        { id: "webAdmitClasses", title: "যেসব শ্রেণি বা বিভাগে ভর্তি নেওয়া হবে", note: "কোনোটি না দিলে সব কটি দেখাবে।", fields: [{ key: "admitClasses", label: "ভর্তির শ্রেণি", kind: "checks", options: classes }] },
        { id: "webNotices", title: "নোটিশ", note: "নোটিশের প্রথম লাইনটি তালিকায় দেখা যাবে।", fields: [list("notices", "নোটিশ", "নোটিশ যোগ", [short("title", "শিরোনাম"), short("date", "তারিখ", { kind: "date", future: true }), short("body", "পুরো নোটিশ", { kind: "area", max: 1500 })], { max: 30 })] },
        { id: "webEvents", title: "সামনের অনুষ্ঠান", fields: [list("events", "অনুষ্ঠান", "অনুষ্ঠান যোগ", [short("title", "নাম"), short("date", "তারিখ", { kind: "date", future: true }), picture("photo", "ছবি"), short("text", "কখন, কোথায়, কারা আসবেন", { wide: true })])] },
        { id: "webGallery", title: "ছবির গ্যালারি", note: "মোট ৫ থেকে ৯টি ছবি দিলে ভালো দেখায়। প্রথম ছবিটি বড় করে দেখানো হবে।", fields: [list("gallery", "গ্যালারির ছবি", "ছবি যোগ", [picture("photo", "ছবি"), short("caption", "ছবির নাম")], { max: 24, wanted: true })] },
        { id: "webFaq", title: "অভিভাবকদের সাধারণ প্রশ্ন", fields: [list("faq", "প্রশ্ন", "প্রশ্ন যোগ", [short("q", "প্রশ্ন", { wide: true }), short("a", "উত্তর", { kind: "area", max: 600 })])] },
        {
          id: "webOther", title: "অফিস ও অন্যান্য", note: `তিলাওয়াত ও জাতীয় সংগীতের ঘর খালি রাখলে ${business ? "অংশ দুটি থাকবে না" : "অংশ দুটি থাকবে"}।`,
          fields: [
            { key: "hours", label: "অফিস কখন খোলা", wide: true, wanted: true, hint: "রবি থেকে বৃহস্পতি, সকাল ৮টা থেকে বিকাল ৩টা" },
            { key: "recitation", label: "কোরআন তিলাওয়াতের অংশ", kind: "select", options: [SHOWN, "থাকবে না"] },
            { key: "anthem", label: "জাতীয় সংগীতের অংশ", kind: "select", options: [SHOWN, "থাকবে না"] },
          ],
        },
      ] as Section[]).map(section),
    },
  ];
}

// The answers the public page is made from. Nothing else may leave the super admin's records.
const PUBLIC = ["name", "nameEn", "founded", "medium", "motto", "logoPhoto", "eiin", "board", "address", "district", "upazila", "phone", "email", "whatsapp", "facebook", "headName", "headRole", "headGender", "headPhoto", "classes", "weekend", "hostel", "expectStudents", "expectTeachers"];
const SITE_KEYS = (["school", "kindergarten", "madrasa", "college", "coaching", "training"] as const).flatMap((t) => siteSteps(t, []).flatMap((s) => s.sections.flatMap((x) => x.fields.map((f) => f.key))));
const ALLOWED = new Set([...PUBLIC, ...SITE_KEYS]);
export const publicInfo = (all: Info): Info => Object.fromEntries(Object.entries(all).filter(([k, v]) => ALLOWED.has(k) && typeof v === "string" && v));
export const ticked = (v?: string) => v?.split(CHECK_BREAK).filter(Boolean) ?? [];
