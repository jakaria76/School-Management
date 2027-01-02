// Everything a landing page shows comes from a School object.
// These are the demo ones. The rest are in the database: lib/sites.ts.

import type { InstitutionType } from "@/lib/admin/data";

export type Notice = { id: string; day: string; month: string; year: string; title: string; text: string; body: string[] };

type Teacher = { name: string; classes?: string[]; gender: "male" | "female"; role: string; subject: string; photo?: string };

/** A branch. Students, staff, fees and results never cross from one to another. */
export type Campus = {
  id: string; // same id as in the super admin records
  name: string;
  address: string;
  phone: string;
  phoneHref: string;
  mapQuery: string;
  // classes: only when the teacher's classes are fixed; otherwise the demo assigns them.
  teachers: Teacher[]; // the head comes first
  opened?: boolean; // added from a panel: starts with no records
  closed?: boolean;
};

export type School = {
  slug: string;
  type: InstitutionType;
  demo?: boolean;
  // How this institution calls itself and its head, in the forms the pages need.
  terms: { place: string; in: string; of: string; head: string; headOf: string };
  classes: string[];
  campuses: Campus[]; // at least one
  name: string;
  nameEn?: string;
  logo?: string;
  tagline: string;
  theme: { brand: string; accent: string; radius: string };
  // scene: an illustration with an empty sky, shown below the words instead of behind them. share: for links on social media, which cannot show an svg.
  hero: { title: string; text: string; image: string; scene?: boolean; imageAlt?: string; share?: string };
  official?: { label: string; value: string }[]; // EIIN, board and the like
  admission: {
    open: boolean;
    session: string;
    note: string;
    steps: { title: string; text: string }[];
    dates: { label: string; date: string }[];
    classes: string[];
  };
  // With count set, the number counts up on load; value is the plain text.
  facts: { value: string; count?: number; label: string }[];
  notices: Notice[];
  verse?: { arabic: string; meaning: string; source: string };
  hifz?: { title: string; text: string; stages: { name: string; text: string }[] };
  donation?: { title: string; text: string; funds: { name: string; text: string }[] };
  about: { title: string; paragraphs: string[]; points: string[]; image: string; imageAlt: string };
  head: { title: string; name: string; role: string; message: string[]; gender?: "male" | "female"; photo?: string };
  levelsIntro: string;
  levels: { name: string; range: string; text: string; subjects: string; arabic?: string; classes?: { name: string; short: string }[] }[]; // arabic: a word to stand over a madrasa's department
  day: { time: string; title: string; text: string; hour?: number }[]; // hour: where the sun stands, when the time is a prayer
  facilities: { title: string; text: string; image: string; alt: string }[]; // image may be empty, like any list here
  clubs: { name: string; when: string; icon?: "debate" | "science" | "music" | "art" }[];
  year?: { month: string; title: string; exam?: boolean }[]; // the school year, month by month
  gallery: { image: string; caption: string }[];
  events: { day: string; month: string; title: string; text: string; image?: string }[];
  // How children are looked after, and what they bring: each morning to a kindergarten, for the hostel to a madrasa.
  care?: { icon: "pickup" | "staff" | "food" | "talk" | "bed"; title: string; text: string }[];
  bag?: string[];
  faq: { q: string; a: string }[];
  contact: { address: string; phone: string; phoneHref: string; email: string; hours: string; mapQuery: string; whatsapp?: string; facebook?: string }; // whatsapp: 8801XXXXXXXXX
  without?: ("recitation" | "anthem")[]; // parts of the page this institution does not want
};

