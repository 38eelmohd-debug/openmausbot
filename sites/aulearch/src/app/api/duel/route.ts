import { connection } from "next/server";
import { bank, pick, points, regionIds, ROUND, SECONDS, type RegionId } from "@/game/data";
import { recordCmds, type Scored } from "@/game/record";
import { redis, storeReady } from "@/game/store";

// Live head-to-head over Redis. The server owns the clock: each question opens at
// s{k} (epoch ms) and an answer's speed is measured here, not on the phone.

const LEAD = 4000; // countdown before the first question
const GAP = 3500; // reveal pause between questions
const WAIT_TTL = 30;
const ROOM_TTL = 900;

export type DuelSide = { region: string; ans: (null | { c: number; pts: number; ms: number })[] };
export type DuelState = {
  now: number;
  room: string;
  seed: number;
  you: "a" | "b";
  sides: { a: DuelSide; b: DuelSide };
  starts: number[];
  end: number | null;
};

const okId = (v: unknown) => typeof v === "string" && /^[a-z0-9-]{8,40}$/i.test(v);
const okRegion = (v: unknown): v is RegionId => regionIds.includes(v as RegionId);
const bad = (error: string, status = 400) => Response.json({ ok: false, error }, { status });
const rid = () => Math.random().toString(36).slice(2, 10);

async function makeRoom(a: { me: string; region: string }, b: { me: string; region: string }) {
  const room = rid();
  const seed = 1 + Math.floor(Math.random() * 2 ** 30);
  const key = `d:r:${room}`;
  await redis([
    ["HSET", key, "seed", seed, "A", a.me, "B", b.me, "ar", a.region, "br", b.region, "s0", Date.now() + LEAD],
    ["EXPIRE", key, ROOM_TTL],
    ["SET", `d:pm:${a.me}`, room, "EX", 120],
    ["SET", `d:pm:${b.me}`, room, "EX", 120],
    ["INCR", "g:duels"],
  ]);
  return room;
}

function parse(h: Record<string, string>, room: string, me: string, now: number): DuelState | null {
  const you = h.A === me ? "a" : h.B === me ? "b" : null;
  if (!you) return null;
  const qs = pick(Number(h.seed));
  const side = (x: "a" | "b"): DuelSide => ({
    region: h[`${x}r`],
    ans: qs.map((_, k) => {
      const v = h[`${x}${k}`];
      if (!v) return null;
      const [c, pts, ms] = v.split("|").map(Number);
      return { c, pts, ms };
    }),
  });
  const starts: number[] = [];
  for (let k = 0; k < ROUND && h[`s${k}`]; k++) starts.push(Number(h[`s${k}`]));
  return {
    now,
    room,
    seed: Number(h.seed),
    you,
    sides: { a: side("a"), b: side("b") },
    starts,
    end: h.end ? Number(h.end) : null,
  };
}

/** Opens the next question once both answered or time ran out; records the result at the end. */
async function advance(room: string, h: Record<string, string>) {
  const now = Date.now();
  const key = `d:r:${room}`;
  let k = 0;
  while (k + 1 < ROUND && h[`s${k + 1}`]) k++;
  const sk = Number(h[`s${k}`]);
  const both = h[`a${k}`] && h[`b${k}`];
  if (!h.end && now >= sk && (both || now > sk + SECONDS * 1000 + 500)) {
    const at = (both ? now : sk + SECONDS * 1000) + GAP;
    const field = k + 1 < ROUND ? `s${k + 1}` : "end";
    await redis([["HSETNX", key, field, Math.max(at, now + 1500)]]);
    return true;
  }
  if (h.end && now >= Number(h.end) && !h.rec) {
    const [first] = await redis([["HSETNX", key, "rec", 1]]);
    if (Number(first) === 1) {
      const qs = pick(Number(h.seed));
      const run = (x: "a" | "b"): Scored[] =>
        qs.map((q, i) => {
          const v = h[`${x}${i}`];
          const [, pts, ms] = v ? v.split("|").map(Number) : [0, 0, SECONDS * 1000];
          return { id: q.id, pts, ms };
        });
      const ra = run("a"), rb = run("b");
      const sa = ra.reduce((s, r) => s + r.pts, 0), sb = rb.reduce((s, r) => s + r.pts, 0);
      await redis([
        ...recordCmds(h.ar, ra, { region: h.br, score: sb }, true),
        ...recordCmds(h.br, rb, { region: h.ar, score: sa }, true),
      ]);
    }
  }
  return false;
}

