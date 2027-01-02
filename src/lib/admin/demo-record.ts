import { CHECK_BREAK, type Info } from "@/lib/panel/form";
import type { InstitutionType } from "./data";
import { institutionSteps, papersFor } from "./record";

type Facts = [nameEn: string, founded: string, district: string, upazila: string, postcode: string, gender: "পুরুষ" | "মহিলা", operator: string, board?: string];
const FACTS: Record<string, Facts> = {
  "demo-school": ["Alokdhara Model School", "1998", "ঢাকা", "মিরপুর", "1216", "মহিলা", "রাশেদ মাহমুদ", "ঢাকা শিক্ষা বোর্ড"],
  "demo-kindergarten": ["Rongin Pakhi Kindergarten", "2012", "ঢাকা", "ধানমন্ডি", "1205", "মহিলা", "তানজিলা আক্তার"],
  "nobodoy-school": ["Nobodoy High School", "1985", "কুমিল্লা", "আদর্শ সদর", "3500", "পুরুষ", "জাহিদ হাসান", "কুমিল্লা শিক্ষা বোর্ড"],
  "medha-coaching": ["Medha Coaching Centre", "2015", "ঢাকা", "তেজগাঁও", "1215", "পুরুষ", "ইমরান হোসেন"],
  "darul-ilm": ["Darul Ilm Madrasa", "2004", "চট্টগ্রাম", "পাঁচলাইশ", "4203", "পুরুষ", "হাফেজ সালমান", "বেফাকুল মাদারিস"],
  "shapla-kg": ["Shapla Kindergarten", "2017", "ঢাকা", "উত্তরা", "1230", "মহিলা", ""],
  "padma-college": ["Padma City College", "1991", "রাজশাহী", "বোয়ালিয়া", "6000", "পুরুষ", "মাসুদ রানা", "রাজশাহী শিক্ষা বোর্ড"],
  "skill-hub": ["Skill Hub Training Centre", "2019", "সিলেট", "কোতোয়ালি", "3100", "মহিলা", "রুবেল আহমেদ"],
  "shishu-kanon": ["Shishu Kanon School", "2020", "খুলনা", "খুলনা সদর", "9100", "পুরুষ", ""],
};

/** The long record of a demo institution. Those without an operator are still being filled in. */
export function demoRecord(slug: string, type: InstitutionType, n: number, joined: string, students: number, teachers: number, method: string): Info {
  const [nameEn, founded, district, upazila, postcode, headGender, operator, board] = FACTS[slug];
  const fields = institutionSteps(type).flatMap((s) => s.sections.flatMap((x) => x.fields));
  const first = (key: string) => fields.find((f) => f.key === key)?.options?.[0] ?? "";
  const begun: Info = { nameEn, founded, district, upazila, postcode, headGender, classes: fields.find((f) => f.key === "classes")!.options!.join(CHECK_BREAK), expectStudents: String(students), expectTeachers: String(teachers) };
  if (!operator) return begun;
  const business = type === "coaching" || type === "training";
  return {
    ...begun,
    owner: type === "kindergarten" || business ? first("owner") : "বেসরকারি", forWhom: first("forWhom"), medium: first("medium"),
    ...(business ? { trade: `TRAD-${104200 + n * 37}`, tradeUntil: "২০২৬-২০২৭" } : { regNo: `REG-${2200 + n * 41}`, ...(board && { board }), ...(type !== "kindergarten" && type !== "madrasa" && { eiin: String(990010 + n) }) }),
    papers: papersFor(type).slice(0, n % 2 ? undefined : -1).join(CHECK_BREAK),
    email: `office@${slug}.example`, headNid: String(9900000000 + n * 7919),
    opName: operator, opRole: "অফিস সহকারী", opPhone: `01900-0009${10 + n}`,
    session: first("session"), shift: first("shift"), weekend: type === "madrasa" ? "শুধু শুক্রবার" : first("weekend"),
    billName: operator, billPhone: `01900-0009${10 + n}`, billBy: method, contractNo: `BS-${joined.slice(0, 4)}-${String(n + 1).padStart(3, "0")}`, contractDate: joined,
  };
}
