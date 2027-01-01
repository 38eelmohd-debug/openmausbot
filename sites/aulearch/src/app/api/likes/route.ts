import { allow, clientIp, redis, storeReady } from "@/game/store";
import { isCode, isVisitor, likeKey } from "@/lib/likes";

// A visitor likes or unlikes one project. Nothing is returned about other visitors:
// the counts are for the studio only (see /villa with the studio account).
export async function POST(request: Request) {
  let b: { code?: unknown; v?: unknown; on?: unknown };
  try {
    b = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (!isCode(b.code) || !isVisitor(b.v) || typeof b.on !== "boolean")
    return Response.json({ ok: false }, { status: 400 });
  if (!storeReady) return Response.json({ ok: false, error: "store_off" }, { status: 503 });
  try {
    if (!(await allow(clientIp(request), "like", 60))) return Response.json({ ok: false, error: "limited" }, { status: 429 });
    await redis([[b.on ? "SADD" : "SREM", likeKey(b.code), b.v]]);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
