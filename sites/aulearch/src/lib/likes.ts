import "server-only";
import { projects } from "@/content";
import { redis, storeReady } from "@/game/store";

// One like per visitor per project. A visitor is a random id the browser keeps, so a set per project
// holds who liked it and its size is the count. Previews share the live database, so they keep their own shelf.
const shelf = process.env.VERCEL_ENV === "production" ? "live" : "test";
export const likeKey = (code: string) => `likes:${shelf}:${code}`;

export const isCode = (c: unknown): c is string => projects.some((p) => p.code === c);
export const isVisitor = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{12,40}$/.test(v);

/** Counts for the studio account only; never sent to visitors. */
export async function likeCounts(): Promise<{ code: string; title: string; place: string; likes: number }[]> {
  const rows = projects.map((p) => ({ code: p.code, title: p.title, place: p.place, likes: 0 }));
  if (!storeReady) return rows;
  try {
    const out = await redis(projects.map((p) => ["SCARD", likeKey(p.code)]));
    out.forEach((n, i) => (rows[i].likes = Number(n) || 0));
  } catch {}
  return rows;
}
