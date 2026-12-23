/**
 * Rough market estimates for /dalil. These are other people's prices, never ours:
 * ours live in src/pricing.ts. All in SAR, read 22 Dec 2026 from published guides.
 * Update a range and its source together.
 */
import type { StageId } from "./data";

export type Values = Record<string, string | number>;
export type Field =
  | { id: string; kind: "number"; label: string; unit: string; def: number; min: number; max: number; step?: number }
  | { id: string; kind: "choice"; label: string; def: string; options: { id: string; label: string }[] };
export type Result = { lo: number; hi: number; facts: [string, string][]; note?: string };
export type Estimator = { title: string; fields: Field[]; run: (v: Values) => Result | null; note: string };

type Range = [number, number];
const n = (v: Values, k: string) => Number(v[k]) || 0;
const times = ([a, b]: Range, q: number): Range => [a * q, b * q];
const res = ([lo, hi]: Range, facts: [string, string][] = [], note?: string): Result => ({ lo, hi, facts, note });
const one = (x: number) => (Math.round(x * 10) / 10).toLocaleString("en-US");

const areaField: Field = { id: "area", kind: "number", label: "مسطح البناء", unit: "م²", def: 400, min: 50, max: 5000 };

// Dammam and Khobar where a local figure exists: afaqsharqia.com, fjsconsultant.com,
// beconstruction.com.sa, almasacompany.com, mqawla.com, masaratdecor.sa.
export const buildRates: Record<string, Range | Record<string, Range>> = {
  labor: [120, 250],
  materials: [450, 850],
  finish: { eco: [500, 800], mid: [900, 1400], lux: [1600, 2500] },
  turnkey: { eco: [1000, 1300], mid: [1300, 1600], lux: [1800, 2500] },
};

// Per running metre of cabinets, no countertop: matbakhik.com, bahooth.sa, masaratdecor.sa.
const kitchenRates: Record<string, Range> = {
  alu: [600, 1500],
  mdf: [1000, 2500],
  acrylic: [1200, 2800],
  wood: [1500, 6500],
};
const TOP: Range = [300, 600]; // granite to quartz, per m²
const DEPTH = 0.6;
const DOOR = 1; // wall a room door takes from the cabinets

/** Running metres of base cabinets that fit a room of long × short metres. */
export function kitchenRun(shape: string, a: number, b: number, doors: number) {
  const long = Math.max(a, b);
  const short = Math.min(a, b);
  const walls =
    shape === "line" ? long
    : shape === "galley" ? long * 2
    : shape === "u" ? long + short * 2 - DEPTH * 2
    : long + short - DEPTH; // L, and the L behind an island
  const island = shape === "island" ? Math.max(1.2, long - 2.4) : 0;
  return Math.max(1, walls - doors * DOOR) + island;
}

// elburoj.com, fibreglass, tank only.
const tanks: [number, Range][] = [
  [1000, [700, 1200]],
  [2000, [1000, 1300]],
  [5000, [3000, 3200]],
  [10000, [6000, 6400]],
  [20000, [12300, 12600]],
];

// umbrellas-sawater.com, installed, one car and two.
const shades: Record<string, [Range, Range]> = {
  fabric: [[1500, 2500], [2500, 4000]],
  poly: [[2500, 4500], [4000, 7000]],
  alu: [[5000, 9000], [8000, 15000]],
};