const demoSchool: School = {
  slug: "demo-school",
  type: "school",
  terms: { place: "স্কুল", in: "স্কুলে", of: "স্কুলের", head: "প্রধান শিক্ষক", headOf: "প্রধান শিক্ষকের" },
  classes: ["শিশু শ্রেণি", "প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম", "দশম"],
  demo: true,
  campuses: [
    {
      id: "mirpur", name: "মিরপুর ব্রাঞ্চ", address: "মিরপুর ১০, ঢাকা ১২১৬", phone: "০১৭০০-০০০০০০", phoneHref: "+8801700000000", mapQuery: "Mirpur 10, Dhaka",
      teachers: [
        { name: "রেহানা পারভীন", gender: "female", role: "প্রধান শিক্ষক", subject: "ইংরেজি" },
        { name: "মাহবুব হাসান", gender: "male", role: "সহকারী প্রধান শিক্ষক", subject: "গণিত" },
        { name: "শারমিন আক্তার", gender: "female", role: "সিনিয়র শিক্ষক", subject: "বাংলা" },
        { name: "তানভীর আহমেদ", gender: "male", role: "সিনিয়র শিক্ষক", subject: "পদার্থবিজ্ঞান" },
        { name: "নাসরিন সুলতানা", gender: "female", role: "সহকারী শিক্ষক", subject: "প্রাক-প্রাথমিক" },
        { name: "সুমন দাস", gender: "male", role: "সহকারী শিক্ষক", subject: "আইসিটি" },
      ],
    },
    {
      id: "uttara", name: "উত্তরা ব্রাঞ্চ", address: "উত্তরা সেক্টর ৭, ঢাকা ১২৩০", phone: "০১৭০০-০০০০৬০", phoneHref: "+8801700000060", mapQuery: "Uttara Sector 7, Dhaka",
      teachers: [
        { name: "মনিরুজ্জামান খান", gender: "male", role: "প্রধান শিক্ষক", subject: "বাংলা" },
        { name: "ফারহানা ইয়াসমিন", gender: "female", role: "সহকারী প্রধান শিক্ষক", subject: "গণিত" },
        { name: "জাহিদুল ইসলাম", gender: "male", role: "সিনিয়র শিক্ষক", subject: "ইংরেজি" },
        { name: "রুবিনা খাতুন", gender: "female", role: "সিনিয়র শিক্ষক", subject: "পদার্থবিজ্ঞান" },
        { name: "দীপা মজুমদার", gender: "female", role: "সহকারী শিক্ষক", subject: "প্রাক-প্রাথমিক" },
        { name: "আশিকুর রহমান", gender: "male", role: "সহকারী শিক্ষক", subject: "আইসিটি" },
      ],
    },
  ],
  name: "আলোকধারা মডেল স্কুল",
  tagline: "শিশু শ্রেণি থেকে দশম শ্রেণি",
  theme: { brand: "#17386b", accent: "#f5b83d", radius: "0.375rem" },
  hero: {
    title: "আপনার সন্তান শিখবে বুঝে, বড় হবে আত্মবিশ্বাসে",
    text: "শিশু শ্রেণি থেকে দশম শ্রেণি পর্যন্ত জাতীয় পাঠ্যক্রমে পাঠদান। ছোট শ্রেণিকক্ষ, যত্নশীল শিক্ষক আর নিয়মিত অভিভাবক যোগাযোগ।",
    image: "/demo/bd-school.svg",
    share: "/demo/bd-school.jpg",
    scene: true,
    imageAlt: "সকালের সমাবেশে জাতীয় পতাকার সামনে সারিবদ্ধ শিক্ষার্থীরা, পাশে শহীদ মিনার ও কৃষ্ণচূড়া গাছ",
  },
  official: [
    { label: "ইআইআইএন (EIIN)", value: "০০০০০০" }, // a sample, like the phone numbers
    { label: "শিক্ষা বোর্ড", value: "ঢাকা" },
    { label: "পাঠ্যক্রম", value: "এনসিটিবি, বাংলা মাধ্যম" },
    { label: "সাপ্তাহিক ছুটি", value: "শুক্র ও শনিবার" },
  ],
  admission: {
    open: true,
    session: "২০২৭",
    note: "আবেদন ফরম পূরণ করলে আমাদের অফিস থেকে ফোন করে পরবর্তী ধাপ জানানো হবে।",
    steps: [
      { title: "আবেদন করুন", text: "এই পাতার ফরমটি পূরণ করুন অথবা স্কুল অফিস থেকে ফরম সংগ্রহ করুন।" },
      { title: "কাগজপত্র জমা দিন", text: "জন্ম নিবন্ধন, দুই কপি ছবি এবং আগের স্কুলের ছাড়পত্র (যদি থাকে)।" },
      { title: "মূল্যায়ন ও সাক্ষাৎকার", text: "শিক্ষার্থীর সঙ্গে সংক্ষিপ্ত মূল্যায়ন এবং অভিভাবকের সঙ্গে আলাপ।" },
      { title: "ভর্তি নিশ্চিত করুন", text: "ফি জমা দিয়ে আইডি কার্ড, বইয়ের তালিকা ও রুটিন বুঝে নিন।" },
    ],
    dates: [
      { label: "আবেদনের শেষ দিন", date: "১৪ জানুয়ারি ২০২৭" },
      { label: "মূল্যায়ন", date: "১৮ জানুয়ারি ২০২৭" },
      { label: "ফল প্রকাশ", date: "২০ জানুয়ারি ২০২৭" },
    ],
    classes: ["শিশু শ্রেণি", "প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম"],
  },
  facts: [
    { value: "২০০৮", label: "সালে প্রতিষ্ঠিত" },
    { value: "১,১৭০", count: 1170, label: "জন শিক্ষার্থী" },
    { value: "৫৮", count: 58, label: "জন শিক্ষক" },
    { value: "৩০", count: 30, label: "জন, প্রতি শাখায় সর্বোচ্চ" },
  ],
  notices: [
    {
      id: "admission-2027", day: "৩০", month: "ডিসেম্বর", year: "২০২৬",
      title: "২০২৭ শিক্ষাবর্ষে ভর্তি চলছে",
      text: "শিশু শ্রেণি থেকে নবম শ্রেণিতে আবেদন নেওয়া হচ্ছে।",
      body: ["২০২৭ শিক্ষাবর্ষে শিশু শ্রেণি থেকে নবম শ্রেণি পর্যন্ত ভর্তির আবেদন নেওয়া হচ্ছে। আবেদনের শেষ দিন ১৪ জানুয়ারি ২০২৭।","জন্ম নিবন্ধনের কপি, দুই কপি ছবি এবং আগের স্কুলের ছাড়পত্র সঙ্গে আনতে হবে।"],
    },
    {
      id: "annual-result", day: "২৮", month: "ডিসেম্বর", year: "২০২৬",
      title: "বার্ষিক পরীক্ষার ফল প্রকাশ",
      text: "শ্রেণি শিক্ষকের কাছ থেকে নম্বরপত্র সংগ্রহ করুন।",
      body: ["২০২৬ সালের বার্ষিক পরীক্ষার ফল প্রকাশিত হয়েছে। অভিভাবকেরা অফিস চলাকালীন শ্রেণি শিক্ষকের কাছ থেকে নম্বরপত্র সংগ্রহ করতে পারবেন।","ফল নিয়ে কোনো প্রশ্ন থাকলে সাত দিনের মধ্যে স্কুল অফিসে লিখিত আবেদন করুন।"],
    },
    {
      id: "new-books", day: "২৪", month: "ডিসেম্বর", year: "২০২৬",
      title: "নতুন বই বিতরণের সময়সূচি",
      text: "শ্রেণিভিত্তিক সময়সূচি স্কুল অফিসে পাওয়া যাচ্ছে।",
      body: ["নতুন শিক্ষাবর্ষের বই শ্রেণি অনুযায়ী আলাদা দিনে দেওয়া হবে। সময়সূচি স্কুল অফিসে পাওয়া যাচ্ছে।","বই নেওয়ার সময় শিক্ষার্থীর আইডি কার্ড সঙ্গে আনতে হবে।"],
    },
    {
      id: "sports-registration", day: "২০", month: "ডিসেম্বর", year: "২০২৬",
      title: "বার্ষিক ক্রীড়া প্রতিযোগিতার নিবন্ধন",
      text: "নাম দিতে ক্রীড়া শিক্ষকের সঙ্গে যোগাযোগ করুন।",
      body: ["৪ ফেব্রুয়ারি ২০২৭ বার্ষিক ক্রীড়া প্রতিযোগিতা অনুষ্ঠিত হবে। একজন শিক্ষার্থী সর্বোচ্চ তিনটি ইভেন্টে অংশ নিতে পারবে।","২০ জানুয়ারির মধ্যে ক্রীড়া শিক্ষকের কাছে নাম জমা দিন।"],
    },
  ],
  about: {
    title: "পড়াশোনার সঙ্গে মানুষ হওয়ার শিক্ষা",
    paragraphs: [
      "২০০৮ সালে অল্প কয়েকজন শিক্ষার্থী নিয়ে আমাদের যাত্রা শুরু। আজও আমরা প্রতিটি শিক্ষার্থীকে নামে চিনি, তার শক্তি ও দুর্বলতা জানি।",
      "মুখস্থ নয়, প্রশ্ন করা আর নিজে করে দেখার মধ্য দিয়ে শেখাকে আমরা গুরুত্ব দিই। পাশাপাশি শৃঙ্খলা, সততা ও সহমর্মিতার চর্চা চলে প্রতিদিন।",
    ],
    points: [
      "প্রতি শাখায় সর্বোচ্চ ৩০ জন শিক্ষার্থী",
      "পিছিয়ে পড়া শিক্ষার্থীদের জন্য আলাদা সহায়তা ক্লাস",
      "প্রতি তিন মাসে অভিভাবক সভা",
    ],
    image: "/demo/bd-classroom.svg",
    imageAlt: "বাংলা ক্লাসে শিক্ষকের সামনে বেঞ্চে বসা শিক্ষার্থীরা",
  },
  head: {
    title: "প্রধান শিক্ষকের কথা",
    name: "রেহানা পারভীন",
    role: "প্রধান শিক্ষক",
    message: [
      "একটি শিশু যখন স্কুলে আসে, সে শুধু বই নিয়ে আসে না; সঙ্গে আনে কৌতূহল, ভয় আর স্বপ্ন। আমাদের কাজ সেই কৌতূহলকে বাঁচিয়ে রাখা।",
      "আপনার সন্তানের অগ্রগতি নিয়ে যেকোনো সময় আমার সঙ্গে কথা বলুন। স্কুল আর পরিবার একসঙ্গে কাজ করলেই শিশু সবচেয়ে ভালো শেখে।",
    ],
  },
  levelsIntro: "বয়স অনুযায়ী চারটি ধাপ। প্রতিটি ধাপে শেখার ধরন আলাদা, লক্ষ্যও আলাদা।",
  levels: [
    { name: "প্রাক-প্রাথমিক", range: "শিশু শ্রেণি", text: "খেলা, গল্প, ছড়া ও আঁকার মাধ্যমে অক্ষর আর সংখ্যার সঙ্গে পরিচয়।", subjects: "বাংলা, ইংরেজি, সংখ্যা, চারুকলা", classes: [{ name: "শিশু শ্রেণি", short: "শি" }] },
    { name: "প্রাথমিক", range: "প্রথম থেকে পঞ্চম", text: "পড়া, লেখা ও গণিতের ভিত মজবুত করা এবং নিজে পড়ার অভ্যাস তৈরি।", subjects: "বাংলা, ইংরেজি, গণিত, বিজ্ঞান, সমাজ, ধর্ম", classes: [{ name: "প্রথম শ্রেণি", short: "১" }, { name: "দ্বিতীয় শ্রেণি", short: "২" }, { name: "তৃতীয় শ্রেণি", short: "৩" }, { name: "চতুর্থ শ্রেণি", short: "৪" }, { name: "পঞ্চম শ্রেণি", short: "৫" }] },
    { name: "নিম্ন মাধ্যমিক", range: "ষষ্ঠ থেকে অষ্টম", text: "বিষয়ভিত্তিক শিক্ষক, হাতে-কলমে বিজ্ঞান এবং কম্পিউটারের ব্যবহার।", subjects: "মূল বিষয়, আইসিটি, কৃষি, চারু ও কারুকলা", classes: [{ name: "ষষ্ঠ শ্রেণি", short: "৬" }, { name: "সপ্তম শ্রেণি", short: "৭" }, { name: "অষ্টম শ্রেণি", short: "৮" }] },
    { name: "মাধ্যমিক", range: "নবম ও দশম", text: "বিভাগভিত্তিক পাঠদান, নিয়মিত মডেল টেস্ট ও এসএসসি প্রস্তুতি।", subjects: "বিজ্ঞান, ব্যবসায় শিক্ষা, মানবিক", classes: [{ name: "নবম শ্রেণি", short: "৯" }, { name: "দশম শ্রেণি", short: "১০" }] },
  ],
  day: [
    { time: "৭:৪৫", title: "প্রাতঃসমাবেশ", text: "জাতীয় সংগীত, শপথ ও দিনের ঘোষণা" },
    { time: "৮:০০", title: "প্রথম পর্বের ক্লাস", text: "ভাষা, গণিত ও বিজ্ঞান" },
    { time: "১০:১৫", title: "টিফিন ও খেলা", text: "শিক্ষকের তত্ত্বাবধানে মাঠে সময়" },
    { time: "১০:৪৫", title: "দ্বিতীয় পর্বের ক্লাস", text: "ল্যাব, লাইব্রেরি ও অন্যান্য বিষয়" },
    { time: "১:০০", title: "ছুটি", text: "ছোটদের অভিভাবকের হাতে তুলে দেওয়া হয়" },
    { time: "১:১৫", title: "সহায়তা ক্লাস ও ক্লাব", text: "বিতর্ক, আবৃত্তি, বিজ্ঞান ও ক্রীড়া" },
  ],
  facilities: [
    { title: "বিজ্ঞানাগার", text: "ষষ্ঠ শ্রেণি থেকে নিয়মিত হাতে-কলমে পরীক্ষা।", image: "/demo/bd-lab.svg", alt: "বিজ্ঞানাগারে শিক্ষকের সঙ্গে পরীক্ষা করছে শিক্ষার্থীরা" },
    { title: "লাইব্রেরি", text: "পাঠ্যবইয়ের বাইরে গল্প, বিজ্ঞান ও ইতিহাসের বই, বাসায় নেওয়ার সুযোগসহ।", image: "/demo/bd-library.svg", alt: "পাঠাগারে টেবিলে বসে বই পড়ছে শিক্ষার্থীরা" },
    { title: "খেলাধুলা", text: "প্রতি সপ্তাহে শারীরিক শিক্ষা এবং বার্ষিক ক্রীড়া প্রতিযোগিতা।", image: "/demo/bd-sports.svg", alt: "বার্ষিক ক্রীড়া প্রতিযোগিতায় দৌড়" },
    { title: "কম্পিউটার ল্যাব", text: "আইসিটি ক্লাসে প্রত্যেকে নিজে বসে শেখে।", image: "/demo/bd-computer.svg", alt: "কম্পিউটার ল্যাবে সারি করে বসা শিক্ষার্থীরা" },
  ],
  clubs: [
    { name: "বিতর্ক ক্লাব", when: "রবিবার, ছুটির পর", icon: "debate" },
    { name: "বিজ্ঞান ক্লাব", when: "সোমবার, ছুটির পর", icon: "science" },
    { name: "আবৃত্তি ও সংগীত", when: "মঙ্গলবার, ছুটির পর", icon: "music" },
    { name: "চিত্রাঙ্কন", when: "বুধবার, ছুটির পর", icon: "art" },
  ],
  year: [
    { month: "জানুয়ারি", title: "নতুন বই ও ক্লাস শুরু" },
    { month: "ফেব্রুয়ারি", title: "বার্ষিক ক্রীড়া ও একুশে" },
    { month: "মার্চ", title: "স্বাধীনতা দিবস" },
    { month: "এপ্রিল", title: "পহেলা বৈশাখের মেলা" },
    { month: "মে", title: "রবীন্দ্র ও নজরুল জয়ন্তী" },
    { month: "জুন", title: "অর্ধবার্ষিক পরীক্ষা", exam: true },
    { month: "জুলাই", title: "বৃক্ষরোপণ সপ্তাহ" },
    { month: "আগস্ট", title: "বিজ্ঞান মেলা" },
    { month: "সেপ্টেম্বর", title: "আন্তঃশ্রেণি বিতর্ক" },
    { month: "অক্টোবর", title: "শিক্ষক দিবস" },
    { month: "নভেম্বর", title: "বার্ষিক পরীক্ষা", exam: true },
    { month: "ডিসেম্বর", title: "বিজয় দিবস ও ফল প্রকাশ" },
  ],
  gallery: [
    { image: "/demo/bd-campus.svg", caption: "সকালের সমাবেশ" },
    { image: "/demo/bd-shaheed-minar.svg", caption: "একুশের সকালে শহীদ মিনারে" },
    { image: "/demo/bd-classroom.svg", caption: "আমাদের শ্রেণিকক্ষ" },
    { image: "/demo/bd-sports.svg", caption: "বার্ষিক ক্রীড়া" },
    { image: "/demo/bd-library.svg", caption: "লাইব্রেরি" },
  ],
  events: [
    { day: "৪", month: "ফেব্রুয়ারি ২০২৭", title: "বার্ষিক ক্রীড়া প্রতিযোগিতা", text: "সকাল ৯টা থেকে স্কুল মাঠে। অভিভাবকেরা আমন্ত্রিত।", image: "/demo/bd-sports.svg" },
    { day: "২১", month: "ফেব্রুয়ারি ২০২৭", title: "আন্তর্জাতিক মাতৃভাষা দিবস", text: "প্রভাতফেরি, আবৃত্তি ও দেয়ালিকা প্রকাশ।", image: "/demo/bd-shaheed-minar.svg" },
    { day: "২৬", month: "মার্চ ২০২৭", title: "স্বাধীনতা দিবস", text: "কুচকাওয়াজ ও সাংস্কৃতিক অনুষ্ঠান।", image: "/demo/bd-smriti-soudho.svg" },
  ],
  faq: [
    { q: "ভর্তির জন্য কী কী কাগজ লাগবে?", a: "জন্ম নিবন্ধনের কপি, শিক্ষার্থীর দুই কপি পাসপোর্ট সাইজ ছবি, অভিভাবকের জাতীয় পরিচয়পত্রের কপি এবং আগের স্কুলের ছাড়পত্র (যদি থাকে)।" },
    { q: "মাসিক বেতন কত?", a: "শ্রেণি অনুযায়ী বেতন আলাদা। বর্তমান ফি জানতে স্কুল অফিসে ফোন করুন।" },
    { q: "সন্তানের ফল ও উপস্থিতি কীভাবে জানব?", a: "প্রতিটি পরীক্ষার পর নম্বরপত্র দেওয়া হয় এবং তিন মাস পরপর অভিভাবক সভা হয়। প্রয়োজনে শ্রেণি শিক্ষকের সঙ্গে সরাসরি কথা বলতে পারেন।" },
    { q: "স্কুল ঘুরে দেখা যাবে?", a: "অবশ্যই। অফিস চলাকালীন যেকোনো দিন আসতে পারেন। আগে ফোন করে এলে আমরা কাউকে আপনার জন্য রাখতে পারব।" },
  ],
  contact: {
    address: "মিরপুর ১০, ঢাকা ১২১৬",
    phone: "০১৭০০-০০০০০০",
    phoneHref: "+8801700000000",
    email: "info@example.com",
    hours: "রবি থেকে বৃহস্পতি, সকাল ৮টা থেকে বিকাল ৩টা",
    mapQuery: "Mirpur 10, Dhaka",
  },
};

