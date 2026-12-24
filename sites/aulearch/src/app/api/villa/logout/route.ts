import { cookies } from "next/headers";
import { COOKIE } from "@/villa/vault";

export async function POST() {
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
