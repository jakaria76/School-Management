// Makes the tables and puts the demo people in. Run with: npm run db:setup
// Real accounts are left alone; the demo ones are made afresh, which signs them out.
import { readFileSync } from "node:fs";
import { hashPassword } from "../src/lib/auth/password";
import { DEMO_ADMIN, DEMO_PASSWORD } from "../src/lib/auth/roles";
import { db } from "../src/lib/db";
import { demoPeople, demoSample } from "../src/lib/panel/accounts";
import { getSchools } from "../src/lib/schools";
import { company } from "../src/lib/site";

async function main() {
  const people = [
    { place: "admin", role: "admin", campus: "", person: "admin", name: "সুপার অ্যাডমিন", phone: DEMO_ADMIN, detail: company.name },
    ...getSchools().flatMap((s) => demoPeople(s).map((p) => ({ place: s.slug, ...p }))),
    ...getSchools().flatMap((s) => demoSample(s).map((p) => ({ place: s.slug, ...p, phone: DEMO_ADMIN }))),
  ];
  const client = await db().connect();
  try {
    await client.query("begin");
    await client.query(readFileSync("db/schema.sql", "utf8"));
    await client.query("delete from accounts where demo");
    if (company.demo) {
      // Their password is no secret, so one hash does for all. Real accounts each get a salt of their own.
      const rows = JSON.stringify(people);
      await client.query(
        `insert into accounts (phone, name, password_hash, demo)
         select distinct on (phone) phone, name, $2, true from jsonb_to_recordset($1::jsonb) as p(phone text, name text)`, [rows, await hashPassword(DEMO_PASSWORD)]);
      await client.query(
        `insert into access (account_id, place, role, campus, person, name, detail)
         select a.id, p.place, p.role, p.campus, p.person, p.name, p.detail
         from jsonb_to_recordset($1::jsonb) as p(place text, role text, campus text, person text, name text, phone text, detail text) join accounts a using (phone)`, [rows]);
    }
    await client.query("commit");
    const { rows } = await client.query("select (select count(*) from accounts) accounts, (select count(*) from access) access");
    console.log(`Done: ${rows[0].accounts} numbers open ${rows[0].access} panels.`);
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
    await db().end();
  }
}
main().catch((e) => {
  console.error("Failed:", e.message);
  process.exitCode = 1;
});
