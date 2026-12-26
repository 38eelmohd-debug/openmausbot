import "server-only";
import { randomBytes } from "node:crypto";
import { del, get, put } from "@vercel/blob";
import { redis, storeReady } from "@/game/store";
import { steps } from "./journey";

// Where each owner has reached, and their site photos. Stage and photo list sit in Redis,
// the pictures in a PRIVATE Vercel Blob store that only our signed-in route reads.

export type Photo = { id: string; step: number; at: number };
export type Progress = { step: number; since: Record<number, number>; ticks: number[]; photos: Photo[] };

export const photosReady = () =>
  storeReady && Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export const MAX_BYTES = 4_000_000;
const MAX_PHOTOS = 300;

// Previews share the live database and store, so they keep their own shelf.
const shelf = process.env.VERCEL_ENV === "production" ? "live" : "test";
const key = (owner: string) => `villa:${shelf}:${owner}`;
const list = (owner: string) => `${key(owner)}:photos`;
const file = (owner: string, id: string) => `${shelf}/${owner}/${id}.jpg`;

const pairs = (flat: unknown) => {
  const a = Array.isArray(flat) ? flat.map(String) : [];
  return a.flatMap((k, i) => (i % 2 ? [] : [[k, a[i + 1]] as const]));
};

export const isStep = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= 1 && (n as number) <= steps.length;

export async function progressOf(owner: string): Promise<Progress> {
  const [state, pics] = await redis([["HGETALL", key(owner)], ["HGETALL", list(owner)]]);
  const s = Object.fromEntries(pairs(state));
  const since: Record<number, number> = {};
  for (let n = 1; n <= steps.length; n++) if (s[`at${n}`]) since[n] = Number(s[`at${n}`]);
  const step = Number(s.step ?? 0);
  const ticks = [0, 1, 2].filter((i) => s[`c${step}.${i}`]);
  const photos = pairs(pics)
    .map(([id, v]) => ({ id, ...(JSON.parse(v) as { step: number; at: number }) }))
    .sort((a, b) => b.at - a.at);
  return { step, since, ticks, photos };
}

export async function setStep(owner: string, step: number) {
  await redis([["HSET", key(owner), "step", step, `at${step}`, Date.now()]]);
}

/** Ticks one of the three checks of a stage. Each has its own field, so quick taps never overwrite each other. */
export async function setTick(owner: string, step: number, i: number, on: boolean) {
  const field = `c${step}.${i}`;
  await redis([on ? ["HSET", key(owner), field, Date.now()] : ["HDEL", key(owner), field]]);
}

export async function addPhoto(owner: string, step: number, jpeg: Buffer) {
  const [count] = await redis([["HLEN", list(owner)]]);
  if (Number(count) >= MAX_PHOTOS) return false;
  const id = randomBytes(9).toString("hex");
  await put(file(owner, id), jpeg, { access: "private", contentType: "image/jpeg", addRandomSuffix: false });
  await redis([["HSET", list(owner), id, JSON.stringify({ step, at: Date.now() })]]);
  return true;
}

const has = async (owner: string, id: string) =>
  /^[0-9a-f]{18}$/.test(id) && Number((await redis([["HEXISTS", list(owner), id]]))[0]) === 1;

export async function readPhoto(owner: string, id: string) {
  if (!(await has(owner, id))) return null;
  const r = await get(file(owner, id), { access: "private" });
  return r?.statusCode === 200 ? r.stream : null;
}

export async function dropPhoto(owner: string, id: string) {
  if (!(await has(owner, id))) return false;
  await del(file(owner, id));
  await redis([["HDEL", list(owner), id]]);
  return true;
}