const demoKindergarten: School = {
  slug: "demo-kindergarten",
  type: "kindergarten",
  terms: { place: "স্কুল", in: "স্কুলে", of: "স্কুলের", head: "অধ্যক্ষ", headOf: "অধ্যক্ষের" },
  classes: ["প্লে", "নার্সারি", "কেজি"],
  demo: true,
  campuses: [
    {
      id: "dhanmondi", name: "ধানমন্ডি ব্রাঞ্চ", address: "ধানমন্ডি, ঢাকা ১২০৯", phone: "০১৮০০-০০০০০০", phoneHref: "+8801800000000", mapQuery: "Dhanmondi, Dhaka",
      teachers: [
        { name: "ফারজানা ইসলাম", gender: "female", role: "অধ্যক্ষ", subject: "শিশু বিকাশ" },
        { name: "লামিয়া রহমান", gender: "female", role: "শ্রেণি শিক্ষক", subject: "প্লে" },
        { name: "তাসনিম জাহান", gender: "female", role: "শ্রেণি শিক্ষক", subject: "নার্সারি" },
        { name: "মিতা রায়", gender: "female", role: "শ্রেণি শিক্ষক", subject: "কেজি" },
        { name: "আরিফা খাতুন", gender: "female", role: "শিক্ষক", subject: "গান ও ছড়া" },
        { name: "ইমরান হোসেন", gender: "male", role: "শিক্ষক", subject: "আঁকা" },
      ],
    },
    {
      id: "banani", name: "বনানী ব্রাঞ্চ", address: "বনানী, ঢাকা ১২১৩", phone: "০১৮০০-০০০০৬১", phoneHref: "+8801800000061", mapQuery: "Banani, Dhaka",
      teachers: [
        { name: "শাহনাজ পারভীন", gender: "female", role: "অধ্যক্ষ", subject: "শিশু বিকাশ" },
        { name: "সাবিনা আক্তার", gender: "female", role: "শ্রেণি শিক্ষক", subject: "প্লে" },
        { name: "নুসরাত জাহান", gender: "female", role: "শ্রেণি শিক্ষক", subject: "নার্সারি" },
        { name: "অনিতা দাস", gender: "female", role: "শ্রেণি শিক্ষক", subject: "কেজি" },
        { name: "তানজিলা রহমান", gender: "female", role: "শিক্ষক", subject: "গান ও ছড়া" },
        { name: "রাকিব হাসান", gender: "male", role: "শিক্ষক", subject: "আঁকা" },
      ],
    },
  ],
  name: "রঙিন পাখি কিন্ডারগার্টেন",
  tagline: "প্লে থেকে কেজি",
  theme: { brand: "#0b665b", accent: "#ffa877", radius: "1.25rem" },
  hero: {
    title: "হাসতে হাসতে শেখার প্রথম স্কুল",
    text: "৩ থেকে ৬ বছরের শিশুদের জন্য নিরাপদ, আনন্দময় একটি জায়গা। খেলা, গল্প, গান আর রঙের মধ্য দিয়ে শেখা।",
    image: "/demo/bd-kg.svg",
    share: "/demo/bd-kg.jpg",
    scene: true,
    imageAlt: "রংধনুর নিচে রঙিন কিন্ডারগার্টেন ভবন, সামনে শিশুরা ও শিক্ষক",
  },
  admission: {
    open: true,
    session: "২০২৭",
    note: "আবেদন করলে আমরা ফোন করে আপনাকে ও আপনার শিশুকে স্কুল দেখার সময় জানাব।",
    steps: [
      { title: "আবেদন করুন", text: "এই পাতার ফরমটি পূরণ করুন অথবা অফিসে আসুন।" },
      { title: "শিশুকে নিয়ে ঘুরে যান", text: "শিশু শ্রেণিকক্ষে কিছুক্ষণ খেলবে, আপনি শিক্ষকের সঙ্গে কথা বলবেন।" },
      { title: "ভর্তি নিশ্চিত করুন", text: "জন্ম নিবন্ধন, টিকা কার্ডের কপি ও দুই কপি ছবি জমা দিন।" },
    ],
    dates: [
      { label: "আবেদনের শেষ দিন", date: "১৪ জানুয়ারি ২০২৭" },
      { label: "ক্লাস শুরু", date: "১৭ জানুয়ারি ২০২৭" },
    ],
    classes: ["প্লে", "নার্সারি", "কেজি"],
  },
  facts: [
    { value: "৩-৬", label: "বছর বয়সী শিশুদের জন্য" },
    { value: "১৯৫", count: 195, label: "জন শিশু" },
    { value: "২৩", count: 23, label: "জন শিক্ষক ও সহকারী" },
    { value: "১৫", count: 15, label: "জন, প্রতি ক্লাসে সর্বোচ্চ" },
  ],
  notices: [
    {
      id: "admission-2027", day: "২৯", month: "ডিসেম্বর", year: "২০২৬",
      title: "প্লে, নার্সারি ও কেজিতে ভর্তি চলছে",
      text: "আবেদনের শেষ দিন ১৪ জানুয়ারি ২০২৭।",
      body: ["২০২৭ সালের জন্য প্লে, নার্সারি ও কেজি শ্রেণিতে আবেদন নেওয়া হচ্ছে।", "প্রতি ক্লাসে সর্বোচ্চ ১৫ জন শিশু নেওয়া হয়।"],
    },
    {
      id: "winter-clothes", day: "২২", month: "ডিসেম্বর", year: "২০২৬",
      title: "শীতে শিশুদের পোশাক",
      text: "ব্যাগে একটি বাড়তি সোয়েটার ও মোজা দিন।",
      body: ["সকালে ঠান্ডা থাকায় শিশুদের গরম কাপড় পরিয়ে পাঠান।", "ব্যাগে নাম লেখা একটি বাড়তি সোয়েটার ও মোজা রাখুন।"],
    },
    {
      id: "art-day", day: "১৮", month: "ডিসেম্বর", year: "২০২৬",
      title: "রঙের দিনের প্রস্তুতি",
      text: "ওই দিন পুরোনো জামা পরিয়ে পাঠানোর অনুরোধ।",
      body: ["২১ জানুয়ারি রঙের দিনে শিশুরা হাত দিয়ে রং করবে।", "ওই দিন এমন জামা পরিয়ে পাঠান, যাতে রং লাগলে অসুবিধা নেই।"],
    },
  ],
  about: {
    title: "বাড়ির মতো আপন, স্কুলের মতো গোছানো",
    paragraphs: [
      "প্রথম স্কুলের দিনগুলো শিশুর মনে সারাজীবন থেকে যায়। তাই এখানে শেখা শুরু হয় ভরসা আর আনন্দ দিয়ে।",
      "পরীক্ষার চাপ নেই। শিক্ষক প্রতিদিন শিশুর কথা বলা, মেলামেশা ও নতুন দক্ষতা লক্ষ্য করেন এবং অভিভাবককে জানান।",
    ],
    points: ["প্রতি ক্লাসে একজন শিক্ষক ও একজন সহকারী", "অনুমোদিত অভিভাবক ছাড়া কারও হাতে শিশুকে দেওয়া হয় না", "প্রতি মাসে শিশুর অগ্রগতি নিয়ে আলাপ"],
    image: "/demo/bd-kg-story.svg",
    imageAlt: "নকশিকাঁথায় গোল হয়ে বসে শিক্ষকের কাছে গল্প শুনছে শিশুরা",
  },
  head: {
    title: "অধ্যক্ষের কথা",
    name: "ফারজানা ইসলাম",
    role: "অধ্যক্ষ",
    message: ["প্রথম দিকে অনেক শিশুই কাঁদে, সেটা খুব স্বাভাবিক। আমরা তাড়াহুড়ো করি না, তাকে সময় দিই।", "যেদিন সে নিজে থেকে হাত নেড়ে আপনাকে বিদায় দেবে, সেদিনই তার শেখা শুরু হয়ে গেছে।"],
  },
  levelsIntro: "বয়স অনুযায়ী তিনটি ক্লাস, প্রতিটিতে খেলার মধ্য দিয়ে শেখা।",
  levels: [
    { name: "প্লে", range: "৩ থেকে ৪ বছর", text: "মায়ের কোল ছেড়ে নতুন বন্ধু, নতুন জায়গার সঙ্গে মানিয়ে নেওয়া।", subjects: "ছড়া, গান, রং চেনা, খেলা" },
    { name: "নার্সারি", range: "৪ থেকে ৫ বছর", text: "অক্ষর ও সংখ্যা চেনা, পেনসিল ধরা এবং নিজের কথা গুছিয়ে বলা।", subjects: "বাংলা, ইংরেজি, সংখ্যা, আঁকা" },
    { name: "কেজি", range: "৫ থেকে ৬ বছর", text: "ছোট শব্দ পড়া, সহজ যোগ-বিয়োগ এবং প্রথম শ্রেণির জন্য প্রস্তুতি।", subjects: "পড়া, লেখা, গণিত, পরিবেশ" },
  ],
  day: [
    { time: "৮:৩০", title: "স্বাগত ও গান", text: "গোল হয়ে বসে দিনের শুরু" },
    { time: "৯:০০", title: "শেখার সময়", text: "অক্ষর, সংখ্যা ও গল্প" },
    { time: "১০:০০", title: "টিফিন", text: "হাত ধুয়ে সবাই একসঙ্গে খাওয়া" },
    { time: "১০:৩০", title: "খেলার সময়", text: "ব্লক, দোলনা ও দৌড়ঝাঁপ" },
    { time: "১১:০০", title: "আঁকা ও বানানো", text: "রং, কাগজ আর মাটির কাজ" },
    { time: "১১:৩০", title: "ছুটি", text: "অভিভাবকের হাতে তুলে দেওয়া" },
  ],
  facilities: [
    { title: "আঁকার ঘর", text: "রং, কাগজ, মাটি দিয়ে নিজের মতো করে বানানো।", image: "/demo/bd-kg-art.svg", alt: "টেবিলে রং নিয়ে আঁকছে শিশুরা" },
    { title: "খেলার মাঠ", text: "দোলনা, স্লাইড আর দৌড়ঝাঁপ, সব সময় শিক্ষকের চোখের সামনে।", image: "/demo/bd-kg-play.svg", alt: "দোলনা ও স্লাইডে খেলছে শিশুরা" },
    { title: "ব্লক কর্নার", text: "গড়তে গড়তে আকার, রং ও গণনা শেখা।", image: "/demo/bd-kg-blocks.svg", alt: "অক্ষর লেখা ব্লক দিয়ে গড়ছে শিশুরা" },
  ],
  clubs: [
    { name: "ছড়া ও আবৃত্তি", when: "রবিবার" },
    { name: "গান ও নাচ", when: "মঙ্গলবার" },
    { name: "গল্পের আসর", when: "বুধবার" },
    { name: "ছোট্ট মালি", when: "বৃহস্পতিবার" },
  ],
  gallery: [
    { image: "/demo/bd-kg-boishakh.svg", caption: "পহেলা বৈশাখ" },
    { image: "/demo/bd-kg-story.svg", caption: "গল্পের আসর" },
    { image: "/demo/bd-kg-art.svg", caption: "রঙের দিন" },
    { image: "/demo/bd-kg-play.svg", caption: "খেলার সময়" },
    { image: "/demo/bd-kg-blocks.svg", caption: "অক্ষর নিয়ে খেলা" },
  ],
  events: [
    { day: "২১", month: "জানুয়ারি ২০২৭", title: "রঙের দিন", text: "হাত দিয়ে রং করার আনন্দ, সকাল ৯টা থেকে।", image: "/demo/bd-kg-art.svg" },
    { day: "১১", month: "ফেব্রুয়ারি ২০২৭", title: "ছোটদের খেলাধুলা", text: "শিশু ও অভিভাবকদের একসঙ্গে মজার দৌড়।", image: "/demo/bd-kg-race.svg" },
    { day: "২১", month: "ফেব্রুয়ারি ২০২৭", title: "আন্তর্জাতিক মাতৃভাষা দিবস", text: "ছড়া, গান ও ফুল দেওয়া।", image: "/demo/bd-shaheed-minar.svg" },
    { day: "১৪", month: "এপ্রিল ২০২৭", title: "পহেলা বৈশাখ", text: "লাল-সাদা জামা, কাগজের মুখোশ আর বৈশাখের গান।", image: "/demo/bd-kg-boishakh.svg" },
  ],
  care: [
    { icon: "pickup", title: "চেনা মানুষের হাতেই ছুটি", text: "ভর্তির সময় যাঁদের নাম ও ছবি দেন, শিশুকে শুধু তাঁদের হাতেই দেওয়া হয়।" },
    { icon: "staff", title: "সব সময় দুজন পাশে", text: "প্রতি ক্লাসে একজন শিক্ষক ও একজন সহকারী, শিশু সর্বোচ্চ ১৫ জন।" },
    { icon: "food", title: "খাবারে সতর্কতা", text: "কোন শিশুর কিসে অ্যালার্জি, তা শিক্ষকের কাছে লেখা থাকে।" },
    { icon: "talk", title: "নিয়মিত খবর", text: "শিশু কী শিখছে, কেমন আছে, প্রতি মাসে তা নিয়ে আপনার সঙ্গে আলাপ।" },
  ],
  bag: ["টিফিন ও পানির বোতল", "নাম লেখা বাড়তি এক সেট জামা", "রুমাল বা ছোট তোয়ালে", "শীতে সোয়েটার ও মোজা"],
  faq: [
    { q: "কত বছর বয়সে ভর্তি করা যায়?", a: "প্লে ক্লাসে ভর্তির জন্য শিশুর বয়স কমপক্ষে ৩ বছর হতে হবে।" },
    { q: "শিশু কাঁদলে কী করেন?", a: "প্রথম সপ্তাহে অভিভাবক কিছুক্ষণ পাশে থাকতে পারেন। শিক্ষক শিশুকে সময় দিয়ে ধীরে ধীরে অভ্যস্ত করেন।" },
    { q: "ছুটির সময় কে শিশুকে নিতে পারবেন?", a: "ভর্তির সময় যাঁদের নাম ও ছবি দেওয়া হয়, শুধু তাঁরাই শিশুকে নিতে পারবেন।" },
    { q: "টিফিন কি স্কুল থেকে দেওয়া হয়?", a: "না, বাসা থেকে হালকা ও স্বাস্থ্যকর টিফিন দিতে হবে। অ্যালার্জি থাকলে শিক্ষককে জানান।" },
  ],
  contact: {
    address: "ধানমন্ডি, ঢাকা ১২০৯",
    phone: "০১৮০০-০০০০০০",
    phoneHref: "+8801800000000",
    email: "hello@example.com",
    hours: "রবি থেকে বৃহস্পতি, সকাল ৮টা থেকে দুপুর ১টা",
    mapQuery: "Dhanmondi, Dhaka",
  },
};