/** Supervision has none: no published Saudi price was found (23 Dec 2026), so none is shown. */
export type PricedStage = Exclude<StageId, "supervise">;
export const estimators: Record<PricedStage, Estimator> = {
  survey: {
    title: "كم يكلف التقرير المساحي؟",
    fields: [{ id: "land", kind: "number", label: "مساحة الأرض", unit: "م²", def: 500, min: 100, max: 2000 }],
    // alsaifsafety.com: average office price by land size.
    run: (v) => {
      const l = n(v, "land");
      const p = l <= 1000 ? 500 : l <= 1500 ? 600 : 800;
      return res([p, p]);
    },
    note: "هذا سعر المكتب للتقرير. رسوم القرار المساحي لبلدي في حاسبة الرخصة فوق.",
  },
  soil: {
    title: "كم يكلف فحص التربة؟",
    fields: [
      {
        id: "holes", kind: "choice", label: "عدد الجسات", def: "2",
        options: [{ id: "1", label: "جسة" }, { id: "2", label: "جستين" }, { id: "3", label: "ثلاث" }],
      },
    ],
    // arkonec.com, 10 to 15 m deep.
    run: (v) => res(({ "1": [1500, 2500], "2": [2500, 4500], "3": [5000, 8000] } as Record<string, Range>)[v.holes]),
    note: "لعمق 10 إلى 15 متر. العدد والعمق يحددهم المهندس الإنشائي حسب أرضك.",
  },
  build: {
    title: "كم بيحسبون عليك المقاولين؟",
    fields: [
      areaField,
      {
        id: "scope", kind: "choice", label: "وش يسوي", def: "materials",
        options: [
          { id: "labor", label: "عظم بدون مواد" },
          { id: "materials", label: "عظم مع المواد" },
          { id: "finish", label: "تشطيب" },
          { id: "turnkey", label: "تسليم مفتاح" },
        ],
      },
      {
        id: "level", kind: "choice", label: "مستوى التشطيب", def: "mid",
        options: [{ id: "eco", label: "اقتصادي" }, { id: "mid", label: "متوسط" }, { id: "lux", label: "فاخر" }],
      },
    ],
    run: (v) => {
      const r = buildRates[v.scope];
      const rate = Array.isArray(r) ? r : r[v.level];
      return res(times(rate, n(v, "area")), [["سعر المتر", `${rate[0].toLocaleString("en-US")} إلى ${rate[1].toLocaleString("en-US")} ريال`]]);
    },
    note: "المسطح يعني مجموع مساحة كل الأدوار. التربة وعدد الأدوار وقوة التشطيب تغيّر الرقم.",
  },
  tank: {
    title: "كم حجم خزانك وبكم؟",
    fields: [
      { id: "people", kind: "number", label: "عدد سكان البيت", unit: "شخص", def: 6, min: 1, max: 40 },
      { id: "litres", kind: "number", label: "استهلاك الشخص باليوم (عدّله)", unit: "لتر", def: 250, min: 50, max: 600 },
    ],
    run: (v) => {
      const need = n(v, "people") * n(v, "litres") * 5;
      const count = Math.max(1, Math.ceil(need / 20000));
      const [size, price] = tanks.find(([l]) => l >= need / count) ?? tanks[tanks.length - 1];
      const name = `${size.toLocaleString("en-US")} لتر`;
      return res(times(price, count), [
        ["تحتاج لخمسة أيام", `${need.toLocaleString("en-US")} لتر`],
        ["أقرب مقاس", count > 1 ? `${count} خزانات، ${name}` : name],
      ]);
    },
    note: "سعر خزان فايبرجلاس لحاله، بدون حفر وتركيب ومضخة.",
  },
  ac: {
    title: "كم يكلف التكييف المخفي؟",
    fields: [areaField],
    // alraqistore.com and voltiat.com villa totals; about 18 m² a ton in the first one's example.
    run: (v) => res(times([130, 300], n(v, "area")), [["قوة التبريد التقريبية", `${Math.round(n(v, "area") / 18)} طن`]]),
    note: "يشمل الأجهزة والدكت والتركيب. القوة الصحيحة تطلع من حساب الأحمال، مو من المساحة لحالها.",
  },
  smart: {
    title: "كم يكلف السمارت هوم؟",
    fields: [areaField],
    // spectrawave.sa, mid level.
    run: (v) => res(n(v, "area") < 400 ? [7000, 12000] : [12000, 25000]),
    note: "لنظام لاسلكي متوسط: إنارة ومفاتيح وحساسات. نظام KNX السلكي أغلى ويحتاج عرض خاص.",
  },
  windows: {
    title: "كم تكلف النوافذ؟",
    fields: [
      { id: "glass", kind: "number", label: "مساحة النوافذ", unit: "م²", def: 40, min: 1, max: 500 },
      {
        id: "type", kind: "choice", label: "النوع", def: "slide",
        options: [{ id: "slide", label: "سحاب عادي" }, { id: "hinge", label: "مفصلي عادي" }, { id: "thermal", label: "سحاب عازل دبل" }],
      },
    ],
    // magico-sa.com, 2026 guide.
    run: (v) => res(times(({ slide: [550, 750], hinge: [650, 850], thermal: [950, 1250] } as Record<string, Range>)[v.type], n(v, "glass"))),
    note: "ألمنيوم. اسأل عن التركيب والشبك والشتر، لأنهم ينحسبون لحالهم عند بعض الموردين.",
  },
  doors: {
    title: "كم تكلف الأبواب الداخلية؟",
    fields: [{ id: "doors", kind: "number", label: "عدد الأبواب", unit: "باب", def: 12, min: 1, max: 60 }],
    // delmaaljazeera.com price list: plain, carved, glazed and raised WPC doors.
    run: (v) => res(times([870, 1200], n(v, "doors"))),
    note: "أبواب WPC من السادة للديكور البارز. اسأل عن التركيب، وباب المدخل الرئيسي ينحسب لحاله.",
  },
  railing: {
    title: "كم يكلف هاندريل الدرج؟",
    fields: [
      { id: "run", kind: "number", label: "طول الهاندريل", unit: "متر", def: 10, min: 1, max: 100 },
      {
        id: "type", kind: "choice", label: "النوع", def: "glass",
        options: [
          { id: "iron", label: "حديد سادة" },
          { id: "steel", label: "استانلس" },
          { id: "glass", label: "زجاج سيكوريت" },
          { id: "frameless", label: "زجاج بدون إطار" },
        ],
      },
    ],
    // haddaad.com, 2026, installed; frameless from skritsaudi.com (Dammam and Khobar), without installation.
    run: (v) =>
      res(
        times(({ iron: [300, 500], steel: [400, 800], glass: [600, 1200], frameless: [1300, 2000] } as Record<string, Range>)[v.type], n(v, "run")),
        [],
        v.type === "frameless" ? "سعر الزجاج بدون إطار ما يشمل التركيب." : undefined,
      ),
    note: "قِس طول الدرج المايل مع أي حافة مفتوحة فوق، مو ارتفاع الدور.",
  },
  garage: {
    title: "كم يكلف باب الكراج؟",
    fields: [
      { id: "count", kind: "number", label: "عدد الأبواب", unit: "باب", def: 1, min: 1, max: 6 },
      {
        id: "type", kind: "choice", label: "النوع", def: "section",
        options: [{ id: "roll", label: "رول أوتوماتيك" }, { id: "section", label: "سكشنال" }],
      },
    ],
    // mstaml.com guide: automatic roll 3.7 to 4.4 m wide, sectional by size and insulation.
    run: (v) => res(times(({ roll: [2650, 3600], section: [4300, 8400] } as Record<string, Range>)[v.type], n(v, "count"))),
    note: "الرول لفتحة عرضها 4 متر تقريباً. اسأل إذا السعر شامل المحرك والتركيب.",
  },
  paint: {
    title: "كم يكلف الدهان؟",
    fields: [
      { id: "wall", kind: "number", label: "مساحة الجدران", unit: "م²", def: 1000, min: 10, max: 10000 },
      {
        id: "type", kind: "choice", label: "النوع", def: "brand",
        options: [
          { id: "eco", label: "داخلي اقتصادي" },
          { id: "brand", label: "داخلي ماركة معروفة" },
          { id: "decor", label: "ديكوري" },
          { id: "profile", label: "بروفايل خارجي" },
        ],
      },
    ],
    // Interior mzlatnjd.com, exterior profile alittihad.sa, supply and labour.
    run: (v) => res(times(({ eco: [12, 20], brand: [30, 45], decor: [50, 80], profile: [12, 18] } as Record<string, Range>)[v.type], n(v, "wall"))),
    note: "مساحة الجدران غير مسطح البيت: اجمع أطوال الجدران واضربها في الارتفاع. السعر مواد مع تنفيذ.",
  },
  shade: {
    title: "كم تكلف المظلة؟",
    fields: [
      { id: "cars", kind: "choice", label: "كم سيارة", def: "2", options: [{ id: "1", label: "سيارة" }, { id: "2", label: "سيارتين" }] },
      {
        id: "type", kind: "choice", label: "النوع", def: "fabric",
        options: [{ id: "fabric", label: "قماش PVC" }, { id: "poly", label: "حديد وبولي كربونيت" }, { id: "alu", label: "ألمنيوم" }],
      },
    ],
    run: (v) => res(shades[v.type][Number(v.cars) - 1]),
    note: "القواعد والتوصيل ينحسبون لحالهم عند بعض الموردين.",
  },
  trees: {
    title: "كم يكلف الحوش؟",
    fields: [
      { id: "yard", kind: "number", label: "مساحة الحوش", unit: "م²", def: 60, min: 5, max: 2000 },
      {
        id: "type", kind: "choice", label: "وش تبغى", def: "eco",
        options: [
          { id: "natural", label: "عشب طبيعي مع ري" },
          { id: "turf", label: "عشب صناعي" },
          { id: "eco", label: "تنسيق بسيط" },
          { id: "full", label: "تنسيق كامل" },
        ],
      },
    ],
    // tnsyqhadaiq.com.
    run: (v) =>
      res(times(({ natural: [20, 50], turf: [25, 75], eco: [100, 150], full: [300, 500] } as Record<string, Range>)[v.type], n(v, "yard"))),
    note: "الأشجار الكبيرة والنخيل سعرها لحالها حسب الطول.",
  },
  kitchen: {
    title: "كم متر مطبخك وبكم؟",
    fields: [
      { id: "long", kind: "number", label: "طول المطبخ", unit: "م", def: 5, min: 1.5, max: 20, step: 0.1 },
      { id: "short", kind: "number", label: "عرض المطبخ", unit: "م", def: 4, min: 1.5, max: 20, step: 0.1 },
      {
        id: "shape", kind: "choice", label: "الشكل", def: "l",
        options: [
          { id: "line", label: "خط واحد" },
          { id: "galley", label: "خطين متقابلين" },
          { id: "l", label: "حرف L" },
          { id: "u", label: "حرف U" },
          { id: "island", label: "L مع جزيرة" },
        ],
      },
      { id: "doors", kind: "number", label: "عدد الأبواب اللي تفتح على المطبخ", unit: "باب", def: 1, min: 0, max: 5 },
      {
        id: "mat", kind: "choice", label: "الخامة", def: "alu",
        options: [
          { id: "alu", label: "ألمنيوم" },
          { id: "mdf", label: "خشب MDF" },
          { id: "acrylic", label: "أكريليك" },
          { id: "wood", label: "خشب طبيعي" },
        ],
      },
    ],
    run: (v) => {
      const m = kitchenRun(String(v.shape), n(v, "long"), n(v, "short"), n(v, "doors"));
      const c = times(kitchenRates[v.mat], m);
      const t = times(TOP, m * DEPTH);
      return res([c[0] + t[0], c[1] + t[1]], [
        ["مساحة المطبخ", `${one(n(v, "long") * n(v, "short"))} م²`],
        ["طول الخزائن", `${one(m)} متر`],
        ["مساحة السطح", `${one(m * DEPTH)} م²`],
      ]);
    },
    note: "ننقص متر عن كل باب، ونحسب السطح جرانيت أو كوارتز. الأجهزة مو داخلة. اسأل: المتر يشمل العلوي والسفلي؟",
  },
  furniture: {
    title: "كم ميزانية الأثاث؟",
    fields: [
      { id: "beds", kind: "number", label: "غرف النوم", unit: "غرفة", def: 4, min: 0, max: 15 },
      {
        id: "level", kind: "choice", label: "المستوى", def: "mid",
        options: [{ id: "eco", label: "اقتصادي" }, { id: "mid", label: "متوسط" }, { id: "lux", label: "فاخر" }],
      },
      {
        id: "majlis", kind: "choice", label: "المجلس", def: "m",
        options: [{ id: "s", label: "صغير" }, { id: "m", label: "وسط" }, { id: "l", label: "كبير" }],
      },
    ],
    // as3arlyoum.com (bedrooms), sofaarabia.com (majlis, corner sofa).
    run: (v) => {
      const bed = times(({ eco: [1000, 3000], mid: [3000, 7000], lux: [7000, 12000] } as Record<string, Range>)[v.level], n(v, "beds"));
      const maj = ({ s: [4000, 7000], m: [7000, 12000], l: [12000, 20000] } as Record<string, Range>)[v.majlis];
      const sofa: Range = [4000, 8000];
      const f = (r: Range) => `${r[0].toLocaleString("en-US")} إلى ${r[1].toLocaleString("en-US")}`;
      return res([bed[0] + maj[0] + sofa[0], bed[1] + maj[1] + sofa[1]], [
        ["غرف النوم", f(bed)],
        ["المجلس", f(maj)],
        ["كنب الصالة", f(sofa)],
      ]);
    },
    note: "بدون طاولة الطعام والستاير والسجاد والأجهزة.",
  },
};

