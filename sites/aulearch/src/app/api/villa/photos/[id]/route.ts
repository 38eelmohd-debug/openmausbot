import { dropPhoto, readPhoto } from "@/villa/progress";
import { currentOwner, currentVilla, STUDIO } from "@/villa/vault";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const me = await currentOwner();
  // Owners reach their own photos only; the studio says whose it wants.
  const owner = me === STUDIO ? new URL(request.url).searchParams.get("of") : me;
  const pic = owner ? await readPhoto(owner, (await params).id) : null;
  if (!pic) return new Response(null, { status: 404 });
  return new Response(pic, {
    headers: {
      "content-type": "image/jpeg",
      "x-content-type-options": "nosniff",
      "cache-control": "private, max-age=86400",
      vary: "Cookie",
      "x-robots-tag": "noindex",
    },
  });
}

export async function DELETE(_: Request, { params }: Ctx) {
  const me = await currentVilla();
  const ok = me ? await dropPhoto(me, (await params).id) : false;
  return Response.json({ ok }, { status: ok ? 200 : 404 });
}