export async function GET(request: Request) {
  await connection();
  if (!storeReady) return bad("store_off", 503);
  const u = new URL(request.url);
  const me = u.searchParams.get("me");
  const room = u.searchParams.get("room");
  if (!okId(me)) return bad("bad_input");
  try {
    if (!room) {
      const [r] = await redis([["GET", `d:pm:${me}`]]);
      return Response.json({ ok: true, room: r ?? null, now: Date.now() });
    }
    if (!/^[a-z0-9]{8}$/.test(room)) return bad("bad_input");
    let [raw] = await redis([["HGETALL", `d:r:${room}`]]);
    let h = toStrMap(raw);
    if (!h.seed) return bad("gone", 404);
    if (await advance(room, h)) {
      [raw] = await redis([["HGETALL", `d:r:${room}`]]);
      h = toStrMap(raw);
    }
    const state = parse(h, room, me!, Date.now());
    if (!state) return bad("not_yours", 403);
    return Response.json({ ok: true, state });
  } catch {
    return bad("store_error", 503);
  }
}

const toStrMap = (flat: unknown) => {
  const m: Record<string, string> = {};
  if (Array.isArray(flat)) for (let i = 0; i < flat.length; i += 2) m[String(flat[i])] = String(flat[i + 1]);
  return m;
};

type Body = { op?: string; me?: string; region?: string; code?: string; room?: string; k?: number; choice?: number };

export async function POST(request: Request) {
  if (!storeReady) return bad("store_off", 503);
  let b: Body;
  try {
    b = (await request.json()) as Body;
  } catch {
    return bad("bad_json");
  }
  if (!okId(b.me)) return bad("bad_input");
  const me = b.me!;
  try {
    switch (b.op) {
      case "find": {
        if (!okRegion(b.region)) return bad("bad_input");
        const [assigned, waitingRaw] = await redis([["GET", `d:pm:${me}`], ["GET", "d:wait"]]);
        if (assigned) return Response.json({ ok: true, room: assigned });
        const waiting = typeof waitingRaw === "string" ? (JSON.parse(waitingRaw) as { me: string; region: string }) : null;
        if (waiting && waiting.me !== me) {
          const [taken] = await redis([["GETDEL", "d:wait"]]);
          if (typeof taken === "string") {
            const other = JSON.parse(taken) as { me: string; region: string };
            if (other.me !== me) {
              const room = await makeRoom(other, { me, region: b.region });
              return Response.json({ ok: true, room });
            }
          }
        }
        await redis([["SET", "d:wait", JSON.stringify({ me, region: b.region }), "EX", WAIT_TTL]]);
        return Response.json({ ok: true, room: null });
      }
      case "cancel": {
        const [w] = await redis([["GET", "d:wait"]]);
        if (typeof w === "string" && (JSON.parse(w) as { me: string }).me === me) await redis([["DEL", "d:wait"]]);
        return Response.json({ ok: true });
      }
      case "host": {
        if (!okRegion(b.region)) return bad("bad_input");
        for (let i = 0; i < 5; i++) {
          const code = String(1000 + Math.floor(Math.random() * 9000));
          const [set] = await redis([["SET", `d:code:${code}`, JSON.stringify({ me, region: b.region }), "NX", "EX", ROOM_TTL]]);
          if (set === "OK") return Response.json({ ok: true, code });
        }
        return bad("busy", 503);
      }
      case "join": {
        if (!okRegion(b.region) || !/^\d{4}$/.test(b.code ?? "")) return bad("bad_input");
        const [host] = await redis([["GETDEL", `d:code:${b.code}`]]);
        if (typeof host !== "string") return bad("no_room", 404);
        const h = JSON.parse(host) as { me: string; region: string };
        if (h.me === me) return bad("self");
        const room = await makeRoom(h, { me, region: b.region });
        return Response.json({ ok: true, room });
      }
      case "answer": {
        const room = b.room ?? "";
        const k = Number(b.k);
        if (!/^[a-z0-9]{8}$/.test(room) || !Number.isInteger(k) || k < 0 || k >= ROUND) return bad("bad_input");
        const key = `d:r:${room}`;
        const [raw] = await redis([["HGETALL", key]]);
        const h = toStrMap(raw);
        const you = h.A === me ? "a" : h.B === me ? "b" : null;
        if (!you) return bad("not_yours", 403);
        const sk = Number(h[`s${k}`]);
        const now = Date.now();
        if (!sk || now < sk || h[`s${k + 1}`] || h.end) return bad("closed", 409);
        const ms = Math.min(SECONDS * 1000, now - sk);
        const q = pick(Number(h.seed))[k];
        const choice = Number(b.choice);
        const correct = bank.find((x) => x.id === q.id)?.a === choice;
        const pts = ms >= SECONDS * 1000 ? 0 : points(correct, ms);
        await redis([["HSETNX", key, `${you}${k}`, `${choice}|${pts}|${Math.round(ms)}`]]);
        const [after] = await redis([["HGETALL", key]]);
        const h2 = toStrMap(after);
        await advance(room, h2);
        return Response.json({ ok: true, pts });
      }
      default:
        return bad("bad_op");
    }
  } catch {
    return bad("store_error", 503);
  }
}
