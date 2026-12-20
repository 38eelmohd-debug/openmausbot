import { redis, storeReady } from "@/game/store";

// Who is on the game page right now, and is someone waiting for an opponent.
// Each open page pings every 30 s; a player counts as online for 75 s.
const WINDOW = 75_000;

export async function POST(request: Request) {
  const fallback = { online: 1, waiting: false };
  if (!storeReady) return Response.json(fallback);
  try {
    const b = (await request.json().catch(() => ({}))) as { me?: string };
    const me = typeof b.me === "string" && /^[a-z0-9-]{8,40}$/i.test(b.me) ? b.me : "";
    const now = Date.now();
    const res = await redis([
      ...(me ? [["ZADD", "g:on", String(now), me]] : []),
      ["ZREMRANGEBYSCORE", "g:on", "0", String(now - WINDOW)],
      ["ZCARD", "g:on"],
      ["GET", "d:wait"],
    ]);
    const count = Number(res[res.length - 2] || 0);
    const w = res[res.length - 1];
    let waiting = false;
    if (typeof w === "string") {
      try {
        waiting = (JSON.parse(w) as { me: string }).me !== me;
      } catch {}
    }
    return Response.json({ online: Math.max(1, count), waiting });
  } catch {
    return Response.json(fallback);
  }
}
