import { addMonths, demoData, lastMonths, MONTHS, num, THIS_MONTH, TODAY, type InstitutionType } from "@/lib/admin/data";
import type { Campus, School } from "@/lib/schools";
import { demoInfo, demoTeacherInfo } from "./demo-info";
import type { Info } from "./form";

// Demo records for one campus, generated the same way every time so
// each total on screen can be traced back to the lists behind it.

export type Attendance = "present" | "late" | "leave" | "absent";
export type Gender = "male" | "female";

export type Student = {
  id: string;
  name: string;
  gender: Gender;
  className: string;
  section: string;
  roll: number;
  phone: string;
  joined: string; // YYYY-MM
  today: Attendance | null; // null until attendance is taken
  fee: number; // monthly
  due: number; // unpaid months, always the most recent ones
  marks: number | null; // demo students only; others are marked by their teachers
  residential: boolean;
  lillah: boolean; // boards free, paid from the zakat fund
  hifz: number | null; // pages memorised, for hifz students only
  since?: string; // first day here, for students added in the panel
  info?: Info; // the rest of the admission form, once it is filled in
};
export type Teacher = { id: string; name: string; gender: Gender; role: string; subject: string; classes: string[]; phone: string; today: Attendance | null; added?: boolean; info?: Info };
export type Decision = "pending" | "approved" | "rejected";
export type LeaveFile = { name: string; data: string }; // data: URL
/** days: from the first day to the last, holidays between them included. */
export type LeaveInput = { kind?: string; reason: string; from: string; days: number; contact?: string; files?: LeaveFile[] };
export type Leave = LeaveInput & { id: string; teacherId: string; applied: string; status: Decision };
export type StudentLeave = Omit<Leave, "teacherId"> & { studentId: string };
export type Result = { id: string; className: string; section?: string; subject: string; teacher: string; teacherId?: string; examId?: string; exam: string; students: number; average: number; status: Decision };
export type Homework = { id: string; teacherId?: string; // the demo teacher's when missing
  group: string; title: string; text: string; given: string; due: string };
export type PanelNotice = { id: string; date: string; title: string; text: string };
export type EventKind = "program" | "sport" | "exam" | "meeting" | "holiday";
/** until: the last day, when it runs over several. Without a start time it takes the whole day. */
export type PanelEvent = { id: string; date: string; until?: string; start?: string; end?: string; place?: string; kind: EventKind; title: string; text: string; photo?: string };

export type Quality = "good" | "fair" | "weak";
export const QUALITY: Record<Quality, string> = { good: "ভালো", fair: "মোটামুটি", weak: "দুর্বল" };
export type HifzEntry = { sabak: number; sabki: Quality; amukhta: Quality };

export const FUNDS = { zakat: "যাকাত ও লিল্লাহ", general: "সাধারণ দান", building: "নির্মাণ তহবিল" } as const;
export type Fund = keyof typeof FUNDS;
/** A donation in, or spending out, of one fund. */
export type FundEntry = { id: string; date: string; fund: Fund; kind: "in" | "out"; name: string; amount: number };

export type PanelData = {
  week: number[]; // school days, 0 = Sunday
  hifzEntries: Record<string, HifzEntry>; // today's, by student
  ledger: FundEntry[];
  type: InstitutionType;
  classes: string[];
  students: Student[];
  teachers: Teacher[];
  leaves: Leave[];
  studentLeaves: StudentLeave[];
  viewers: string[]; // demo students the student panel can be opened as
  opened: boolean; // a branch opened from the panel: no demo records, no routine yet
  results: Result[];
  homework: Homework[];
  notices: PanelNotice[];
  events: PanelEvent[];
  expenses: number[]; // one per month of YEAR
};

export const YEAR = lastMonths(12);

const BOYS = ["আরিয়ান", "তাহমিদ", "রাফি", "সিয়াম", "নাফিস", "ইশান", "মাহিন", "জুবায়ের", "অর্ণব", "ফাহিম", "সাকিব"];
const GIRLS = ["নুসরাত", "তাসফিয়া", "মাইশা", "সাদিয়া", "জারিন", "অর্পিতা", "রাইসা", "সুমাইয়া", "লাবিবা", "মেহজাবিন", "আনিকা"];
const LAST = ["রহমান", "ইসলাম", "হোসেন", "আহমেদ", "চৌধুরী", "দাস", "খান", "সরকার", "মজুমদার", "রায়", "তালুকদার", "হক", "শেখ"];
export const SECTIONS = ["ক", "খ", "গ", "ঘ"];

