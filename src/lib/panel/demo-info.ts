import type { InstitutionType } from "@/lib/admin/data";
import { CHECK_BREAK, type Info } from "./form";

const FATHERS = ["কামাল", "জসিম", "রফিকুল", "শফিকুল", "মনিরুল", "হারুনুর", "আনোয়ার", "নজরুল", "মিজানুর"];
const MOTHERS = ["রোকসানা", "শিরিন", "নাসরিন", "সেলিনা", "শাহনাজ", "রাবেয়া", "মমতাজ"];
const HINDU = { surnames: ["দাস", "রায়"], fathers: ["সুভাষ", "তপন", "রতন", "স্বপন"], mothers: ["মিনতি", "শিখা", "গীতা", "সবিতা"] };
const JOBS = ["ব্যবসা", "বেসরকারি চাকরি", "শিক্ষকতা", "সরকারি চাকরি", "প্রবাসী", "কৃষিকাজ"];
const VILLAGES = ["নয়াপাড়া, দেবিদ্বার, কুমিল্লা", "চরপাড়া, ত্রিশাল, ময়মনসিংহ", "উত্তরপাড়া, শিবপুর, নরসিংদী", "মধ্যপাড়া, ভাঙ্গা, ফরিদপুর", "পূর্বপাড়া, সেনবাগ, নোয়াখালী", "দক্ষিণপাড়া, মির্জাপুর, টাঙ্গাইল"];
const BLOOD = ["O+", "B+", "A+", "AB+", "O+", "B+", "O-"];
const bangla = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

type Person = { id: string; name: string; phone: string; residential: boolean; hifz: number | null };

/** Admission answers for a demo student. chance(k) gives the same 0 to 1 each time for one student and k. */
export function demoInfo(s: Person, type: InstitutionType, age: number, area: string, chance: (k: number) => number): Info {
  const pick = (list: string[], k: number) => list[Math.floor(chance(k) * list.length)];
  const small = type === "kindergarten";
  const madrasa = type === "madrasa";
  const surname = s.name.split(" ").at(-1)!;
  const hindu = !madrasa && HINDU.surnames.includes(surname);
  const fatherName = hindu ? `${pick(HINDU.fathers, 2)} ${surname}` : `${pick(FATHERS, 2)} ${madrasa ? pick(["ইসলাম", "হোসেন", "রহমান", "হক"], 3) : surname}`;
  const motherName = hindu ? `${pick(HINDU.mothers, 4)} রানী ${surname}` : `${pick(MOTHERS, 4)} ${pick(["বেগম", "আক্তার", "সুলতানা"], 5)}`;
  const born = `${2026 - age}-${String(1 + Math.floor(chance(6) * 12)).padStart(2, "0")}-${String(1 + Math.floor(chance(7) * 28)).padStart(2, "0")}`;
  const motherPhone = `01800-${String(200000 + Number(s.id) % 100000).slice(-6)}`;
  return {
    guardian: "father", born, birthReg: `${born.slice(0, 4)}2690243${s.id}`,
    fatherName, fatherPhone: s.phone, fatherJob: pick(JOBS, 8),
    motherName, motherPhone, motherJob: chance(9) < 0.7 ? "গৃহিণী" : "শিক্ষকতা",
    ...(small && { pickup1Name: motherName, pickup1Relation: "মা", pickup1Phone: motherPhone }),
    ...(madrasa && { quran: s.hifz !== null ? "হিফজ চলছে" : pick(["কায়দা", "আমপারা", "নাজেরা চলছে", "নাজেরা শেষ"], 10), orphan: "না" }),
    ...(s.residential && { room: bangla(101 + Math.floor(chance(11) * 30)), bed: bangla(1 + Math.floor(chance(12) * 8)) }),
    address: `বাসা ${bangla(1 + Math.floor(chance(13) * 60))}, রোড ${bangla(1 + Math.floor(chance(14) * 14))}, ${area}`,
    homeAddress: `গ্রাম ${pick(VILLAGES, 15)}`,
    blood: pick(BLOOD, 16), height: String(Math.round(76 + age * 5.8 + chance(17) * 8)), weight: String(Math.round(7 + age * 2.6 + chance(18) * 5)),
    papers: ["জন্ম নিবন্ধনের কপি", "পাসপোর্ট সাইজ ছবি", ...(chance(19) < 0.7 ? ["অভিভাবকের এনআইডির কপি"] : [])].join(CHECK_BREAK),
  };
}

