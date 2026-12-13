// Forwards a calculator request to the n8n workflow that files it in Notion
// ("العملاء والفرص"). N8N_LEAD_URL and N8N_LEAD_KEY are set in Vercel, never in the repo.

const text = (v: unknown, max = 300) =>
  Array.from(String(v ?? ""), (c) =>
    (c.charCodeAt(0) < 32 && c !== "\n") || c.charCodeAt(0) === 127 ? " " : c,
  )
    .join("")
    .trim()
    .slice(0, max);

export async function POST(request: Request) {
  const url = process.env.N8N_LEAD_URL;
  const key = process.env.N8N_LEAD_KEY;
  if (!url || !key)
    return Response.json(
      { ok: false, error: "not-configured" },
      { status: 503 },
    );

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad-json" }, { status: 400 });
  }
  if (text(body.website)) return Response.json({ ok: true });

  const name = text(body.name, 80);
  const phone = text(body.phone, 30);
  if (!name || !/^[+\d\s-]{8,20}$/.test(phone)) {
    return Response.json({ ok: false, error: "name-phone" }, { status: 400 });
  }

  const lead = {
    key,
    name,
    phone,
    email: text(body.email, 120),
    location: text(body.location, 120),
    area: Number(body.area) || "",
    floors: text(body.floors, 120),
    style: text(body.style, 60),
    pkg: text(body.pkg, 160),
    price: Number(body.price) || "",
    details: text(body.details, 1500),
    source: text(body.source, 80) || "الموقع",
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok)
      return Response.json(
        { ok: false, error: `upstream-${res.status}` },
        { status: 502 },
      );
  } catch {
    return Response.json(
      { ok: false, error: "upstream-unreachable" },
      { status: 502 },
    );
  }
  return Response.json({ ok: true });
}
