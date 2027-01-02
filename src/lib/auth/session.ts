import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import type { Choice, Role, Who } from "./roles";

// Each panel signs in for itself, so a teacher's and a student's can be open side by side.
const cookieName = (place: string, role: Role) => `in-${place}-${role}`;
const hashOf = (token: string) => {
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is missing. See .env.example.");
  return createHmac("sha256", process.env.SESSION_SECRET).update(token).digest("hex");
};
const HOUR = 3600;

type Session = Who & { account: string; remember: boolean; choices: Choice[] };

/** Whoever is signed in to this panel, or null. Every server action must call this itself. */
export const readSession = cache(async (place: string, role: Role): Promise<Session | null> => {
  const token = (await cookies()).get(cookieName(place, role))?.value;
  if (!token) return null;
  const { rows } = await db().query(
    `select a.id, a.account_id account, a.campus, a.person, s.remember from sessions s join access a on a.id = s.access_id
     where s.token_hash = $1 and s.expires_at > now() and a.place = $2 and a.role = $3`, [hashOf(token), place, role]);
  return rows[0] ? { role, ...rows[0], choices: await choicesOf(rows[0].account, place) } : null;
});

/** Every panel of one institution that the account opens. */
export async function choicesOf(account: string, place: string): Promise<Choice[]> {
  const { rows } = await db().query(
    `select id, role, name, detail from access where account_id = $1 and place = $2
     order by array_position(array['admin', 'head', 'teacher', 'student'], role), person`, [account, place]);
  return rows;
}

/** remember: stays signed in after the browser is closed. */
export async function startSession(place: string, { id, role }: Choice, remember: boolean) {
  await endSession(place, role);
  const token = randomBytes(32).toString("base64url");
  const seconds = remember ? 30 * 24 * HOUR : 12 * HOUR;
  await db().query("insert into sessions (token_hash, access_id, remember, expires_at) values ($1, $2, $3, now() + $4 * interval '1 second')", [hashOf(token), id, remember, seconds]);
  (await cookies()).set(cookieName(place, role), token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: `/${place}`, ...(remember && { maxAge: seconds }),
  });
}

export async function endSession(place: string, role: Role) {
  const jar = await cookies();
  const token = jar.get(cookieName(place, role))?.value;
  if (!token) return;
  await db().query("delete from sessions where token_hash = $1 or expires_at < now()", [hashOf(token)]);
  jar.delete({ name: cookieName(place, role), path: `/${place}` });
}
