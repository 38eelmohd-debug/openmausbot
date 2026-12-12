/**
 * Public price inputs for the calculator, copied from the Sheet
 * "AuleArch — الموقع والتسعير" (Settings and Rates tabs) on 12 Dec 2026.
 * A pricing study is under way: swap the numbers here and nothing else changes.
 * minBasic and minIntegrated are the floors the old Apps Script derived from
 * supplier costs at the minimum margin; only the resulting public floors live here.
 */
export const pricing = {
  rates: [
    { to: 500, rate: 21.8, coverage: 0.7 },
    { to: 600, rate: 21.3, coverage: 0.685 },
    { to: 700, rate: 20.7, coverage: 0.66 },
    { to: 800, rate: 20.2, coverage: 0.635 },
    { to: 900, rate: 19.6, coverage: 0.61 },
    { to: 1000, rate: 19, coverage: 0.585 },
    { to: 1100, rate: 18.5, coverage: 0.56 },
    { to: 1200, rate: 17.9, coverage: 0.535 },
    { to: 1300, rate: 17.4, coverage: 0.51 },
    { to: 1400, rate: 16.8, coverage: 0.485 },
    { to: 1500, rate: 16.2, coverage: 0.46 },
    { to: Infinity, rate: 15.7, coverage: 0.445 },
  ],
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
  basicFactor: 0.8,
  interiorRate: 45,
  interiorShare: 0.5,
  range: 0.07,
  roundTo: 50,
  minBasic: 11700,
  minIntegrated: 20750,
  conceptPct: 0.02,
  payments: [
    { pct: 0.25, label: "بعد توقيع العقد" },
    { pct: 0.2, label: "بعد استلام التصميم المبدئي كاملاً" },
    { pct: 0.2, label: "بعد استلام الواجهات" },
    { pct: 0.2, label: "بعد استلام المخططات التنفيذية كاملة" },
    { pct: 0.15, label: "عند البدء بإجراءات الرخصة" },
  ],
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
  const r = p.rates.find((x) => q.area <= x.to) ?? p.rates[p.rates.length - 1];
  const gfa = q.area * r.coverage * (p.floors[q.floors] ?? 2.5);
  const mult =
    (p.style[q.style] ?? 1) *
    (p.shape[q.shape] ?? 1) *
    (p.level[q.level] ?? 1) *
    (1 + (q.units - 1) * p.unitStep);
  const value = gfa * r.rate * mult;
  const interior = round(q.interiorArea * p.interiorRate, p.roundTo);
  const integrated =
    round(Math.max(value, p.minIntegrated), p.roundTo) + interior;
  const basic =
    round(Math.max(value * p.basicFactor, p.minBasic), p.roundTo) + interior;
  return { gfa, basic, integrated, interior };
}

export const conceptFee = (total: number) =>
  round(total * pricing.conceptPct, 10);
export const priceRange = (total: number) => [
  round(total * (1 - pricing.range), 50),
  round(total * (1 + pricing.range), 50),
];
