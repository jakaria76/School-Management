// Bangla is the language the software is written in, and the Bangla text is the key to its English.
// A key may hold {} for anything and {#} for a number: "{#} জন শিক্ষার্থী" -> "{} student{s}".
// In the English, {} takes the next piece, {2} the second, {s} adds an s unless the number is
// one ({s2}: unless the second is), {es} the same with es, and {c} a class: "Six" -> "Class Six".
// One Bangla word that needs two English ones is told apart by an unseen \u200c at its end:
// "শ্রেণি" is "Class" beside a value and "শ্রেণি\u200c" is "Classes" in the menu.

export type Lang = "bn" | "en";
export type Words = Record<string, string>;
export type Translate = (text: string) => string;

const BANGLA = /[\u0980-\u09ff]/;
const NUMBER = "[৳০-৯0-9][০-৯0-9.,:%/+-]*";
export const western = (v: string) => v.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
const CLASS_NAME = /^(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve)\b/;
export const inClass = (name: string) => (CLASS_NAME.test(name) ? `Class ${name}` : name);

const PART = "ভোর|সকাল|দুপুর|বিকাল|সন্ধ্যা|রাত";
const CLOCK = new RegExp(`^(${PART}) ([০-৯]{1,2}:[০-৯]{2})(?: থেকে (?:(${PART}) )?([০-৯]{1,2}:[০-৯]{2}))?$`);
function clock(part: string, time: string) {
  const hour = parseInt(western(time), 10);
  const morning = part === "ভোর" || part === "সকাল" || (part === "রাত" && (hour === 12 || hour < 4));
  return `${western(time)} ${morning ? "AM" : "PM"}`;
}

const escape = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SLOT = /\{#?\}/;

export function translator(words: Words): Translate {
  const known = new Map(Object.entries(words));
  const months = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"].join("|");
  const DATE = new RegExp(`^(?:([০-৯]{1,2}) )?(${months})(?: ([০-৯]{4}))?$`);
  // The most telling pattern first: the one with the most Bangla of its own.
  const patterns = Object.keys(words).filter((k) => SLOT.test(k)).map((key) => {
    const pieces = key.split(SLOT);
    return {
      english: words[key],
      longest: pieces.reduce((a, b) => (b.length > a.length ? b : a)),
      weight: pieces.join("").replace(/[^\u0980-\u09ff]/g, "").length + (key.match(/\{#\}/g)?.length ?? 0) / 10,
      test: new RegExp(`^${escape(key).replace(/\\\{#\\\}/g, `(${NUMBER}|)`).replace(/\\\{\\\}/g, "([^]*?)")}$`),
    };
  }).sort((a, b) => b.weight - a.weight);
  const done = new Map<string, string>();

  function fill(english: string, found: string[]) {
    let next = 0;
    return english.replace(/\{(s|es|c)?(\d*)\}/g, (_, kind: string | undefined, at: string) => {
      if (kind === "s" || kind === "es") return /^[1১]$/.test(found[at ? Number(at) - 1 : 0]?.trim()) ? "" : kind;
      const value = translate(found[at ? Number(at) - 1 : next++] ?? "");
      return kind === "c" ? inClass(value) : value;
    });
  }

  function look(text: string): string {
    const exact = known.get(text);
    if (exact !== undefined) return exact;
    if (!/[\u0980-\u09e5\u09f0-\u09ff]/.test(text.replace(/৳/g, ""))) return western(text); // figures only
    const time = CLOCK.exec(text);
    if (time) return time[4] ? `${clock(time[1], time[2])} to ${clock(time[3] ?? time[1], time[4])}` : clock(time[1], time[2]);
    const date = DATE.exec(text);
    if (date) return [date[1] && western(date[1]), known.get(date[2]) ?? date[2], date[3] && western(date[3])].filter(Boolean).join(" ");
    for (const p of patterns) {
      if (!text.includes(p.longest)) continue;
      const found = p.test.exec(text);
      if (found) return fill(p.english, found.slice(1));
    }
    // A piece of a sentence: "রেহানা পারভীন, " before a phone number.
    const edge = /^([,:;]?\s*)([^]*?)(\s*[,:;]?)$/.exec(text)!;
    if (edge[2] && edge[2] !== text) return edge[1] + translate(edge[2]) + edge[3];
    if (/^\([^()]*\)$/.test(text)) return `(${translate(text.slice(1, -1))})`;
    // Lists, notes in brackets, and names put together from known words.
    for (const mark of ["\n", ", ", " (", ": ", " | ", " - ", "/", ")"]) if (text.includes(mark)) return text.split(mark).map(translate).join(mark);
    const parts = text.split(" ").map((w) => known.get(w) ?? (BANGLA.test(w) && !/^[০-৯.,:%৳]+$/.test(w) ? null : western(w)));
    if (parts.length > 1 && parts.every((p) => p !== null)) return parts.join(" ").replace(/ {2,}/g, " ").trim();
    return western(text); // something typed in Bangla stays as it is
  }

  function translate(text: string): string {
    if (!text || !BANGLA.test(text)) return text;
    let out = done.get(text);
    if (out === undefined) {
      const [, before, middle, after] = /^(\s*)([^]*?)(\s*)$/.exec(text)!;
      const english = look(middle.includes("\n") ? middle : middle.replace(/\s+/g, " "));
      // A piece left out in English must not leave its space before a comma.
      out = (english || !middle ? before : "") + english + after;
      if (done.size > 20_000) done.clear();
      done.set(text, out);
    }
    return out;
  }
  return translate;
}

/** Every text inside a record, for the public pages. */
export function translateAll<T>(value: T, t: Translate): T {
  if (typeof value === "string") return t(value) as T;
  if (Array.isArray(value)) return value.map((v) => translateAll(v, t)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translateAll(v, t)])) as T;
  return value;
}
