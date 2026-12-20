import { connection } from "next/server";
import { regionIds } from "@/game/data";
import { minuteKey, redis, storeReady, toMap } from "@/game/store";

export type Board = {
  on: boolean;
  total: number;
  live: number;
  rows: { id: string; sum: number; n: number; w: number; l: number }[];
  ghost: { r: string; p: number[]; ms: number[] } | null;
};

export async function GET(request: Request) {
  await connection();
  const empty: Board = { on: false, total: 0, live: 0, rows: [], ghost: null };
  if (!storeReady) return Response.json(empty);
  const not = new URL(request.url).searchParams.get("not") || "";
  try {
    const live = Array.from({ length: 10 }, (_, i) => ["GET", minuteKey("g:min", i)]);
    const res = await redis([
      ["HGETALL", "g:sum"],
      ["HGETALL", "g:n"],
      ["HGETALL", "g:w"],
      ["HGETALL", "g:l"],
      ["GET", "g:total"],
      ...live,
    ]);
    const [sum, n, w, l] = res.slice(0, 4).map(toMap);
    const rows = regionIds.map((id) => ({
      id,
      sum: sum[id] || 0,
      n: n[id] || 0,
      w: w[id] || 0,
      l: l[id] || 0,
    }));
    const recent = res.slice(5).reduce<number>((a, v) => a + Number(v || 0), 0);

    let ghost: Board["ghost"] = null;
    const others = rows.filter((r) => r.id !== not && r.n > 0);
    if (others.length) {
      const r = others[Math.floor(Math.random() * others.length)].id;
      const [raw] = await redis([["LINDEX", `g:runs:${r}`, Math.floor(Math.random() * 40)]]);
      const [first] = raw ? [raw] : await redis([["LINDEX", `g:runs:${r}`, 0]]);
      if (typeof first === "string") {
        const run = JSON.parse(first) as { p: number[]; ms: number[] };
        ghost = { r, p: run.p, ms: run.ms };
      }
    }
    return Response.json({
      on: true,
      total: Number(res[4] || 0),
      live: recent,
      rows,
      ghost,
    } satisfies Board);
  } catch {
    return Response.json(empty);
  }
}
