// The Bangla calendar as Bangladesh has kept it since 2019: six months of 31 days, then 30,
// with Falgun 29, or 30 in a leap year. The year begins on 14 April.
const MONTHS = [["বৈশাখ", "Boishakh", 31], ["জ্যৈষ্ঠ", "Joishtho", 31], ["আষাঢ়", "Asharh", 31], ["শ্রাবণ", "Srabon", 31], ["ভাদ্র", "Bhadro", 31], ["আশ্বিন", "Ashwin", 31], ["কার্তিক", "Kartik", 30], ["অগ্রহায়ণ", "Ogrohayon", 30], ["পৌষ", "Poush", 30], ["মাঘ", "Magh", 30], ["ফাল্গুন", "Falgun", 29], ["চৈত্র", "Choitro", 30]] as const;
const DAY = 86_400_000;

/** Today in Dhaka by both calendars: "শনিবার, ২ জানুয়ারি ২০২৭" and "১৮ পৌষ ১৪৩৩". */
export function today(lang: "bn" | "en", now = new Date()) {
  const locale = lang === "bn" ? "bn-BD" : "en-GB";
  const common = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" }).format(now);
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(now).split("-").map(Number);
  const start = m > 4 || (m === 4 && d >= 14) ? y : y - 1;
  const leap = new Date(Date.UTC(start + 1, 1, 29)).getUTCMonth() === 1;
  let left = (Date.UTC(y, m - 1, d) - Date.UTC(start, 3, 14)) / DAY;
  let i = 0;
  for (; i < 11; i++) {
    const length = MONTHS[i][2] + (i === 10 && leap ? 1 : 0);
    if (left < length) break;
    left -= length;
  }
  const n = (v: number) => v.toLocaleString(locale, { useGrouping: false });
  return { common, bangla: `${n(left + 1)} ${MONTHS[i][lang === "bn" ? 0 : 1]} ${n(start - 593)}` };
}
