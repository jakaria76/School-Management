import "server-only";
import { cookies } from "next/headers";
import { asLang, LANG_COOKIE } from "./lang";
import type { School } from "@/lib/schools";
import { pageFor } from "@/lib/sites";
import { translateAll, translator, type Translate } from "./translate";

export const getLang = async () => asLang((await cookies()).get(LANG_COOKIE)?.value);

let english: Promise<Translate> | undefined;
/** For public pages and titles: turns Bangla text into the visitor's language. */
export async function getT(): Promise<Translate> {
  if ((await getLang()) === "bn") return (text) => text;
  english ??= Promise.all([import("./en-site"), import("./en-panel")]).then(([{ site }, { panel }]) => translator({ ...panel, ...site }));
  return english;
}

/** A school's own words in the visitor's language. For pages to read only: the panels work with the records as written. */
export async function shownSchool(slug: string): Promise<School | undefined> {
  const t = await getT(); // first: reading the cookie keeps these pages from being made while building
  const school = await pageFor(slug);
  return school && translateAll(school.nameEn && (await getLang()) === "en" ? { ...school, name: school.nameEn } : school, t);
}
