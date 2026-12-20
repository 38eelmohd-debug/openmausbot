import { connection } from "next/server";
import { bank, expert } from "@/game/data";
import { allow, clientIp, redis, storeReady } from "@/game/store";

const reasons = ["wrong", "unclear", "missing", "other"] as const;

const clean = (v: unknown, max: number) =>
  Array.from(String(v ?? ""), (c) => (c.charCodeAt(0) < 32 ? " " : c)).join("").trim().slice(0, max);

export async function POST(request: Request) {
  let b: { id?: string; reason?: string; text?: string };
  try {
    b = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const q = [...bank, ...expert].find((x) => x.id === b.id);
  if (!q || !reasons.includes(b.reason as (typeof reasons)[number]))
    return Response.json({ ok: false }, { status: 400 });
  if (!storeReady) return Response.json({ ok: false, error: "store_off" }, { status: 503 });
  try {
    if (!(await allow(clientIp(request), "r", 20))) return Response.json({ ok: false, error: "limited" }, { status: 429 });
    const entry = { id: q.id, q: q.q, reason: b.reason, text: clean(b.text, 400), at: new Date().toISOString() };
    await redis([
      ["LPUSH", "g:reports", JSON.stringify(entry)],
      ["LTRIM", "g:reports", 0, 999],
      ["HINCRBY", "g:rep", q.id, 1],
    ]);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}

// REPORTS_KEY is a secret set in Vercel; never in this public repo.
export async function GET(request: Request) {
  await connection();
  const key = process.env.REPORTS_KEY;
  const given = new URL(request.url).searchParams.get("key");
  if (!key || given !== key || !storeReady) return Response.json({ ok: false }, { status: 404 });
  const [list] = await redis([["LRANGE", "g:reports", 0, 199]]);
  const items = Array.isArray(list) ? list.map((s) => JSON.parse(String(s))) : [];
  return Response.json({ ok: true, items });
}
