"use server";

import { readSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getSchool } from "@/lib/schools";
import type { Site, SiteCampus } from "@/lib/site-page";
import { slugProblem, TYPES } from "./data";
import { publicInfo } from "./site-fields";

export type SiteAnswer = "saved" | "signedOut" | "taken" | "failed";

const signedIn = async () => !!(await readSession("admin", "admin"));
const short = (v: unknown) => String(v ?? "").slice(0, 300);
const plain = (campuses: SiteCampus[]) => JSON.stringify(campuses.slice(0, 100).map((c) => ({ id: short(c.id), name: short(c.name), address: short(c.address) })));
const PICTURES = /\/pictures\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/g;

/** Keeps the public part of an institution's record, which its page at /slug is made from. isNew: the address must still be free. */
export async function saveSite({ slug, type, info, campuses, isNew }: Site & { isNew: boolean }): Promise<SiteAnswer> {
  try {
    if (!(await signedIn())) return "signedOut";
    if (slugProblem(String(slug), []) || slug.length > 40 || !Object.hasOwn(TYPES, type) || campuses.length === 0) return "failed";
    if (getSchool(slug)) return isNew ? "taken" : "saved";
    const content = JSON.stringify(publicInfo(info));
    if (content.length > 400_000) return "failed";
    const used = [...new Set([...content.matchAll(PICTURES)].map((m) => m[1]))];
    const client = await db().connect();
    try {
      await client.query("begin");
      const { rowCount } = await client.query(
        `insert into sites (slug, type, info, campuses) values ($1, $2, $3, $4)
         on conflict (slug) do ${isNew ? "nothing" : "update set type = excluded.type, info = excluded.info, campuses = excluded.campuses, updated_at = now()"}`,
        [slug, type, content, plain(campuses)]);
      if (rowCount) {
        await client.query("update pictures set slug = $1 where id = any($2::uuid[]) and slug is null", [slug, used]);
        // Pictures taken off the page, and those of forms that were never saved.
        await client.query("delete from pictures where (slug = $1 and not id = any($2::uuid[])) or (slug is null and created_at < now() - interval '2 days')", [slug, used]);
      }
      await client.query("commit");
      return rowCount ? "saved" : "taken";
    } catch (e) {
      await client.query("rollback");
      throw e;
    } finally {
      client.release();
    }
  } catch (e) {
    console.error("Saving a site failed:", e instanceof Error ? e.message : e);
    return "failed";
  }
}

/** Branches are changed on their own, from the institution's page. */
export async function saveSiteCampuses(slug: string, campuses: SiteCampus[]): Promise<SiteAnswer> {
  try {
    if (!(await signedIn())) return "signedOut";
    if (campuses.length === 0) return "failed";
    await db().query("update sites set campuses = $2, updated_at = now() where slug = $1", [String(slug), plain(campuses)]);
    return "saved";
  } catch (e) {
    console.error("Saving a site's branches failed:", e instanceof Error ? e.message : e);
    return "failed";
  }
}

/** Keeps one JPEG and answers where it is served. */
export async function addPicture(form: FormData): Promise<{ url: string } | { error: "signedOut" | "failed" }> {
  try {
    if (!(await signedIn())) return { error: "signedOut" };
    const file = form.get("picture");
    if (!(file instanceof Blob) || file.size > 950_000) return { error: "failed" };
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return { error: "failed" }; // not a JPEG
    const { rows } = await db().query("insert into pictures (bytes) values ($1) returning id", [bytes]);
    return { url: `/pictures/${rows[0].id}` };
  } catch (e) {
    console.error("Keeping a picture failed:", e instanceof Error ? e.message : e);
    return { error: "failed" };
  }
}
