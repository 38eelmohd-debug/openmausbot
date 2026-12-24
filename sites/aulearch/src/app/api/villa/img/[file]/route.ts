import { currentVilla, pictureOf } from "@/villa/vault";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const id = await currentVilla();
  const pic = id ? await pictureOf(id, file) : null;
  if (!pic) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(pic), {
    headers: {
      "content-type": file.endsWith(".png") ? "image/png" : "image/jpeg",
      // Two owners can share one phone, so the browser asks again each session change.
      "cache-control": "private, max-age=600",
      vary: "Cookie",
      "x-robots-tag": "noindex",
    },
  });
}