/**
 * Municipal fees, SAR. Read from Balady's own calculator on 22 Dec 2026
 * (apps.balady.gov.sa/Eservices/FeesCalculator) and matched to the ministry's fee
 * regulation 23542. Survey rate holds up to 10,000 m² of land.
 */
export const towns = [
  { id: "a", label: "الدمام، الخبر، الظهران", build: 3, wall: 2, survey: 0.5 },
  { id: "b", label: "الأحساء", build: 2.4, wall: 1.6, survey: 0.4 },
  { id: "c", label: "القطيف، سيهات، صفوى، تاروت، الجبيل، الخفجي، بقيق", build: 1.8, wall: 1.2, survey: 0.32 },
  { id: "d", label: "رأس تنورة", build: 1.2, wall: 0.8, survey: 0.32 },
];
export const VISIT = 20;

export function permitFees(town: string, area: number, wall: number, land: number) {
  const t = towns.find((x) => x.id === town) ?? towns[0];
  const fee = (q: number, rate: number) => (q > 0 ? q * rate + VISIT : 0);
  const build = fee(area, t.build);
  const fence = fee(wall, t.wall);
  const survey = fee(land, t.survey);
  return { town: t, build, fence, survey, total: build + fence + survey };
}

export const money = (x: number) => {
  const to = x >= 10000 ? 500 : x >= 1000 ? 50 : 10;
  return (Math.round(x / to) * to).toLocaleString("en-US");
};