const MADRASA_NAMES = {
  male: { first: ["আব্দুল্লাহ", "ইব্রাহিম", "ইউসুফ", "হুজাইফা", "উসামা", "মুয়াজ", "সালমান", "তালহা", "হামজা", "জাকারিয়া", "আনাস"], last: ["রহমান", "ইসলাম", "হোসেন", "আহমেদ", "খান", "হক", "শেখ", "উদ্দিন", "আলম", "মিয়া", "করিম", "মাহমুদ"] },
  female: { first: ["আয়েশা", "ফাতিমা", "খাদিজা", "মারিয়াম", "হাফসা", "সুমাইয়া", "রুকাইয়া", "আসমা", "জয়নব", "সাফিয়া", "হাবিবা"], last: ["আক্তার", "খাতুন", "সুলতানা", "জান্নাত", "ইসলাম", "রহমান", "বেগম"] },
};
const MADRASA_SECTIONS = ["বালক", "বালিকা"];

// Quran departments follow recitation, not exam marks.
const UNGRADED = ["নূরানি", "নাজেরা", "হিফজ"];
export const isGraded = (className: string) => !UNGRADED.includes(className);

const PAGES_PER_PARA = 20;
export const HIFZ_PAGES = 30 * PAGES_PER_PARA;
export const paras = (pages: number) => Math.floor(pages / PAGES_PER_PARA);
export function hifzPosition(pages: number) {
  if (pages >= HIFZ_PAGES) return "৩০ পারা সম্পন্ন";
  const rest = pages % PAGES_PER_PARA;
  return [paras(pages) && `${num(paras(pages))} পারা`, rest && `${num(rest)} পৃষ্ঠা`].filter(Boolean).join(" ") || "শুরু হয়নি";
}

// Repeatable stand-in for randomness, 0 to 1.
export const spread = (n: number) => (Math.imul(n + 1, 2654435761) >>> 0) / 2 ** 32;

export const classLabel = (name: string) => (name.includes("শ্রেণি") ? name : `${name} ${isGraded(name) ? "শ্রেণি" : "বিভাগ"}`);

export const resultLabel = (r: { className: string; section?: string }) => classLabel(r.className) + (r.section ? ` (${r.section})` : "");

const toNumber = (s: string) => Number(s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))));
function isoDate(day: string, month: string, year: string) {
  return `${toNumber(year)}-${String(MONTHS.indexOf(month) + 1).padStart(2, "0")}-${String(toNumber(day)).padStart(2, "0")}`;
}

const madrasaWeek = [6, 0, 1, 2, 3, 4];
const schoolWeek = [0, 1, 2, 3, 4];

/** A newly opened branch: its head, and nothing else. */
function emptyPanel(school: School, campus: Campus): PanelData {
  const head = campus.teachers[0];
  return {
    type: school.type, classes: school.classes, week: school.type === "madrasa" ? madrasaWeek : schoolWeek, opened: true,
    teachers: [{ ...head, id: `H-${campus.id}`, classes: [], phone: campus.phone, today: null }],
    students: [], leaves: [], studentLeaves: [], viewers: [], results: [], hifzEntries: {}, ledger: [], homework: [], notices: [], events: [],
    expenses: YEAR.map(() => 0),
  };
}

