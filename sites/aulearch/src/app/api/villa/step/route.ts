import { isStep, setStep, setTick } from "@/villa/progress";
import { currentVilla } from "@/villa/vault";

/** `{ step }` moves the build to a stage; `{ step, check, on }` ticks one of that stage's three checks. */
export async function POST(request: Request) {
  const id = await currentVilla();
  if (!id) return Response.json({ ok: false }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { step?: unknown; check?: unknown; on?: unknown } | null;
  if (!isStep(body?.step)) return Response.json({ ok: false }, { status: 400 });
  if (body.check === undefined) await setStep(id, body.step);
  else if (body.check === 0 || body.check === 1 || body.check === 2) await setTick(id, body.step, body.check, body.on === true);
  else return Response.json({ ok: false }, { status: 400 });
  return Response.json({ ok: true });
}
