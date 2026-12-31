/**
 * Public price inputs for the calculator. Pricing model v4, approved by Aqeel
 * on 13 Dec 2026 as the initial model (/mnt/project-files/aulearch-pricing/
 * pricing-config-v4.json). Prices carry no tax line: nothing about tax is
 * shown on the site. Change numbers here only; the calculator reads them all.
 *
 * Area (مسطح) = land × coverage (by land band) × floors factor.
 * Integrated = max(min, base + tiered rate × area) × style × shape × level
 *   × units × launch, floored at min again, rounded to 50.
 * Basic = max(basicMin, integrated before launch − basicDeduction).
 * Lots over maxArea, villas over maxValue and groups of 2+ villas get a special
 * price on contact instead of a number (Aqeel, 23 Dec 2026, until 2028).
 * No package goes below 21,000 (Aqeel, 23 Dec 2026; v4 first had basicMin 16,500).
 */
export const pricing = {
  coverage: [
    { to: 500, coverage: 0.7 },
    { to: 600, coverage: 0.685 },
    { to: 700, coverage: 0.66 },
    { to: 800, coverage: 0.635 },
    { to: 900, coverage: 0.61 },
    { to: 1000, coverage: 0.585 },
    { to: 1100, coverage: 0.56 },
    { to: 1200, coverage: 0.535 },
    { to: 1300, coverage: 0.51 },
    { to: 1400, coverage: 0.485 },
    { to: 1500, coverage: 0.46 },
    { to: Infinity, coverage: 0.445 },
  ],
  maxArea: 1000,
  maxValue: 45000,
  baseFee: 9000,
  minPrice: 21000,
  tiers: [
    { upTo: 1000, rate: 18 },
    { upTo: 2000, rate: 12 },
    { upTo: Infinity, rate: 8 },
  ],
  basicDeduction: 4500,
  basicMin: 21000,
  launch: {
    factor: 0.9,
    // Ends on `until`: set active to false then (the page is prerendered, so
    // no clock). The "first 5 contracts" count was dropped (decision 7, Aqeel,
    // 31 Dec 2026) in favour of the capacity line below.
    active: true,
    until: "2027-03-31",
    label: "سعر الإطلاق: خصم 10% حتى 31 مارس 2027",
  },
  // Approved capacity wording (decision 7, 31 Dec 2026). Shorter approved
  // alternative if space is ever tight: «في أوليه أرتش نفضّل نشتغل على عدد
  // مدروس من الفلل في نفس الوقت، عشان نضمن لكل مالك متابعة مباشرة وتركيز كامل
  // على تفاصيل بيته.»
  capacity:
    "مع التزامنا بمتابعة مشاريع عملائنا القائمة، نفتح المجال لعدد محدود من المشاريع الجديدة في كل فترة؛ عشان تاخذ كل فيلا في أوليه أرتش حقها الكامل من الدراسة والتفاصيل.",
  floors: { "1.5": 1.5, "2": 2, "2.5": 2.5, "3": 3, "3.5": 3.5 } as Record<
    string,
    number
  >,
  style: { modern: 1, neo: 1.03, classic: 1.06 } as Record<string, number>,
  shape: { regular: 1, corner: 1.03, irregular_corner: 1.06 } as Record<
    string,
    number
  >,
  level: { flat: 1, slope: 1.05, steep: 1.1 } as Record<string, number>,
  unitStep: 0.05,
  interiorRate: 55,
  interiorShare: 0.5,
  range: 0.07,
  roundTo: 50,
  conceptPct: 0.02,
  conceptMin: 420,
  payments: [
    { pct: 0.25, label: "بعد توقيع العقد" },
    { pct: 0.2, label: "بعد استلام التصميم المبدئي كاملاً" },
    { pct: 0.2, label: "بعد استلام الواجهات" },
    { pct: 0.2, label: "بعد استلام المخططات التنفيذية كاملة" },
    { pct: 0.15, label: "عند البدء بإجراءات الرخصة" },
  ],
  // The basic package has no permit follow-up, so its last payment is on delivery.
  basicLastPayment: "عند تسليم الملفات النهائية",
};

export type Quote = {
  area: number;
  units: number;
  floors: string;
  style: string;
  shape: string;
  level: string;
  interiorArea: number;
};

const round = (x: number, m: number) => Math.round(x / m) * m;

export function estimate(q: Quote) {
  const p = pricing;
  const band =
    p.coverage.find((x) => q.area <= x.to) ?? p.coverage[p.coverage.length - 1];
  const gfa = q.area * band.coverage * (p.floors[q.floors] ?? 2.5);
  let fee = p.baseFee;
  let from = 0;
  for (const t of p.tiers) {
    if (gfa <= from) break;
    fee += (Math.min(gfa, t.upTo) - from) * t.rate;
    from = t.upTo;
  }
  const mult =
    (p.style[q.style] ?? 1) *
    (p.shape[q.shape] ?? 1) *
    (p.level[q.level] ?? 1) *
    (1 + (q.units - 1) * p.unitStep);
  const value = Math.max(p.minPrice, fee) * mult;
  const launch = p.launch.active;
  const interior = round(q.interiorArea * p.interiorRate, p.roundTo);
  const full = round(value, p.roundTo) + interior;
  const integrated =
    round(
      Math.max(p.minPrice, value * (launch ? p.launch.factor : 1)),
      p.roundTo,
    ) + interior;
  const basic =
    round(Math.max(p.basicMin, value - p.basicDeduction), p.roundTo) + interior;
  return { gfa, value, basic, integrated, full, interior, launch };
}

export const conceptFee = (total: number) =>
  Math.max(pricing.conceptMin, round(total * pricing.conceptPct, 10));
export const priceRange = (total: number) => [
  round(total * (1 - pricing.range), 50),
  round(total * (1 + pricing.range), 50),
];

export function paymentAmounts(total: number) {
  const parts = pricing.payments.map((p) => round(total * p.pct, 10));
  parts[parts.length - 1] =
    total - parts.slice(0, -1).reduce((a, b) => a + b, 0);
  return parts;
}
