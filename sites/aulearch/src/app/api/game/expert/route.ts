import { connection } from "next/server";
import { EXPERT_ROUND, expert } from "@/game/data";
import { allow, clientIp, redis, storeReady, toMap } from "@/game/store";

/** How many players scored each number of right answers, for "better than X%". */
async function histogram() {
  const [h] = await redis([["HGETALL", "k:hist"]]);
  const m = toMap(h);
  return Array.from({ length: EXPERT_ROUND + 1 }, (_, i) => m[String(i)] || 0);
}

export async function GET() {
  await connection();
  if (!storeReady) return Response.json({ on: false, hist: [] });
  try {
    return Response.json({ on: true, hist: await histogram() });
  } catch {
    return Response.json({ on: false, hist: [] });
  }
}

export async function POST(request: Request) {
  let body: { answers?: { id?: string; choice?: number }[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const answers = Array.isArray(body.answers) ? body.answers.slice(0, EXPERT_ROUND) : [];
  const ids = new Set(answers.map((a) => a.id));
  if (answers.length !== EXPERT_ROUND || ids.size !== EXPERT_ROUND)
    return Response.json({ ok: false }, { status: 400 });
  let correct = 0;
  for (const a of answers) {
    const q = expert.find((x) => x.id === a.id);
    if (!q) return Response.json({ ok: false }, { status: 400 });
    if (a.choice === q.a) correct++;
  }
  if (!storeReady) return Response.json({ ok: true, correct, hist: [] });
  try {
    if (await allow(clientIp(request), "k", 30))
      await redis([["HINCRBY", "k:hist", String(correct), 1], ["INCR", "k:total"]]);
    return Response.json({ ok: true, correct, hist: await histogram() });
  } catch {
    return Response.json({ ok: true, correct, hist: [] });
  }
}
