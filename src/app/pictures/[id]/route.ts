import { db } from "@/lib/db";

/** A picture of an institution's public page. Its address is never used for another picture. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const missing = () => new Response("Not found", { status: 404 });
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return missing();
  const { rows } = await db().query("select bytes from pictures where id = $1", [id]);
  if (!rows[0]) return missing();
  return new Response(new Uint8Array(rows[0].bytes), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
