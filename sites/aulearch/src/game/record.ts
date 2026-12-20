import { minuteKey } from "./store";

export type Scored = { id: string; pts: number; ms: number };

/** Redis commands that add one finished round to the region and question stats. */
export function recordCmds(region: string, run: Scored[], vs?: { region: string; score: number }, duel = false) {
  const score = run.reduce((s, r) => s + r.pts, 0);
  const min = minuteKey("g:min");
  const cmds: (string | number)[][] = [
    ["HINCRBY", "g:sum", region, score],
    ["HINCRBY", "g:n", region, 1],
    ["INCR", "g:total"],
    ["INCR", min],
    ["EXPIRE", min, 900],
    ["LPUSH", `g:runs:${region}`, JSON.stringify({ p: run.map((r) => r.pts), ms: run.map((r) => r.ms) })],
    ["LTRIM", `g:runs:${region}`, 0, 39],
  ];
  for (const r of run) {
    cmds.push(["HINCRBY", "g:qn", r.id, 1]);
    if (r.pts > 0) {
      cmds.push(["HINCRBY", "g:qok", r.id, 1], ["HINCRBY", "g:cms", region, r.ms], ["HINCRBY", "g:cn", region, 1]);
    }
  }
  if (vs && vs.region !== region && score !== vs.score) {
    const [w, l] = score > vs.score ? [region, vs.region] : [vs.region, region];
    cmds.push(["HINCRBY", "g:w", w, 1], ["HINCRBY", "g:l", l, 1], ["HINCRBY", "g:vs", `${w}>${l}`, 1]);
    if (duel) cmds.push(["HINCRBY", "g:dw", w, 1]);
  }
  return cmds;
}
