import { connection } from "next/server";
import { redis, storeReady } from "@/game/store";

/** Says whether the games' Redis is configured and answering, without exposing any data. */
export async function GET() {
  await connection();
  if (!storeReady) return Response.json({ store: "missing_env" });
  try {
    const [pong] = await redis([["PING"]]);
    return Response.json({ store: pong === "PONG" ? "ok" : "unexpected" });
  } catch (e) {
    return Response.json({ store: "error", detail: (e as Error).message.slice(0, 40) });
  }
}
