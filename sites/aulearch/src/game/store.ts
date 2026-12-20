// Upstash Redis over its REST API. Vercel's Upstash integration sets the KV_* names;
// a database made on upstash.com directly uses the UPSTASH_* names.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const storeReady = Boolean(URL_ && TOKEN);

type Cmd = (string | number)[];

export async function redis(cmds: Cmd[]): Promise<unknown[]> {
  if (!storeReady) throw new Error("store_off");
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`store_${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((o) => o.result);
}

export const toMap = (flat: unknown): Record<string, number> => {
  const m: Record<string, number> = {};
  if (Array.isArray(flat))
    for (let i = 0; i < flat.length; i += 2) m[String(flat[i])] = Number(flat[i + 1]);
  return m;
};

export const minuteKey = (prefix: string, offset = 0) =>
  `${prefix}:${Math.floor(Date.now() / 60000) - offset}`;

export function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "0"
  );
}

/** Cap games per IP per hour so one person can't carry a region. */
export async function allow(ip: string, kind: string, max: number) {
  const key = `rl:${kind}:${ip}:${Math.floor(Date.now() / 3600000)}`;
  const [n] = await redis([["INCR", key], ["EXPIRE", key, 3700]]);
  return Number(n) <= max;
}
