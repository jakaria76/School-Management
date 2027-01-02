import { digits, formatMonth, TYPES, type AdminCampus, type InstitutionType } from "./admin/data";
import { CARE_ICONS, CLUB_ICONS, colourOf, EXAM, OPEN, SHOWN, ticked } from "./admin/site-fields";
import { rowsOf, type Info } from "./panel/form";
import { mobile } from "./phone";
import type { School } from "./schools";

// Makes a landing page's record from what the super admin wrote. A part nobody wrote about is left empty,
// and the page leaves its section out.

export type SiteCampus = Pick<AdminCampus, "id" | "name" | "address">;
export type Site = { slug: string; type: InstitutionType; info: Info; campuses: SiteCampus[] };

const PLACES: Record<InstitutionType, [place: string, inside: string, of: string]> = {
  school: ["স্কুল", "স্কুলে", "স্কুলের"],
  kindergarten: ["স্কুল", "স্কুলে", "স্কুলের"],
  madrasa: ["মাদ্রাসা", "মাদ্রাসায়", "মাদ্রাসার"],
  college: ["কলেজ", "কলেজে", "কলেজের"],
  coaching: ["কোচিং সেন্টার", "কোচিং সেন্টারে", "কোচিং সেন্টারের"],
  training: ["প্রশিক্ষণ কেন্দ্র", "প্রশিক্ষণ কেন্দ্রে", "প্রশিক্ষণ কেন্দ্রের"],
};
const ARABIC = [["নূরানি", "نوراني"], ["নাজেরা", "ناظرة"], ["হিফজ", "حفظ"], ["ইবতেদায়ি", "ابتدائي"], ["দাখিল", "داخل"], ["আলিম", "عالم"], ["ফাজিল", "فاضل"], ["কামিল", "كامل"], ["কিতাব", "كتاب"], ["দাওরা", "حديث"], ["হাদিস", "حديث"]];
const NUMBERED = ["প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম", "অষ্টম", "নবম", "দশম", "একাদশ", "দ্বাদশ"];
const SHORT: Record<string, string> = { "প্লে": "প্লে", "নার্সারি": "না", "কেজি": "কেজি", ...Object.fromEntries(NUMBERED.map((c, i) => [c, digits(String(i + 1))])) };
const STAIRS = Object.keys(SHORT);

const className = (c: string) => (NUMBERED.includes(c) ? `${c} শ্রেণি` : c);
const paragraphs = (v?: string) => (v ?? "").split("\n").map((p) => p.trim()).filter(Boolean);
const list = (v = "") => v.split(/[,،\n]/).map((x) => x.trim()).filter(Boolean).join(", ");
/** "শিক্ষক" -> "শিক্ষকের", "সভাপতি" -> "সভাপতির" */
const possessive = (word: string) => word + (/[\u0995-\u09b9\u09dc-\u09df\u09bc]$/.test(word) ? "ের" : "র");
const dialled = (phone: string) => { const own = mobile(phone); return own ? `+88${own}` : phone.replace(/[^\d+]/g, ""); };
const gender = (v?: string) => (v === "মহিলা" ? "female" : "male") as "male" | "female";
const PICTURE = /^\/(pictures\/[0-9a-f-]{36}|demo\/[\w-]+\.(svg|jpg))$/;
const image = (v?: string) => (v && PICTURE.test(v) ? v : "");
const portrait = (v?: string) => image(v) || (v?.startsWith("data:image/jpeg;base64,") ? v : undefined);
const web = (v?: string) => (v && /^https?:\/\//.test(v) ? v : undefined);
const dated = (date = "") => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? { day: digits(String(Number(date.slice(8)))), month: formatMonth(date).split(" ")[0], year: digits(date.slice(0, 4)) } : { day: "", month: "", year: "" });

/** Where the sun stands at "ফজরের পর" or "৮:০০". after: the hour before it, as a day only goes on. */
function hourOf(time: string, after: number) {
  const prayer = ([["ফজর", 5.8], ["যোহর", 13.2], ["জোহর", 13.2], ["আসর", 16], ["মাগরিব", 18.5], ["এশা", 20]] as const).find(([name]) => time.includes(name));
  if (prayer) return prayer[1];
  const [h, m = 0] = time.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).split(":").map((x) => parseInt(x, 10));
  if (!Number.isFinite(h)) return after;
  const hour = h + (m || 0) / 60;
  return hour < after && hour < 12 ? hour + 12 : hour;
}

