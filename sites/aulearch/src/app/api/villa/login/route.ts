import { cookies } from "next/headers";
import { allow, clientIp, storeReady } from "@/game/store";
import { checkLogin, COOKIE, DAYS, sessionFor, vaultReady } from "@/villa/vault";

const fail = (error: string, status: number) =>
  Response.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  if (!vaultReady()) return fail("off", 503);
  let name = "";
  let code = "";
  try {
    const b = (await request.json()) as { name?: unknown; code?: unknown };
    name = String(b.name ?? "").slice(0, 60);
    code = String(b.code ?? "").slice(0, 40);
  } catch {
    return fail("bad_json", 400);
  }
  if (!name.trim() || !code.trim()) return fail("empty", 400);
  if (storeReady) {
    // A store outage must not lock owners out; the codes are long enough without it.
    const ok = await allow(clientIp(request), "villa", 20).catch(() => true);
    if (!ok) return fail("limit", 429);
  }
  const acc = await checkLogin(name, code);
  if (!acc) return fail("wrong", 401);
  (await cookies()).set(COOKIE, sessionFor(acc), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
  });
  return Response.json({ ok: true });
}
