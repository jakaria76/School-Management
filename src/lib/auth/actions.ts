"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { mobile } from "@/lib/phone";
import { company } from "@/lib/site";
import { checkPassword } from "./password";
import type { Choice, Role } from "./roles";
import { choicesOf, endSession, readSession, startSession } from "./session";

// Wrong passwords allowed in a quarter of an hour. A whole school may share one network address.
const LIMITS = { both: 5, phone: 30, ip: 100 };
const WINDOW = "interval '15 minutes'";

export type LoginAnswer = { error: "wrong" | "wait" | "elsewhere" | "down" } | { choices: Choice[] } | { role: Role };
type Login = { place: string; phone: string; password: string; remember: boolean; choice?: string };

/** choice: which panel, when the number opens several; the password is checked again with it. */
export async function logIn(input: Login): Promise<LoginAnswer> {
  const place = String(input.place);
  const phone = mobile(String(input.phone));
  const password = String(input.password).slice(0, 200);
  if (!phone) return { error: "wrong" };
  try {
    const head = await headers();
    const ip = head.get("x-real-ip") ?? head.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
    const keys = { both: `${phone} ${ip}`, phone, ip: `ip ${ip}` };
    // Counted as wrong until it proves right, so that many tries sent at once do not slip past the limit.
    const attempt = randomUUID();
    await db().query("insert into login_fails (try, key) select $1, unnest($2::text[])", [attempt, Object.values(keys)]);
    const fails = (await db().query(`select key, count(*)::int n from login_fails where key = any($1) and at > now() - ${WINDOW} group by key`, [Object.values(keys)])).rows;
    if ((Object.keys(keys) as (keyof typeof keys)[]).some((k) => (fails.find((f) => f.key === keys[k])?.n ?? 0) > LIMITS[k])) {
      await db().query("delete from login_fails where try = $1", [attempt]); // trying on does not make the wait longer
      return { error: "wait" };
    }

    // Demo numbers and their well-known password open nothing once real records are kept.
    const account = (await db().query("select id, password_hash from accounts where phone = $1 and (not demo or $2)", [phone, company.demo])).rows[0];
    if (!(await checkPassword(password, account?.password_hash))) {
      await db().query(`delete from login_fails where at < now() - ${WINDOW}`);
      return { error: "wrong" };
    }
    await db().query("delete from login_fails where try = $1 or key = $2", [attempt, keys.both]);

    const choices = await choicesOf(account.id, place);
    if (choices.length === 0) return { error: "elsewhere" };
    const chosen = choices.length === 1 ? choices[0] : choices.find((c) => c.id === input.choice);
    if (!chosen) {
      const t = await getT();
      return { choices: choices.map((c) => ({ ...c, name: t(c.name), detail: t(c.detail) })) };
    }
    await startSession(place, chosen, input.remember === true);
    return { role: chosen.role };
  } catch (e) {
    console.error("Login failed:", e);
    return { error: "down" };
  }
}

/** Opens another panel of the same number, such as a brother's or sister's. */
export async function switchTo(place: string, from: Role, id: string): Promise<Role | null> {
  const session = await readSession(String(place), from);
  const chosen = session?.choices.find((c) => c.id === id);
  if (!session || !chosen) return null;
  await startSession(String(place), chosen, session.remember);
  return chosen.role;
}

export async function logOut(place: string, role: Role) {
  await endSession(String(place), role);
}