export function buildPanel(school: School, campus: Campus): PanelData {
  if (campus.opened) return emptyPanel(school, campus);
  const record = demoData.institutions.find((i) => i.slug === school.slug)?.campuses.find((c) => c.id === campus.id);
  // Shifts every generated value, so campuses share neither people nor numbers.
  const place = school.campuses.indexOf(campus);
  const seed = place * 617;
  // People log in with their number, so no two institutions or branches may share one.
  const phone = (start: string, n: number) => `${start}${demoData.institutions.findIndex((i) => i.slug === school.slug)}-${place}${10000 + n}`;
  const type = school.type;
  const madrasa = type === "madrasa";
  const small = type === "kindergarten";
  const classes = school.classes;
  const total = record?.students ?? 200;
  const perSection = small ? 15 : 30;
  const sections = madrasa ? MADRASA_SECTIONS.length : Math.ceil(total / classes.length / perSection);
  const sectionNames = madrasa ? MADRASA_SECTIONS : SECTIONS;
  const nameOf = (gender: Gender, a: number, b: number) => {
    const { first, last } = madrasa ? MADRASA_NAMES[gender] : { first: gender === "female" ? GIRLS : BOYS, last: LAST };
    return `${first[a % first.length]} ${last[b % last.length]}`;
  };

  const students: Student[] = Array.from({ length: total }, (_, i) => {
    const n = i + seed;
    const c = i % classes.length;
    const inClass = Math.floor(i / classes.length);
    const section = sectionNames[inClass % sections];
    const gender: Gender = madrasa ? (section === "বালিকা" ? "female" : "male") : (n * 7) % 15 < 8 ? "female" : "male";
    const residential = madrasa && spread(n * 11) < 0.45;
    const lillah = residential && spread(n * 13 + 5) < 0.35;
    const joined = spread(n * 3 + 1) < 0.02 + ((c * 5) % 7) / 60 ? YEAR[1 + Math.floor(spread(n) * 11)] : YEAR[0];
    const enrolled = YEAR.length - YEAR.indexOf(joined);
    const owed = n % 29 === 3 ? 4 : n % 17 === 4 ? 2 : n % 8 === 6 ? 1 : 0;
    const student: Student = {
      id: String(260001 + place * 5000 + i),
      name: nameOf(gender, n * 3 + inClass, n * 5 + c),
      gender,
      className: classes[c],
      section,
      roll: Math.floor(inClass / sections) + 1,
      phone: phone("0190", i * 37),
      joined,
      today: n % 19 === 7 ? "absent" : n % 23 === 9 ? "late" : n % 41 === 11 ? "leave" : "present",
      fee: lillah ? 0 : madrasa ? 400 + c * 50 + (residential ? 2500 : 0) : small ? 1200 : 800 + c * 100,
      due: lillah ? 0 : Math.min(owed, enrolled),
      marks: 44 + spread(n * 7) * 47 + ((c * 4) % 7),
      residential,
      lillah,
      hifz: classes[c] === "হিফজ" ? (spread(n * 17) > 0.93 ? HIFZ_PAGES : Math.floor(spread(n * 17) * 560)) : null,
    };
    // Quran departments come before the first class and take children of several ages.
    const age = small ? 3 + c : isGraded(classes[c]) ? 5 + c - (madrasa ? 2 : 0) : 7 + c * 2;
    return { ...student, info: demoInfo(student, type, age, campus.address, (k) => spread(n * 31 + k * 101)) };
  });

  const subjects = [...new Set(campus.teachers.map((t) => t.subject))];
  const teachers: Teacher[] = Array.from({ length: record?.teachers ?? campus.teachers.length }, (_, i) => {
    const listed = campus.teachers[i];
    const gender: Gender = listed?.gender ?? (i % 2 ? "male" : "female");
    const subject = listed?.subject ?? subjects[i % subjects.length];
    // Teachers of one class keep it; everyone else teaches two neighbouring classes.
    const start = subject === "পদার্থবিজ্ঞান" ? 9 : i + 5;
    const taught = listed?.classes ?? (classes.includes(subject) ? [subject] : subject === "প্রাক-প্রাথমিক" ? [classes[0]] : [classes[start % classes.length], classes[(start + 1) % classes.length]]);
    const id = `T${101 + place * 500 + i}`;
    return {
      id,
      name: listed?.name ?? nameOf(gender, i * 4 + place * 3, i * 3 + place * 5),
      gender,
      role: listed?.role ?? (small ? "সহকারী" : "সহকারী শিক্ষক"),
      subject,
      classes: taught,
      phone: i === 0 && record ? record.headPhone : phone("0160", i * 113),
      today: i % 14 === 4 ? "leave" : i % 17 === 9 ? "absent" : "present",
      info: demoTeacherInfo({ id, gender, subject }, type, campus.address, (k) => spread((i + seed) * 37 + k * 103)),
    };
  });

  // The signed-in teacher has not taken the first class's attendance yet.
  const mine = teacherGroups(teachers[ME], students, type);
  for (const s of mine[0].students) s.today = null;

  // One student from each of that teacher's groups, so work done there shows up for them.
  const viewers = mine.map((g) => (g.students.find((s) => s.due > 0 && s.joined === YEAR[0] && s.hifz !== HIFZ_PAGES) ?? g.students[0]).id);
  // The first one has a brother or sister in another class: one guardian, one number.
  const child = students.find((s) => s.id === viewers[0])!;
  const surname = (name: string) => name.split(" ").at(-1);
  const sibling = students.find((s) => s.className !== child.className && !viewers.includes(s.id) && surname(s.name) === surname(child.name) && s.name !== child.name);
  if (sibling) {
    sibling.phone = child.phone;
    for (const k of ["fatherName", "fatherPhone", "fatherJob", "motherName", "motherPhone", "motherJob", "address", "homeAddress"]) sibling.info = { ...sibling.info, [k]: child.info![k] };
  }
  const classmate = mine[0].students.find((s) => s.id !== viewers[0])!;
  const studentLeaves: StudentLeave[] = [
    { id: "SL1", studentId: classmate.id, kind: "পারিবারিক ছুটি", reason: "বড় বোনের বিয়ে", from: "2027-01-05", days: 2, applied: "2026-12-30", status: "pending" },
    { id: "SL2", studentId: viewers[0], kind: "অসুস্থতার ছুটি", reason: "জ্বর", from: "2026-11-10", days: 2, applied: "2026-11-10", status: "approved" },
  ];

  const leaves: Leave[] = [
    { teacher: 2, kind: "নৈমিত্তিক ছুটি", reason: "পারিবারিক অনুষ্ঠান", from: "2027-01-04", days: 2, applied: "2026-12-30" },
    { teacher: 3, kind: "অসুস্থতার ছুটি", reason: "চিকিৎসা", from: "2027-01-03", days: 3, applied: "2026-12-29" },
    { teacher: 5, kind: "নৈমিত্তিক ছুটি", reason: "ব্যক্তিগত কাজ", from: "2027-01-10", days: 1, applied: "2026-12-28" },
    { teacher: 4, kind: "অসুস্থতার ছুটি", reason: "অসুস্থতা", from: "2026-12-30", days: 2, applied: "2026-12-29", status: "approved" as const },
    { teacher: ME, kind: "নৈমিত্তিক ছুটি", reason: "পারিবারিক কাজ", from: "2026-11-10", days: 1, applied: "2026-11-07", status: "approved" as const },
  ].map(({ teacher, ...l }, i) => ({ status: "pending", ...l, id: `L${i + 1}`, teacherId: teachers[teacher].id }));

  const results: Result[] = small ? [] : (madrasa ? [2, 3, 0, 10] : [1, 2, 3, 0, 10]).map((t, i) => {
    const teacher = teachers[t];
    const className = teacher.classes.find(isGraded)!;
    const group = students.filter((s) => s.className === className);
    return {
      id: `R${i + 1}`,
      className,
      subject: teacher.subject,
      teacher: teacher.name,
      teacherId: teacher.id,
      exam: "বার্ষিক পরীক্ষা",
      students: group.length,
      average: Math.round(group.reduce((s, x) => s + x.marks!, 0) / group.length),
      status: i < 3 ? "pending" : "approved",
    };
  });

  // Girls' section is already entered today; the signed-in teacher's boys are not.
  const hifzEntries: Record<string, HifzEntry> = {};
  for (const [i, s] of students.entries()) {
    if (s.hifz === null || s.gender === "male" || s.today === "absent" || s.today === "leave") continue;
    const quality = (n: number): Quality => (spread(n) < 0.6 ? "good" : spread(n) < 0.87 ? "fair" : "weak");
    hifzEntries[s.id] = { sabak: s.hifz >= HIFZ_PAGES ? 0 : [0.5, 1, 1, 2][i % 4], sabki: quality((i + seed) * 19), amukhta: quality((i + seed) * 23) };
  }

  const ledger: FundEntry[] = !madrasa ? [] : YEAR.flatMap((month, m) => {
    const gifts: FundEntry[] = (["general", "zakat", "building", "zakat", "general"] as Fund[]).map((fund, k) => ({
      id: `D${m}-${k}`, date: `${month}-${String(3 + k * 5).padStart(2, "0")}`, fund, kind: "in",
      name: (m + k) % 4 === 0 ? "নাম প্রকাশে অনিচ্ছুক" : nameOf("male", m * 5 + k + place * 4, m + k * 3 + place),
      amount: 8000 + Math.floor(spread(m * 7 + k + seed) * 60) * 500,
    }));
    const spent = (fund: Fund, share: number) => Math.round((gifts.filter((g) => g.fund === fund).reduce((s, g) => s + g.amount, 0) * share) / 500) * 500;
    return [
      ...gifts,
      { id: `S${m}-0`, date: `${month}-26`, fund: "zakat", kind: "out", name: "লিল্লাহ বোর্ডিংয়ের খাবার", amount: spent("zakat", 0.8) },
      { id: `S${m}-1`, date: `${month}-27`, fund: "general", kind: "out", name: "বিদ্যুৎ, পানি ও মেরামত", amount: spent("general", 0.7) },
      ...(m % 3 === 2 ? [{ id: `S${m}-2`, date: `${month}-28`, fund: "building", kind: "out", name: "শ্রেণিকক্ষের কাজ", amount: spent("building", 0.9) } as FundEntry] : []),
    ] as FundEntry[];
  }).reverse();

  const base = students.reduce((s, x) => s + x.fee, 0);
  return {
    type, classes, students, teachers, leaves, studentLeaves, viewers, results, hifzEntries, ledger, opened: false,
    week: madrasa ? madrasaWeek : schoolWeek,
    homework: small
      ? [{ id: "H1", group: mine[0].key, title: "ফলের ছবিতে রং করা", text: "বাসায় যেকোনো একটি ফল আঁকতে সাহায্য করুন।", given: "2026-12-30", due: "2027-01-03" }, { id: "H0", group: mine[0].key, title: "রঙের নাম বলা", text: "ঘরের জিনিস দেখিয়ে পাঁচটি রঙের নাম বলতে দিন।", given: "2026-12-24", due: "2026-12-28" }]
      : madrasa
        ? [{ id: "H2", group: mine[0].key, title: "তাজভিদের নিয়ম", text: "ইখফা ও ইদগামের হরফগুলো মুখস্থ করতে হবে।", given: "2026-12-29", due: "2027-01-04" }, { id: "H1", group: mine[1].key, title: "মাদের প্রকার", text: "মাদের প্রকারগুলো উদাহরণসহ খাতায় লিখতে হবে।", given: "2026-12-30", due: "2027-01-03" }]
        : [
          { id: "H1", group: mine[0].key, title: "অনুশীলনী ৩.২", text: "১ থেকে ১০ নম্বর অঙ্ক খাতায় করতে হবে।", given: "2026-12-30", due: "2027-01-03" },
          { id: "H0", group: mine[0].key, title: "অনুশীলনী ৩.১", text: "সব কটি অঙ্ক খাতায় করতে হবে।", given: "2026-12-24", due: "2026-12-28" },
          { id: "H2", group: mine.find((g) => g.className !== mine[0].className)!.key, title: "জ্যামিতি বাক্স", text: "পরের ক্লাসে কম্পাস ও চাঁদা আনতে হবে।", given: "2026-12-29", due: "2027-01-04" },
        ],
    notices: school.notices.map((n) => ({ id: n.id, date: isoDate(n.day, n.month, n.year), title: n.title, text: n.text })),
    events: school.events.map((e, i): PanelEvent => {
      const [month, year] = e.month.split(" ");
      return { id: `E${i + 1}`, date: isoDate(e.day, month, year), start: e.text.includes("সকাল ৯টা") ? "09:00" : undefined, kind: /ক্রীড়া|খেলা/.test(e.title) ? "sport" : "program", title: e.title, text: e.text };
    }),
    expenses: YEAR.map((_, i) => Math.round((base * [62, 64, 71, 66, 63, 82, 65, 64, 68, 66, 70, 78][i]) / 100 / 500) * 500),
  };
}