const demoMadrasa: School = {
  slug: "darul-ilm",
  type: "madrasa",
  demo: true,
  terms: { place: "মাদ্রাসা", in: "মাদ্রাসায়", of: "মাদ্রাসার", head: "মুহতামিম", headOf: "মুহতামিমের" },
  classes: ["নূরানি", "নাজেরা", "হিফজ", "প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম", "দশম"],
  campuses: [
    {
      id: "panchlaish", name: "পাঁচলাইশ ব্রাঞ্চ", address: "পাঁচলাইশ, চট্টগ্রাম", phone: "০১৭০০-০০০০১৪", phoneHref: "+8801700000014", mapQuery: "Panchlaish, Chattogram",
      teachers: [
        { name: "মাওলানা ইউসুফ আলী", gender: "male", role: "মুহতামিম", subject: "হাদিস", classes: ["নবম", "দশম"] },
        { name: "হাফেজ আব্দুল্লাহ মাহমুদ", gender: "male", role: "হিফজ বিভাগের প্রধান", subject: "হিফজ ও তাজভিদ", classes: ["হিফজ", "ষষ্ঠ"] },
        { name: "মাওলানা হামজা রহমান", gender: "male", role: "সিনিয়র উস্তাদ", subject: "ফিকহ", classes: ["সপ্তম", "অষ্টম"] },
        { name: "হাফেজা ফাতিমা খাতুন", gender: "female", role: "উস্তাদা, বালিকা শাখা", subject: "হিফজ ও তাজভিদ", classes: ["হিফজ", "পঞ্চম"] },
        { name: "ক্বারি সালমান হক", gender: "male", role: "উস্তাদ", subject: "নূরানি ও নাজেরা", classes: ["নূরানি", "নাজেরা"] },
        { name: "আয়েশা সুলতানা", gender: "female", role: "সহকারী শিক্ষক", subject: "গণিত", classes: ["চতুর্থ", "পঞ্চম"] },
      ],
    },
    {
      id: "halishahar", name: "হালিশহর ব্রাঞ্চ", address: "হালিশহর, চট্টগ্রাম", phone: "০১৭০০-০০০০৬৪", phoneHref: "+8801700000064", mapQuery: "Halishahar, Chattogram",
      teachers: [
        { name: "মাওলানা জাকারিয়া হোসেন", gender: "male", role: "মুহতামিম", subject: "হাদিস", classes: ["নবম","দশম"] },
        { name: "হাফেজ মাহমুদুল হাসান", gender: "male", role: "হিফজ বিভাগের প্রধান", subject: "হিফজ ও তাজভিদ", classes: ["হিফজ","ষষ্ঠ"] },
        { name: "মাওলানা আনাস করিম", gender: "male", role: "সিনিয়র উস্তাদ", subject: "ফিকহ", classes: ["সপ্তম","অষ্টম"] },
        { name: "হাফেজা মারিয়াম বেগম", gender: "female", role: "উস্তাদা, বালিকা শাখা", subject: "হিফজ ও তাজভিদ", classes: ["হিফজ","পঞ্চম"] },
        { name: "ক্বারি উসামা আহমেদ", gender: "male", role: "উস্তাদ", subject: "নূরানি ও নাজেরা", classes: ["নূরানি","নাজেরা"] },
        { name: "খাদিজা ইসলাম", gender: "female", role: "সহকারী শিক্ষক", subject: "গণিত", classes: ["চতুর্থ","পঞ্চম"] },
      ],
    },
  ],
  name: "দারুল ইলম মাদ্রাসা",
  tagline: "নূরানি, হিফজ ও দাখিল",
  theme: { brand: "#1d5427", accent: "#e3b34c", radius: "0.5rem" },
  hero: {
    title: "কুরআনের আলোয় গড়ে উঠুক আপনার সন্তান",
    text: "নূরানি থেকে হিফজ, ইবতেদায়ি থেকে দাখিল। দ্বীনি শিক্ষা আর সাধারণ শিক্ষা একসঙ্গে, যত্নশীল উস্তাদদের তত্ত্বাবধানে।",
    image: "/demo/bd-madrasa.svg",
    imageAlt: "ভোরের আলোয় মসজিদ ও মাদ্রাসা ভবন, সামনে শাপলা ফোটা পুকুর",
    share: "/demo/bd-madrasa.jpg",
  },
  official: [
    { label: "ইআইআইএন (EIIN)", value: "০০০০০০" }, // a sample, like the phone numbers
    { label: "শিক্ষা বোর্ড", value: "বাংলাদেশ মাদ্রাসা শিক্ষা বোর্ড" },
    { label: "সর্বোচ্চ শ্রেণি", value: "দাখিল দশম" },
    { label: "সাপ্তাহিক ছুটি", value: "শুক্রবার" },
  ],
  verse: { arabic: "رَّبِّ زِدْنِي عِلْمًا", meaning: "হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।", source: "সুরা ত্ব-হা, আয়াত ১১৪" },
  hifz: {
    title: "হিফজ বিভাগ",
    text: "প্রতিদিন সবক, সবকী ও আমুখতা শোনা হয় এবং প্রতিটি ছাত্রের অগ্রগতি আলাদা করে লিখে রাখা হয়।",
    stages: [
      { name: "নূরানি", text: "আরবি হরফ, মাখরাজ ও ছোট সুরা দিয়ে শুরু।" },
      { name: "নাজেরা", text: "তাজভিদসহ দেখে দেখে পুরো কুরআন তিলাওয়াত।" },
      { name: "হিফজ", text: "প্রতিদিন নতুন সবক মুখস্থ ও পেছনের পড়া শোনানো।" },
      { name: "শুনানি", text: "পুরো ৩০ পারা বারবার শুনিয়ে পাকা করা।" },
    ],
  },
  donation: {
    title: "মাদ্রাসার পাশে দাঁড়ান",
    text: "আপনার দান কোন তহবিলে যাবে তা আপনি ঠিক করে দেবেন। প্রতিটি তহবিলের হিসাব আলাদা রাখা হয়।",
    funds: [
      { name: "যাকাত ও লিল্লাহ", text: "এতিম ও অসচ্ছল ছাত্রদের খাবার, পোশাক ও পড়ার খরচ।" },
      { name: "সাধারণ দান", text: "মাদ্রাসার দৈনন্দিন খরচ ও শিক্ষা উপকরণ।" },
      { name: "নির্মাণ তহবিল", text: "নতুন শ্রেণিকক্ষ ও আবাসিক ভবনের কাজ।" },
    ],
  },
  admission: {
    open: true,
    session: "২০২৭",
    note: "আবেদন ফরম পূরণ করলে অফিস থেকে ফোন করে সাক্ষাতের সময় জানানো হবে।",
    steps: [
      { title: "আবেদন করুন", text: "এই পাতার ফরমটি পূরণ করুন অথবা অফিস থেকে ফরম নিন।" },
      { title: "সাক্ষাৎ ও তিলাওয়াত শোনা", text: "উস্তাদ ছাত্রের তিলাওয়াত শুনে উপযুক্ত বিভাগ ঠিক করবেন।" },
      { title: "কাগজপত্র জমা দিন", text: "জন্ম নিবন্ধন, দুই কপি ছবি এবং আগের প্রতিষ্ঠানের ছাড়পত্র (যদি থাকে)।" },
      { title: "ভর্তি নিশ্চিত করুন", text: "আবাসিক হলে থাকার জায়গা ও প্রয়োজনীয় জিনিসের তালিকা বুঝে নিন।" },
    ],
    dates: [
      { label: "আবেদনের শেষ দিন", date: "১৪ জানুয়ারি ২০২৭" },
      { label: "সাক্ষাৎ", date: "১৬ জানুয়ারি ২০২৭" },
      { label: "ক্লাস শুরু", date: "১৮ জানুয়ারি ২০২৭" },
    ],
    classes: ["নূরানি", "নাজেরা", "হিফজ", "ইবতেদায়ি (প্রথম থেকে পঞ্চম)", "দাখিল (ষষ্ঠ থেকে নবম)"],
  },
  facts: [
    { value: "৬০০", count: 600, label: "জন ছাত্র-ছাত্রী" },
    { value: "৩৩", count: 33, label: "জন উস্তাদ" },
    { value: "১৩", count: 13, label: "টি শ্রেণি ও বিভাগ" },
    { value: "আবাসিক", label: "থাকা ও খাওয়ার ব্যবস্থা" },
  ],
  notices: [
    { id: "admission-2027", day: "২৯", month: "ডিসেম্বর", year: "২০২৬", title: "সব বিভাগে ভর্তি চলছে", text: "নূরানি, নাজেরা, হিফজ, ইবতেদায়ি ও দাখিল।", body: ["২০২৭ শিক্ষাবর্ষে সব বিভাগে আবেদন নেওয়া হচ্ছে। শেষ দিন ১৪ জানুয়ারি ২০২৭।", "বালক ও বালিকাদের জন্য আলাদা শাখা রয়েছে।"] },
    { id: "hifz-contest", day: "২৬", month: "ডিসেম্বর", year: "২০২৬", title: "হিফজ প্রতিযোগিতার নিবন্ধন", text: "৫, ১০ ও ৩০ পারা গ্রুপে নাম দেওয়া যাবে।", body: ["২১ জানুয়ারি ২০২৭ হিফজ প্রতিযোগিতা অনুষ্ঠিত হবে।", "১৪ জানুয়ারির মধ্যে হিফজ বিভাগের উস্তাদের কাছে নাম দিন।"] },
    { id: "winter-hostel", day: "২০", month: "ডিসেম্বর", year: "২০২৬", title: "আবাসিক ছাত্রদের শীতের কাপড়", text: "কম্বল ও গরম কাপড় সঙ্গে দেওয়ার অনুরোধ।", body: ["আবাসিক ছাত্রদের সঙ্গে নাম লেখা একটি কম্বল ও গরম কাপড় দিন।", "অসচ্ছল ছাত্রদের জন্য মাদ্রাসা থেকে ব্যবস্থা করা হবে।"] },
  ],
  about: {
    title: "ইলম, আমল ও আখলাক একসঙ্গে",
    paragraphs: [
      "আমরা চাই একজন ছাত্র শুদ্ধভাবে কুরআন পড়বে, তার অর্থ বুঝবে এবং নিজের জীবনে তা মেনে চলবে।",
      "পাশাপাশি বাংলা, ইংরেজি, গণিত ও বিজ্ঞান পড়ানো হয় নিয়মিত, যাতে সামনে উচ্চশিক্ষার সব পথ খোলা থাকে।",
    ],
    points: ["বালক ও বালিকাদের আলাদা শাখা", "আবাসিক ছাত্রদের জন্য সার্বক্ষণিক তত্ত্বাবধান", "অসচ্ছল ছাত্রদের জন্য লিল্লাহ বোর্ডিং"],
    image: "/demo/bd-rehal.svg",
    imageAlt: "কাঠের রেহালের ওপর কুরআন মাজিদ",
  },
  head: {
    title: "মুহতামিমের কথা",
    name: "মাওলানা ইউসুফ আলী",
    role: "মুহতামিম",
    message: ["সন্তান আল্লাহর দেওয়া আমানত। আপনি যখন তাকে আমাদের কাছে দেন, সেই আমানতের দায়িত্ব আমাদেরও।", "আমরা শাসনের চেয়ে স্নেহ দিয়ে শেখাতে চাই। যেকোনো প্রয়োজনে সরাসরি আমার সঙ্গে কথা বলুন।"],
  },
  levelsIntro: "কুরআন শিক্ষা থেকে দাখিল পর্যন্ত, বয়স ও যোগ্যতা অনুযায়ী চারটি বিভাগ।",
  levels: [
    { name: "নূরানি ও নাজেরা", range: "শুরুর ধাপ", text: "শুদ্ধ উচ্চারণে আরবি পড়া শেখা এবং দেখে কুরআন তিলাওয়াত।", subjects: "হরফ, মাখরাজ, তাজভিদ, দোয়া, বাংলা, গণিত", arabic: "ا ب ت" },
    { name: "হিফজ", range: "কুরআন মুখস্থ", text: "প্রতিদিনের সবক ও পুনরাবৃত্তির মাধ্যমে ৩০ পারা মুখস্থ করা।", subjects: "সবক, সবকী, আমুখতা, তাজভিদ", arabic: "حفظ" },
    { name: "ইবতেদায়ি", range: "প্রথম থেকে পঞ্চম", text: "দ্বীনি শিক্ষার ভিতের সঙ্গে সাধারণ বিষয়ের শুরু।", subjects: "কুরআন, আকাইদ, আরবি, বাংলা, ইংরেজি, গণিত", arabic: "ابتدائي" },
    { name: "দাখিল", range: "ষষ্ঠ থেকে দশম", text: "কুরআন, হাদিস ও ফিকহের পাশাপাশি বোর্ড পরীক্ষার প্রস্তুতি।", subjects: "কুরআন, হাদিস, ফিকহ, আরবি, সাধারণ বিষয়", arabic: "داخل" },
  ],
  day: [
    { time: "ফজরের পর", title: "সবক শোনানো", text: "হিফজ বিভাগের নতুন পড়া শোনা", hour: 5.8 },
    { time: "৮:০০", title: "ক্লাস শুরু", text: "তিলাওয়াত ও দোয়া দিয়ে দিনের শুরু", hour: 8 },
    { time: "১০:১৫", title: "নাশতার বিরতি", text: "উস্তাদের তত্ত্বাবধানে", hour: 10.25 },
    { time: "১:০০", title: "যোহর ও খাবার", text: "জামাতে নামাজ, তারপর দুপুরের খাবার", hour: 13 },
    { time: "আসরের পর", title: "খেলাধুলা", text: "আবাসিক ছাত্রদের মাঠে সময়", hour: 16 },
    { time: "মাগরিবের পর", title: "পড়া তৈরি", text: "আমুখতা ও পরের দিনের সবক", hour: 18.5 },
  ],
  facilities: [
    { title: "হিফজখানা", text: "নিরিবিলি পরিবেশে ছোট দলে বসে পড়া ও শোনানো।", image: "/demo/bd-hifzkhana.svg", alt: "হিফজখানায় সারি করে রাখা রেহাল ও কুরআন মাজিদ" },
    { title: "কুতুবখানা", text: "তাফসির, হাদিস ও সাধারণ জ্ঞানের বই পড়ার সুযোগ।", image: "/demo/bd-kutubkhana.svg", alt: "কুতুবখানার বইয়ের তাক, জানালায় মসজিদের গম্বুজ" },
    { title: "বিজ্ঞানাগার", text: "দাখিল শ্রেণির জন্য হাতে-কলমে বিজ্ঞান শেখা।", image: "/demo/bd-madrasa-lab.svg", alt: "বিজ্ঞানাগারে মাইক্রোস্কোপ ও কাচের পাত্র" },
  ],
  clubs: [
    { name: "কিরাত ও তাজভিদ", when: "শনিবার, আসরের পর" },
    { name: "হামদ ও নাত", when: "সোমবার, আসরের পর" },
    { name: "আরবি কথোপকথন", when: "মঙ্গলবার, আসরের পর" },
    { name: "ক্যালিগ্রাফি", when: "বৃহস্পতিবার, আসরের পর" },
  ],
  gallery: [
    { image: "/demo/bd-madrasa-campus.svg", caption: "মাদ্রাসা প্রাঙ্গণ" },
    { image: "/demo/quran-pages.jpg", caption: "কুরআন তিলাওয়াত" },
    { image: "/demo/bd-hifzkhana.svg", caption: "হিফজখানা" },
    { image: "/demo/quran-open.jpg", caption: "হিফজের সবক" },
    { image: "/demo/quran-blue.jpg", caption: "পুরস্কারের কুরআন" },
  ],
  events: [
    { day: "২১", month: "জানুয়ারি ২০২৭", title: "হিফজ প্রতিযোগিতা", text: "৫, ১০ ও ৩০ পারা গ্রুপে, সকাল ৯টা থেকে।", image: "/demo/bd-hifz-contest.svg" },
    { day: "২৮", month: "জানুয়ারি ২০২৭", title: "বার্ষিক মাহফিল ও পাগড়ি প্রদান", text: "হিফজ শেষ করা ছাত্রদের সম্মাননা।", image: "/demo/bd-mahfil.svg" },
    { day: "২৬", month: "মার্চ ২০২৭", title: "স্বাধীনতা দিবস", text: "আলোচনা, দোয়া ও রচনা প্রতিযোগিতা।", image: "/demo/bd-smriti-soudho-plain.svg" },
  ],
  care: [
    { icon: "bed", title: "থাকার জায়গা", text: "প্রত্যেকের নিজের বিছানা ও তালা দেওয়া ট্রাংক রাখার জায়গা। বালক ও বালিকাদের ভবন আলাদা।" },
    { icon: "food", title: "তিন বেলা খাবার", text: "মাদ্রাসার রান্নাঘরেই রান্না হয়। সপ্তাহের খাবারের তালিকা আগেই জানানো হয়।" },
    { icon: "staff", title: "দিনরাত তত্ত্বাবধান", text: "আবাসিক উস্তাদ ছাত্রদের সঙ্গেই থাকেন। অসুস্থ হলে অভিভাবককে সঙ্গে সঙ্গে ফোন করা হয়।" },
    { icon: "talk", title: "বাড়ির সঙ্গে যোগাযোগ", text: "শুক্রবার আসরের পর অভিভাবক দেখা করতে পারেন। ফোনে কথা বলার সময়ও ঠিক করা আছে।" },
  ],
  bag: ["নাম লেখা কম্বল ও বালিশ", "দুই সেট পাঞ্জাবি-পায়জামা ও টুপি", "রেহাল ও নিজের কুরআন মাজিদ", "প্লেট, গ্লাস ও মগ", "শীতের গরম কাপড়"],
  faq: [
    { q: "হিফজ শেষ করতে কত দিন লাগে?", a: "ছাত্রের বয়স, মনোযোগ ও আগের পড়ার ওপর নির্ভর করে। ভর্তির সময় তিলাওয়াত শুনে উস্তাদ একটি ধারণা দেবেন।" },
    { q: "হিফজের সঙ্গে সাধারণ পড়া চলবে?", a: "হ্যাঁ, হিফজ বিভাগেও বাংলা, ইংরেজি ও গণিতের ক্লাস থাকে, যাতে পরে নিয়মিত শ্রেণিতে যোগ দিতে পারে।" },
    { q: "আবাসিক না হয়ে পড়া যাবে?", a: "যাবে। আবাসিক ও অনাবাসিক দুই ব্যবস্থাই আছে।" },
    { q: "অসচ্ছল ছাত্রদের জন্য কী সুবিধা আছে?", a: "লিল্লাহ বোর্ডিংয়ে থাকা, খাওয়া ও পড়ার খরচ মাদ্রাসা বহন করে। অফিসে কথা বলে আবেদন করতে হবে।" },
  ],
  contact: {
    address: "পাঁচলাইশ, চট্টগ্রাম",
    phone: "০১৭০০-০০০০১৪",
    phoneHref: "+8801700000014",
    email: "madrasa@example.com",
    hours: "শনি থেকে বৃহস্পতি, সকাল ৮টা থেকে বিকাল ৪টা",
    mapQuery: "Panchlaish, Chattogram",
  },
};

const schools: School[] = [demoSchool, demoKindergarten, demoMadrasa];

export const getSchools = () => schools;
export const getSchool = (slug: string) => schools.find((s) => s.slug === slug);
