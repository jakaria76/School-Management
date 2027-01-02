import "server-only";
import { cache } from "react";
import { db } from "./db";
import { getSchool, type School } from "./schools";
import { pageOf } from "./site-page";

/** What an institution's public page shows: a demo one from lib/schools.ts, any other as the super admin wrote it. */
export const pageFor = cache(async (slug: string): Promise<School | undefined> => {
  const demo = getSchool(slug);
  if (demo || slug.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return demo;
  const { rows } = await db().query("select slug, type, info, campuses from sites where slug = $1", [slug]);
  return rows[0] && pageOf(rows[0]);
});