/* ---------- Teacher's own classes ---------- */

// Until there is a login, the teacher panel belongs to this teacher.
export const ME = 1;

/** Suggested when adding a teacher, and the subjects on a student's result. */
export function subjectsFor(type: InstitutionType, className: string, classes: string[]): string[] {
  if (type === "kindergarten") return ["ছড়া ও গল্প", "আঁকা ও রং", "খেলা ও গান"];
  if (!isGraded(className)) return ["হিফজ ও তাজভিদ", "বাংলা", "ইংরেজি", "গণিত"];
  if (type === "madrasa") return ["হিফজ ও তাজভিদ", "হাদিস", "ফিকহ", "আরবি", "বাংলা", "ইংরেজি", "গণিত"];
  const level = classes.length - classes.indexOf(className); // 1 = দশম
  if (level <= 2) return ["বাংলা", "ইংরেজি", "গণিত", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "আইসিটি"];
  return ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "আইসিটি", "ধর্ম"];
}

export type Group = { key: string; className: string; section: string; label: string; students: Student[] };

/** more: sections to add to those that follow from the teacher's classes. */
export function teacherGroups(teacher: Teacher, students: Student[], type: InstitutionType, more: { className: string; name: string }[] = []): Group[] {
  // In a madrasa, boys and girls sit in separate sections with their own teachers.
  const sectionsOf = (className: string) => type === "madrasa" ? [teacher.gender === "female" ? "বালিকা" : "বালক"] : teacher.added ? [...new Set(students.filter((s) => s.className === className).map((s) => s.section))].sort((a, b) => a.localeCompare(b, "bn")) : SECTIONS.slice(0, type === "kindergarten" ? 1 : 2);
  const groups = teacher.classes.flatMap((className) => sectionsOf(className).map((section) => ({ className, section })));
  for (const { className, name } of more) if (!groups.some((g) => g.className === className && g.section === name)) groups.push({ className, section: name });
  return groups.map(({ className, section }) => ({
      key: `${className}-${section}`,
      className,
      section,
      label: `${className} (${section})`,
      students: students.filter((s) => s.className === className && s.section === section).sort((a, b) => a.roll - b.roll),
  })).filter((g) => g.students.length > 0); // a small campus may have one section per class
}

