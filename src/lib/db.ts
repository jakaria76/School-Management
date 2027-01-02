import { Pool } from "pg";

// Used by the server and by scripts/, never by the browser.
const kept = globalThis as { dbPool?: Pool };

export function db() {
  if (kept.dbPool) return kept.dbPool;
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. See .env.example.");
  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set("sslmode", "verify-full"); // the server must prove it is Neon
  const pool = new Pool({ connectionString: url.href, max: 5, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 15_000 });
  pool.on("error", (e) => console.error("Database connection dropped:", e.message)); // the next query opens another
  return (kept.dbPool = pool);
}