/** From September on, people ask about next year. */
function comingYear() {
  const now = new Date();
  return String(now.getFullYear() + (now.getMonth() >= 8 ? 1 : 0));
}

export function pageOf({ slug, type, info: i, campuses }: Site): School {
  const madrasa = type === "madrasa";
  const small = type === "kindergarten";
  const business = type === "coaching" || type === "training";
  const [place, inside, of] = PLACES[type];
  const classes = ticked(i.classes);
  const taught = classes.length > 3 && !madrasa && type !== "training" ? `${className(classes[0])} থেকে ${className(classes.at(-1)!)}` : classes.slice(0, 4).map(className).join(", ");
  const address = i.address ?? "";
  const phone = digits(i.phone ?? "");
  const phoneHref = dialled(i.phone ?? "");
  const head = { name: i.headName ?? "", role: i.headRole || "প্রধান", gender: gender(i.headGender), photo: portrait(i.headPhoto) };
  const counts = ([[i.expectStudents, madrasa ? "জন ছাত্র-ছাত্রী" : small ? "জন শিশু" : "জন শিক্ষার্থী"], [i.expectTeachers, madrasa ? "জন উস্তাদ" : "জন শিক্ষক"], [i.classSize, "জন, প্রতি ক্লাসে সর্বোচ্চ"]] as const).filter(([n]) => Number(n) > 0);
  const official: [string, string | undefined][] = [["ইআইআইএন (EIIN)", i.eiin && digits(i.eiin)], ["শিক্ষা বোর্ড", i.board], ["পড়ানোর ভাষা", i.medium], ["সাপ্তাহিক ছুটি", i.weekend]];
  const drawn = small ? "bd-kg-plain" : madrasa ? "bd-madrasa" : "bd-school-plain"; // plain: no name on the building
  const hero = image(i.heroPhoto);
  let hour = 0;

  return {
    slug, type, classes,
    terms: { place, in: inside, of, head: head.role, headOf: possessive(head.role) },
    name: i.name, nameEn: i.nameEn, logo: portrait(i.logoPhoto),
    tagline: i.motto || taught || TYPES[type],
    theme: { ...colourOf(type, i.colour), radius: small ? "1.25rem" : madrasa ? "0.5rem" : "0.375rem" },
    campuses: campuses.map((c, n) => ({
      ...c, phone, phoneHref, mapQuery: n === 0 && campuses.length === 1 ? [address, i.upazila, i.district].filter(Boolean).join(", ") : c.address,
      teachers: n > 0 ? [] : [
        { name: head.name, role: head.role, gender: head.gender, photo: head.photo, subject: "" },
        ...rowsOf(i.teachers).map((t) => ({ name: t.name ?? "", role: t.role ?? "", subject: t.subject ?? "", gender: gender(t.gender), photo: portrait(t.photo) })),
      ],
    })),
    hero: {
      title: i.headline || i.name, text: i.intro || [taught, address].filter(Boolean).join(", "),
      ...(hero ? { image: hero } : { image: `/demo/${drawn}.svg`, share: `/demo/${drawn}.jpg`, scene: !madrasa }),
    },
    official: official.filter(([, v]) => v).map(([label, value]) => ({ label, value: value! })),
    facts: [
      ...counts.map(([n, label]) => ({ value: digits(String(Number(n))), count: Number(n), label })),
      ...(i.hostel === "আছে" && counts.length < 3 ? [{ value: "আবাসিক", label: "থাকা ও খাওয়ার ব্যবস্থা" }] : []),
      ...(i.founded ? [{ value: digits(i.founded), label: "সালে প্রতিষ্ঠিত" }] : []),
    ].slice(0, 4),
    about: {
      title: i.aboutTitle || "আমাদের কথা", paragraphs: paragraphs(i.about), points: rowsOf(i.aboutPoints).map((p) => p.text).filter(Boolean),
      image: image(i.aboutPhoto) || (small ? "/demo/bd-kg-story.svg" : madrasa ? "/demo/bd-rehal.svg" : "/demo/bd-classroom.svg"), imageAlt: "",
    },
    head: { title: `${possessive(head.role)} কথা`, ...head, message: paragraphs(i.headMessage) },
    verse: madrasa ? { arabic: "رَّبِّ زِدْنِي عِلْمًا", meaning: "হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।", source: "সুরা ত্ব-হা, আয়াত ১১৪" } : undefined,
    hifz: madrasa && rowsOf(i.hifz).length > 0 ? { title: "হিফজ বিভাগ", text: i.hifzText ?? "", stages: rowsOf(i.hifz).map((s) => ({ name: s.name ?? "", text: s.text ?? "" })) } : undefined,
    donation: madrasa && rowsOf(i.funds).length > 0 ? { title: "মাদ্রাসার পাশে দাঁড়ান", text: i.fundText ?? "", funds: rowsOf(i.funds).map((f) => ({ name: f.name ?? "", text: f.text ?? "" })) } : undefined,
    levelsIntro: "",
    levels: rowsOf(i.levels).map((l) => {
      const [a, b] = [STAIRS.indexOf(l.from), STAIRS.indexOf(l.to)];
      const range = l.from ? (l.to && l.to !== l.from ? `${l.from} থেকে ${l.to}` : className(l.from)) : (l.range ?? "");
      return {
        name: l.name ?? "", range, text: l.text ?? "", subjects: list(l.subjects),
        ...(madrasa && { arabic: ARABIC.find(([bangla]) => l.name?.includes(bangla))?.[1] ?? "علم" }),
        ...(a >= 0 && b >= a && { classes: STAIRS.slice(a, b + 1).map((c) => ({ name: className(c), short: SHORT[c] })) }),
      };
    }),
    day: rowsOf(i.day).filter((d) => d.time).map((d) => ({ time: digits(d.time), title: d.title ?? "", text: d.text ?? "", hour: (hour = hourOf(d.time, hour)) })),
    facilities: rowsOf(i.facilities).map((f) => ({ title: f.title ?? "", text: f.text ?? "", image: image(f.photo), alt: "" })),
    clubs: rowsOf(i.clubs).map((c) => ({ name: c.name ?? "", when: c.when ?? "", icon: CLUB_ICONS[c.icon as keyof typeof CLUB_ICONS] })),
    year: rowsOf(i.year).map((m) => ({ month: m.month ?? "", title: m.title ?? "", exam: m.exam === EXAM })),
    care: (small || madrasa) && rowsOf(i.care).length > 0 ? rowsOf(i.care).map((c) => ({ icon: CARE_ICONS[c.icon as keyof typeof CARE_ICONS] ?? "staff", title: c.title ?? "", text: c.text ?? "" })) : undefined,
    bag: rowsOf(i.bag).length > 0 ? rowsOf(i.bag).map((b) => b.text ?? "") : undefined,
    gallery: rowsOf(i.gallery).map((g) => ({ image: image(g.photo), caption: g.caption ?? "" })).filter((g) => g.image),
    notices: rowsOf(i.notices).filter((n) => n.title).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")).map((n, k) => {
      const body = paragraphs(n.body);
      return { id: n.id || String(k + 1), ...dated(n.date), title: n.title, text: body[0] ?? "", body };
    }),
    events: rowsOf(i.events).sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "")).map((e) => {
      const { day, month, year } = dated(e.date);
      return { day, month: `${month} ${year}`, title: e.title ?? "", text: e.text ?? "", image: image(e.photo) || undefined };
    }),
    admission: {
      open: i.admitOpen === OPEN, session: digits(i.admitYear || comingYear()), note: i.admitNote ?? "",
      steps: rowsOf(i.admitSteps).map((s) => ({ title: s.title ?? "", text: s.text ?? "" })),
      dates: rowsOf(i.admitDates).map((d) => { const { day, month, year } = dated(d.date); return { label: d.label ?? "", date: `${day} ${month} ${year}` }; }),
      classes: (ticked(i.admitClasses).length > 0 ? ticked(i.admitClasses) : classes).map(className),
    },
    faq: rowsOf(i.faq).map((f) => ({ q: f.q ?? "", a: f.a ?? "" })),
    contact: { address, phone, phoneHref, email: i.email ?? "", hours: i.hours ?? "", mapQuery: address, whatsapp: i.whatsapp && dialled(i.whatsapp).replace("+", ""), facebook: web(i.facebook) },
    without: [...((i.recitation ? i.recitation === SHOWN : !business) ? [] : ["recitation" as const]), ...((i.anthem ? i.anthem === SHOWN : !business) ? [] : ["anthem" as const])],
  };
}