export const WEEKDAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
export const WEEKDAY_SHORT = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
export const periodsFor = (small: boolean) =>
  small ? ["৯:০০ - ১০:০০", "১০:৩০ - ১১:০০", "১১:০০ - ১১:৩০"] : ["৮:০০ - ৮:৪৫", "৮:৪৫ - ৯:৩০", "৯:৩০ - ১০:১৫", "১০:৪৫ - ১১:৩০", "১১:৩০ - ১২:১৫", "১২:১৫ - ১:০০"];

/** Which group is taught on a weekday (0 = Sunday) in a period, or null when free. */
export function lesson(groups: Group[], day: number, period: number) {
  if (groups.length === 1) return groups[0];
  if (groups.length === 2) return [groups[0], groups[0], groups[1], null, groups[0], null][period] ?? null;
  return [groups[0], groups[1], null, groups[2], groups[3], null][(period + day * 2) % 6] ?? null;
}

/* ---------- Calculations ---------- */

export const unpaidFor = (s: Student, month: string) => s.due > 0 && month > addMonths(THIS_MONTH, -s.due);

export const feesBilled = (students: Student[], month: string) => students.reduce((sum, s) => sum + (s.joined <= month ? s.fee : 0), 0);
export const feesCollected = (students: Student[], month: string) =>
  students.reduce((sum, s) => sum + (s.joined <= month && !unpaidFor(s, month) ? s.fee : 0), 0);
