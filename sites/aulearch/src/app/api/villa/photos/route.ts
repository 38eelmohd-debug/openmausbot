import { allow } from "@/game/store";
import { addPhoto, isStep, MAX_BYTES, photosReady, progressOf } from "@/villa/progress";
import { currentVilla } from "@/villa/vault";

const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status });

// One JPEG per request: the phone shrinks it first, which also drops its location data.
export async function POST(request: Request) {
  const id = await currentVilla();
  if (!id) return fail("auth", 401);
  if (!photosReady()) return fail("off", 503);
  const step = Number(new URL(request.url).searchParams.get("step"));
  if (!isStep(step) || step > (await progressOf(id)).step) return fail("step", 400);
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return fail("type", 413);
  const jpeg = Buffer.from(await request.arrayBuffer());
  if (jpeg.length > MAX_BYTES || jpeg.length < 100 || jpeg.readUIntBE(0, 3) !== 0xffd8ff) return fail("type", 415);
  if (!(await allow(id, "villa-photo", 60))) return fail("limit", 429);
  return (await addPhoto(id, step, jpeg)) ? Response.json({ ok: true }) : fail("full", 409);
}
