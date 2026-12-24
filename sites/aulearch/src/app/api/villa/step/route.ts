import { isStep, setStep } from "@/villa/progress";
import { currentVilla } from "@/villa/vault";

export async function POST(request: Request) {
  const id = await currentVilla();
  if (!id) return Response.json({ ok: false }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { step?: unknown } | null;
  if (!isStep(body?.step)) return Response.json({ ok: false }, { status: 400 });
  await setStep(id, body.step);
  return Response.json({ ok: true });
}
