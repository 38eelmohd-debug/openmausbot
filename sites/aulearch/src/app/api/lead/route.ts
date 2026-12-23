// NOTION_TOKEN, N8N_LEAD_URL and N8N_LEAD_KEY are secrets: set them in Vercel,
// never in this public repo.

const LEADS_DB =
  process.env.NOTION_LEADS_DB || "426eedf2515681288426f3020fe65a5a";

const text = (v: unknown, max = 300) =>
  Array.from(String(v ?? ""), (c) =>
    (c.charCodeAt(0) < 32 && c !== "\n") || c.charCodeAt(0) === 127 ? " " : c,
  )
    .join("")
    .trim()
    .slice(0, max);

type Lead = {
  name: string;
  phone: string;
  email: string;
  location: string;
  area: number | "";
  floors: string;
  style: string;
  pkg: string;
  price: number | "";
  details: string;
  source: string;
};

const fail = (error: string, status: number) =>
  Response.json({ ok: false, error }, { status });

function sourceOption(s: string) {
  const v = s.toLowerCase();
  if (v.includes("instagram")) return "Instagram";
  if (v.includes("tiktok")) return "TikTok";
  if (/(^|[^a-z])x([^a-z]|$)|twitter/.test(v)) return "X";
  return "الموقع";
}

function serviceOption(pkg: string) {
  if (/^(سؤال|سعر خاص)/.test(pkg)) return "أخرى";
  return pkg.includes("الأساسية") ? "فيلا — أساسية" : "فيلا — متكاملة";
}

const RIYADH_OFFSET_H = 3;
const riyadhDate = (plusDays = 0) =>
  new Date(Date.now() + (RIYADH_OFFSET_H + plusDays * 24) * 3_600_000)
    .toISOString()
    .slice(0, 10);

async function toNotion(token: string, lead: Lead) {
  const rich = (content: string) => ({
    rich_text: content ? [{ text: { content: content.slice(0, 1900) } }] : [],
  });
  const notes = [
    `الباقة: ${lead.pkg || "-"}`,
    `الأدوار: ${lead.floors || "-"}`,
    `الطراز: ${lead.style || "-"}`,
    `البريد: ${lead.email || "-"}`,
    `المصدر الكامل: ${lead.source}`,
    `تفاصيل: ${lead.details || "-"}`,
  ].join(" · ");
  const res = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "notion-version": "2022-06-28",
    },
    body: JSON.stringify({
      parent: { database_id: LEADS_DB },
      icon: { type: "emoji", emoji: "🆕" },
      properties: {
        العميل: { title: [{ text: { content: lead.name } }] },
        المرحلة: { status: { name: "جديد" } },
        المصدر: { select: { name: sourceOption(lead.source) } },
        الخدمة: { select: { name: serviceOption(lead.pkg) } },
        "قيمة العرض": { number: Number(lead.price) || 0 },
        "مساحة الأرض م²": { number: Number(lead.area) || 0 },
        المدينة: rich(lead.location),
        الجوال: { phone_number: lead.phone },
        "تاريخ أول تواصل": { date: { start: riyadhDate(0) } },
        "المتابعة القادمة": { date: { start: riyadhDate(1) } },
        ملاحظات: rich(notes),
      },
    }),
    signal: AbortSignal.timeout(8000),
  });
  return res.ok ? null : `notion-${res.status}`;
}

async function toN8n(url: string, key: string, lead: Lead) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key, ...lead }),
    signal: AbortSignal.timeout(8000),
  });
  return res.ok ? null : `upstream-${res.status}`;
}

export async function POST(request: Request) {
  const token = process.env.NOTION_TOKEN;
  const url = process.env.N8N_LEAD_URL;
  const key = process.env.N8N_LEAD_KEY;
  if (!token && !(url && key)) return fail("not-configured", 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("bad-json", 400);
  }
  if (text(body.website)) return Response.json({ ok: true });

  const name = text(body.name, 80);
  const phone = text(body.phone, 30);
  if (!name || !/^[+\d\s-]{8,20}$/.test(phone)) return fail("name-phone", 400);

  const lead: Lead = {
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
    const err = token
      ? await toNotion(token, lead)
      : await toN8n(url!, key!, lead);
    if (err) return fail(err, 502);
  } catch {
    return fail("upstream-unreachable", 502);
  }
  return Response.json({ ok: true });
}