export const fundTotal = (ledger: FundEntry[], kind: "in" | "out", match: { fund?: Fund; month?: string } = {}) =>
  ledger.reduce((sum, e) => sum + (e.kind === kind && (!match.fund || e.fund === match.fund) && e.date.startsWith(match.month ?? "") ? e.amount : 0), 0);
export const fundBalance = (ledger: FundEntry[], fund: Fund) => fundTotal(ledger, "in", { fund }) - fundTotal(ledger, "out", { fund });
export const totalDue = (students: Student[]) => students.reduce((sum, s) => sum + s.fee * s.due, 0);

export const ATTENDANCE: Record<Attendance, { label: string; color: string }> = {
  present: { label: "উপস্থিত", color: "#257de0" },
  late: { label: "দেরিতে", color: "#f47230" },
  leave: { label: "ছুটিতে", color: "#00b894" },
  absent: { label: "অনুপস্থিত", color: "#f2a600" },
};
export const todayLabel = (today: Attendance | null) => (today ? ATTENDANCE[today].label : "নেওয়া হয়নি");
export const tally = (people: { today: Attendance | null }[]) =>
  (Object.keys(ATTENDANCE) as Attendance[]).map((key) => ({ key, ...ATTENDANCE[key], count: people.filter((p) => p.today === key).length }));

export { TODAY, THIS_MONTH };
