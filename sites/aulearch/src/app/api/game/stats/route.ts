import { connection } from "next/server";
import { minuteKey, redis, storeReady, toMap } from "@/game/store";

export type Stats = {
  on: boolean;
  duels: number;
  live: number;
  qok: Record<string, number>;
  qn: Record<string, number>;
  cms: Record<string, number>;
  cn: Record<string, number>;
  dw: Record<string, number>;
  vs: Record<string, number>;
};

export async function GET() {
  await connection();
  const empty: Stats = { on: false, duels: 0, live: 0, qok: {}, qn: {}, cms: {}, cn: {}, dw: {}, vs: {} };
  if (!storeReady) return Response.json(empty);
  try {
    const live = Array.from({ length: 10 }, (_, i) => ["GET", minuteKey("g:min", i)]);
    const r = await redis([
      ["HGETALL", "g:qok"],
      ["HGETALL", "g:qn"],
      ["HGETALL", "g:cms"],
      ["HGETALL", "g:cn"],
      ["HGETALL", "g:dw"],
      ["HGETALL", "g:vs"],
      ["GET", "g:duels"],
      ...live,
    ]);
    const [qok, qn, cms, cn, dw, vs] = r.slice(0, 6).map(toMap);
    return Response.json({
      on: true,
      duels: Number(r[6] || 0),
      live: r.slice(7).reduce<number>((a, v) => a + Number(v || 0), 0),
      qok, qn, cms, cn, dw, vs,
    } satisfies Stats);
  } catch {
    return Response.json(empty);
  }
}
