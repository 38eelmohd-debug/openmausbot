import { bank, points, regionIds, ROUND, SECONDS, type RegionId } from "@/game/data";
import { recordCmds, type Scored } from "@/game/record";
import { allow, clientIp, redis, storeReady } from "@/game/store";

type Body = {
  region?: string;
  answers?: { id?: string; choice?: number; ms?: number }[];
  vs?: { region?: string; score?: number };
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const region = body.region as RegionId;
  const answers = Array.isArray(body.answers) ? body.answers.slice(0, ROUND) : [];
  if (!regionIds.includes(region) || answers.length !== ROUND)
    return Response.json({ ok: false, error: "bad_input" }, { status: 400 });

  // Score from the server's own answer key, never from the client's total.
  const seen = new Set<string>();
  const run: Scored[] = [];
  for (const a of answers) {
    const q = bank.find((x) => x.id === a.id);
    if (!q || seen.has(q.id))
      return Response.json({ ok: false, error: "bad_input" }, { status: 400 });
    seen.add(q.id);
    const t = Math.max(300, Math.min(SECONDS * 1000, Number(a.ms) || SECONDS * 1000));
    run.push({ id: q.id, pts: points(a.choice === q.a, t), ms: Math.round(t) });
  }
  const score = run.reduce((s, r) => s + r.pts, 0);

  if (!storeReady) return Response.json({ ok: true, saved: false, score });
  try {
    if (!(await allow(clientIp(request), "g", 40)))
      return Response.json({ ok: true, saved: false, score, limited: true });
    const vr = body.vs?.region as RegionId;
    const vs = Number(body.vs?.score);
    const cmds = recordCmds(
      region,
      run,
      regionIds.includes(vr) && Number.isFinite(vs) ? { region: vr, score: vs } : undefined,
    );
    await redis(cmds);
    return Response.json({ ok: true, saved: true, score });
  } catch {
    return Response.json({ ok: true, saved: false, score });
  }
}