const DEGREES: Record<string, string> = { বাংলা: "এমএ (বাংলা)", ইংরেজি: "এমএ (ইংরেজি)", গণিত: "এমএসসি (গণিত)", পদার্থবিজ্ঞান: "এমএসসি (পদার্থবিজ্ঞান)", আইসিটি: "বিএসসি (কম্পিউটার বিজ্ঞান)" };
const UNIVERSITIES = ["ঢাকা বিশ্ববিদ্যালয়", "জাতীয় বিশ্ববিদ্যালয়", "জগন্নাথ বিশ্ববিদ্যালয়", "ইডেন মহিলা কলেজ"];

/** Answers for a demo teacher; chance as above. */
export function demoTeacherInfo(t: { id: string; gender: "male" | "female"; subject: string }, type: InstitutionType, area: string, chance: (k: number) => number): Info {
  const pick = (list: string[], k: number) => list[Math.floor(chance(k) * list.length)];
  const madrasa = type === "madrasa";
  const age = 27 + Math.floor(chance(1) * 25);
  const years = 1 + Math.floor(chance(2) * (age - 25));
  const day = (year: number, k: number) => `${year}-${String(1 + Math.floor(chance(k) * 12)).padStart(2, "0")}-${String(1 + Math.floor(chance(k + 1) * 28)).padStart(2, "0")}`;
  const here = Math.min(years, 1 + Math.floor(chance(3) * 8));
  const degree = DEGREES[t.subject] ?? (madrasa ? "দাওরায়ে হাদিস" : "বিএ (অনার্স)");
  return {
    joined: day(2026 - here, 4), contract: chance(6) < 0.75 ? "স্থায়ী" : "অস্থায়ী",
    ...(madrasa ? { stay: chance(7) < 0.4 ? "আবাসিক" : "অনাবাসিক" } : { shift: pick(["প্রভাতি", "দিবা"], 7) }),
    salary: String(14000 + Math.floor(chance(8) * 20) * 1000),
    born: day(2026 - age, 9), marital: chance(11) < 0.8 ? "বিবাহিত" : "অবিবাহিত", nid: `${4100000 + Math.floor(chance(12) * 800000)}${t.id.slice(1).padStart(3, "0").slice(-3)}`,
    fatherName: `${pick(FATHERS, 13)} ${pick(["ইসলাম", "হোসেন", "রহমান", "হক"], 14)}`, motherName: `${pick(MOTHERS, 15)} বেগম`,
    degree, degreeFrom: madrasa && !DEGREES[t.subject] ? "দারুল উলুম হাটহাজারী" : t.gender === "male" ? pick(UNIVERSITIES.slice(0, 3), 16) : pick(UNIVERSITIES, 16), degreeYear: String(2026 - age + 25),
    ...(!madrasa && chance(17) < 0.5 && { training: type === "kindergarten" ? "প্রাক-প্রাথমিক" : "বিএড" }), years: String(years),
    address: `বাসা ${bangla(1 + Math.floor(chance(18) * 60))}, রোড ${bangla(1 + Math.floor(chance(19) * 14))}, ${area}`, homeAddress: `গ্রাম ${pick(VILLAGES, 20)}`,
    blood: pick(BLOOD, 21), papers: ["এনআইডির কপি", "পাসপোর্ট সাইজ ছবি", "শিক্ষা সনদের কপি", ...(chance(22) < 0.5 ? ["নিয়োগপত্র"] : [])].join(CHECK_BREAK),
  };
}
