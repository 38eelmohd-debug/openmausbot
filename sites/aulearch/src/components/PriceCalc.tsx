"use client";

import { useMemo, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import SplitTitle from "@/components/SplitTitle";
import { brand } from "@/content";
import {
  conceptFee,
  estimate,
  paymentAmounts,
  priceRange,
  pricing,
} from "@/pricing";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// Same digits and grouping as fmt(), but the change rolls in when the visitor
// switches package. Motion is skipped under prefers-reduced-motion.
const Num = ({ n }: { n: number }) => (
  <NumberFlow
    value={Math.round(n)}
    locales="en-US"
    format={{ maximumFractionDigits: 0 }}
    respectMotionPreference
  />
);

function readSource() {
  const p = new URLSearchParams(window.location.search);
  const utm = p.get("utm_source");
  if (!utm) return "الموقع";
  const camp = p.get("utm_campaign");
  return `الموقع ← ${utm.slice(0, 40)}${camp ? " / " + camp.slice(0, 60) : ""}`;
}

const CITIES = [
  "الخبر",
  "الدمام",
  "الظهران",
  "القطيف",
  "الأحساء",
  "الجبيل",
  "رأس تنورة",
];
const AREAS = [300, 400, 500, 600, 800, 1000];
const UNITS = [
  { v: 1, t: "وحدة واحدة", s: "فيلا لعائلة واحدة" },
  { v: 2, t: "وحدتين", s: "شقتين أو دوبلكسين" },
  { v: 3, t: "3 وحدات", s: "ثلاث شقق بمداخل منفصلة" },
  { v: 4, t: "4 وحدات", s: "للسكن أو الاستثمار" },
];
const FLOORS = [
  { v: "1.5", t: "أرضي + ملحق", s: "عائلة صغيرة أو أرض واسعة" },
  { v: "2", t: "أرضي + أول", s: "بدون ملحق علوي" },
  { v: "2.5", t: "أرضي + أول + ملحق", s: "الأكثر طلباً في الشرقية" },
  { v: "3", t: "قبو + دورين + ملحق", s: "قبو تحت المبنى" },
  { v: "3.5", t: "قبو كامل + دورين + ملحق", s: "أكبر مسطح ممكن" },
];
const STYLES = [
  { v: "modern", t: "معاصر", s: "خطوط بسيطة وروح الطراز بلغة اليوم" },
  { v: "neo", t: "انتقالي", s: "عناصر الطراز بتفاصيل أخف" },
  { v: "classic", t: "تقليدي", s: "أقرب للطراز الأصلي بتفاصيله" },
];
const SHAPES = [
  { v: "regular", t: "مستطيلة على شارع واحد" },
  { v: "corner", t: "زاوية أو غير منتظمة" },
  { v: "irregular_corner", t: "زاوية وغير منتظمة" },
];
const LEVELS = [
  { v: "flat", t: "مستوية" },
  { v: "slope", t: "منحدر أقل من مترين" },
  { v: "steep", t: "منحدر أكثر من مترين أو على شارعين" },
];
const WANTS = [
  "مجلس رجال كبير",
  "مجلس نساء منفصل",
  "صالة عائلية واسعة",
  "مساحات مفتوحة",
  "دبل هايت في الصالة",
  "مطبخ رئيسي كبير",
  "مطبخ تحضيري أو خارجي",
  "غرف نوم فندقية",
  "جناح رئيسي مع غرفة ملابس",
  "غرفة ضيوف بالأرضي",
  "مكتب منزلي",
  "مصلى",
  "مصعد أو تجهيز له",
  "فناء داخلي",
  "مسبح",
  "جلسة خارجية",
  "غرفة عاملة",
  "غرفة سائق",
  "سطح مستغل",
  "خصوصية عالية",
  "إضاءة طبيعية قوية",
];
const NEXT = [
  {
    v: "concept",
    t: "المفهوم الأولي",
    s: "مساقط مبدئية خلال 7 أيام عمل، بـ2% من قيمة العقد",
  },
  {
    v: "contract",
    t: "أثبّت السعر وأبغى العقد",
    s: "نرسل لك العقد بهذا السعر بعد ما نشوف الصك",
  },
  { v: "question", t: "عندي سؤال", s: "اسألنا قبل ما تقرر" },
] as const;
type Next = (typeof NEXT)[number]["v"];

const STEPS = 7;

const SPECIAL = {
  area: {
    lead: "أرض أكبر من 1,000 م²",
    t: "أرضك أكبر من 1,000 م²، ولها سعر خاص",
    s: "تواصل معنا ونجهّز لك عرض على قياس مشروعك.",
  },
  group: {
    lead: "مجموعة فلل",
    t: "لمجموعات الفلل سعر خاص",
    s: "من فيلتين وأكثر. تواصل معنا ونجهّز لك عرض للمجموعة كاملة.",
  },
  value: {
    lead: "فيلا فوق حد الحاسبة",
    t: "فيلتك لها سعر خاص",
    s: "حجمها وتفاصيلها تحتاج عرض مخصص. تواصل معنا ونجهّزه لك.",
  },
};

export default function PriceCalc() {
  const [step, setStep] = useState(0);
  const [city, setCity] = useState("");
  const [area, setArea] = useState(600);
  const [overArea, setOverArea] = useState(false);
  const [units, setUnits] = useState(1);
  const [group, setGroup] = useState(false);
  const [floors, setFloors] = useState("2.5");
  const [style, setStyle] = useState("modern");
  const [shape, setShape] = useState("regular");
  const [level, setLevel] = useState("flat");
  const [interior, setInterior] = useState(false);
  const [intArea, setIntArea] = useState("");
  const [wants, setWants] = useState<string[]>([]);
  const [pkg, setPkg] = useState<"integrated" | "basic">("integrated");
  const [locked, setLocked] = useState(false);
  const [next, setNext] = useState<Next>("contract");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [errCode, setErrCode] = useState("");
  const root = useRef<HTMLElement>(null);

  const result = useMemo(() => {
    const base = estimate({
      area,
      units,
      floors,
      style,
      shape,
      level,
      interiorArea: 0,
    });
    const ia = interior
      ? Number(intArea) || Math.round(base.gfa * pricing.interiorShare)
      : 0;
    const e = estimate({
      area,
      units,
      floors,
      style,
      shape,
      level,
      interiorArea: ia,
    });
    const total = pkg === "basic" ? e.basic : e.integrated;
    return {
      ...e,
      ia,
      total,
      range: priceRange(total),
      concept: conceptFee(total),
    };
  }, [area, units, floors, style, shape, level, interior, intArea, pkg]);

  const tooBig = overArea || area > pricing.maxArea;
  const special = group
    ? "group"
    : tooBig
      ? "area"
      : result.value > pricing.maxValue
        ? "value"
        : null;

  const go = (n: number) => {
    if (step === 2 && n > 2) {
      if (!overArea && area < 150) return;
      if (tooBig) n = STEPS;
    }
    if (step === 3 && n > 3 && group) n = STEPS;
    setStep(Math.max(0, Math.min(STEPS, n)));
    root.current
      ?.querySelector<HTMLElement>(".calc-stage")
      ?.focus({ preventScroll: true });
  };
  const pick = <T,>(set: (v: T) => void, v: T) => {
    set(v);
    window.setTimeout(() => setStep((s) => Math.min(STEPS, s + 1)), 160);
  };

  const floorsText = FLOORS.find((f) => f.v === floors)!.t;
  const styleText = STYLES.find((s) => s.v === style)!.t;
  const unitsText = group ? "مجموعة فلل" : UNITS.find((u) => u.v === units)!.t;
  const areaText = overArea
    ? `أكبر من ${fmt(pricing.maxArea)} م²`
    : `${fmt(area)} م²`;
  const pkgText = pkg === "basic" ? "الأساسية" : "المتكاملة";

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    setStatus("sending");
    // Area and group skip the later questions, so their defaults are not answers.
    const skipped = special === "area" || special === "group";
    const label = special
      ? `سعر خاص — ${SPECIAL[special].lead}`
      : next === "concept"
        ? `مفهوم أولي 2% (${fmt(result.concept)} ريال حسب الحاسبة)`
        : next === "contract"
          ? `${pkgText}${result.ia ? ` + داخلي ${result.ia} م²` : ""} — يبغى العقد بهذا السعر`
          : `سؤال — الباقة ${pkgText}`;
    const payload = {
      name: f.get("name"),
      phone: f.get("phone"),
      email: f.get("email"),
      website: f.get("website"),
      location: city,
      area: overArea ? "" : area,
      floors: skipped
        ? group
          ? unitsText
          : ""
        : `${unitsText} — ${floorsText}`,
      style: skipped ? "" : styleText,
      pkg: label,
      price: special ? "" : next === "concept" ? result.concept : result.total,
      details: [
        String(f.get("details") || ""),
        wants.length ? `طلباته من الحاسبة: ${wants.join("، ")}` : "",
        overArea ? `مساحة الأرض: ${areaText}` : "",
        skipped
          ? ""
          : `الأرض: ${SHAPES.find((s) => s.v === shape)!.t}، ${LEVELS.find((l) => l.v === level)!.t}`,
      ]
        .filter(Boolean)
        .join("\n"),
      source: readSource(),
    };
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        setErrCode(String(j?.error ?? res.status));
      }
      setStatus(res.ok ? "done" : "error");
    } catch {
      setErrCode("network");
      setStatus("error");
    }
  }

  const waSpecial = `السلام عليكم، أبغى عرض سعر خاص. ${[
    city,
    `أرض ${areaText}`,
    special === "area" ? "" : unitsText,
    special === "value" ? `${floorsText}، ${styleText}` : "",
  ]
    .filter(Boolean)
    .join("، ")}.`;
  const waSummary = special
    ? waSpecial
    : `السلام عليكم، أرسلت طلب من الموقع: ${NEXT.find((n) => n.v === next)!.t}. ${city ? city + "، " : ""}أرض ${area} م²، ${unitsText}، ${floorsText}، ${styleText}، الباقة ${pkgText} تقريباً ${fmt(result.total)} ريال.`;
  const wa = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(waSummary)}`;

  return (
    <section
      ref={root}
      id="calc"
      className="section calc"
      aria-labelledby="calc-title"
    >
      <div className="wrap calc-grid">
        <div className="calc-head" data-reveal>
          <p className="eyebrow">احسب السعر</p>
          <h2 id="calc-title" className="section-title">
            <SplitTitle text="كم يكلّف تصميم فيلتك؟" />
          </h2>
          <p className="lead">
            سعر فيلتك أنت من تسعيرتنا الفعلية، مو رقم عام. {STEPS - 1} أسئلة قصيرة، وبدون
            ما تعطينا رقم جوالك إلا إذا حبيت.
          </p>
          {step > 0 && step < STEPS ? (
            <div className="calc-progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${step / (STEPS - 1)})` }} />
            </div>
          ) : null}
          {step > 0 && step < STEPS ? (
            <p className="calc-count tabular">
              سؤال {step} من {STEPS - 1}
            </p>
          ) : null}
        </div>

        <div className="calc-stage" tabIndex={-1} aria-live="polite">
          {step === 0 && (
            <div className="calc-step calc-intro">
              <ul className="calc-points">
                <li>سعر الباقتين جنب بعض</li>
                <li>الدفعات مقسّمة على مراحل التسليم</li>
                <li>مسطح البناء التقديري لفيلتك</li>
              </ul>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => go(1)}
              >
                ابدأ الحاسبة
              </button>
            </div>
          )}

          {step === 1 && (
            <fieldset className="calc-step">
              <legend>وين أرضك؟</legend>
              <div className="chips">
                {CITIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="chip"
                    aria-pressed={city === c}
                    onClick={() => pick(setCity, c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <label className="field">
                <span>أو اكتب المدينة والحي</span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value.slice(0, 80))}
                />
              </label>
              <p className="hint">
                موقع الأرض يحدد طراز العمارة السعودية المطلوب للمنطقة
                واشتراطاتها.
              </p>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="calc-step">
              <legend>كم مساحة أرضك؟</legend>
              <div className="chips">
                {AREAS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    className="chip"
                    aria-pressed={!overArea && area === a}
                    onClick={() => {
                      setOverArea(false);
                      pick(setArea, a);
                    }}
                  >
                    <span dir="ltr">{a} م²</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  aria-pressed={overArea}
                  onClick={() => {
                    setOverArea(true);
                    window.setTimeout(() => setStep(STEPS), 160);
                  }}
                >
                  أكبر من {fmt(pricing.maxArea)} م²
                </button>
              </div>
              <label className="field">
                <span>أو اكتب المساحة بالضبط (م²)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={150}
                  value={overArea ? "" : area || ""}
                  onChange={(e) => {
                    setOverArea(false);
                    setArea(
                      Math.max(0, Math.min(20000, Number(e.target.value) || 0)),
                    );
                  }}
                />
              </label>
              <p className="hint">
                {tooBig
                  ? "للأراضي الأكبر من 1,000 م² سعر خاص، نجهّزه لك بعد ما تتواصل معنا."
                  : area > 0 && area < 150
                    ? "اكتب مساحة 150 م² أو أكثر."
                    : "المساحة مكتوبة في الصك."}
              </p>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className="calc-step">
              <legend>كم وحدة سكنية في المبنى؟</legend>
              <div className="cards">
                {UNITS.map((u) => (
                  <button
                    key={u.v}
                    type="button"
                    className="card"
                    aria-pressed={!group && units === u.v}
                    onClick={() => {
                      setGroup(false);
                      pick(setUnits, u.v);
                    }}
                  >
                    <strong>{u.t}</strong>
                    <small>{u.s}</small>
                  </button>
                ))}
                <button
                  type="button"
                  className="card"
                  aria-pressed={group}
                  onClick={() => {
                    setGroup(true);
                    window.setTimeout(() => setStep(STEPS), 160);
                  }}
                >
                  <strong>مجموعة فلل</strong>
                  <small>فيلتين وأكثر، بسعر خاص</small>
                </button>
              </div>
            </fieldset>
          )}

          {step === 4 && (
            <fieldset className="calc-step">
              <legend>كم دور تبغى؟</legend>
              <div className="cards">
                {FLOORS.map((f) => (
                  <button
                    key={f.v}
                    type="button"
                    className="card"
                    aria-pressed={floors === f.v}
                    onClick={() => pick(setFloors, f.v)}
                  >
                    <strong>{f.t}</strong>
                    <small>{f.s}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 5 && (
            <fieldset className="calc-step">
              <legend>أي نمط تفضّل لواجهتك؟</legend>
              <p className="hint">
                لكل منطقة طرازها حسب موجهات العمارة السعودية، ونحدده من موقع
                أرضك. وكل طراز له 3 أنماط:
              </p>
              <div className="cards">
                {STYLES.map((s) => (
                  <button
                    key={s.v}
                    type="button"
                    className="card"
                    aria-pressed={style === s.v}
                    onClick={() => pick(setStyle, s.v)}
                  >
                    <strong>{s.t}</strong>
                    <small>{s.s}</small>
                  </button>
                ))}
              </div>
              <p className="hint">
                مو متأكد؟ اختر الأقرب، ونتناقش فيه في أول اجتماع.
              </p>
            </fieldset>
          )}

          {step === 6 && (
            <fieldset className="calc-step">
              <legend>آخر سؤال: كيف أرضك؟</legend>
              <p className="sub">شكل الأرض</p>
              <div className="chips">
                {SHAPES.map((s) => (
                  <button
                    key={s.v}
                    type="button"
                    className="chip"
                    aria-pressed={shape === s.v}
                    onClick={() => setShape(s.v)}
                  >
                    {s.t}
                  </button>
                ))}
              </div>
              <p className="sub">منسوب الأرض</p>
              <div className="chips">
                {LEVELS.map((l) => (
                  <button
                    key={l.v}
                    type="button"
                    className="chip"
                    aria-pressed={level === l.v}
                    onClick={() => setLevel(l.v)}
                  >
                    {l.t}
                  </button>
                ))}
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  checked={interior}
                  onChange={(e) => setInterior(e.target.checked)}
                />
                <span>أبغى التصميم الداخلي بعد</span>
              </label>
              {interior ? (
                <label className="field">
                  <span>مساحة الفراغات الداخلية (م²)</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder={`مقترح: ${fmt(estimate({ area, units, floors, style, shape, level, interiorArea: 0 }).gfa * pricing.interiorShare)}`}
                    value={intArea}
                    onChange={(e) => setIntArea(e.target.value.slice(0, 6))}
                  />
                </label>
              ) : null}
              <p className="sub">
                وش أهم شي عندك في بيتك؟ <small>(اختياري، لين 10)</small>
              </p>
              <div className="chips chips-small">
                {WANTS.map((w) => {
                  const on = wants.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      className="chip"
                      aria-pressed={on}
                      disabled={!on && wants.length >= 10}
                      onClick={() =>
                        setWants((l) =>
                          on ? l.filter((x) => x !== w) : [...l, w],
                        )
                      }
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {step === STEPS && (
            <div className="calc-step calc-result">
              {special ? (
                <div className="calc-special">
                  <p className="calc-special-title">{SPECIAL[special].t}</p>
                  <p className="muted">{SPECIAL[special].s}</p>
                  {status !== "done" ? (
                    <div className="calc-cta">
                      <a
                        className="btn btn-primary btn-lg"
                        href={wa}
                        target="_blank"
                        rel="noopener"
                      >
                        تواصل معنا واتساب
                      </a>
                      <button
                        type="button"
                        className="linkbtn"
                        onClick={() => go(1)}
                      >
                        عدّل إجاباتك
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <>
                  <div className="pkgs" role="radiogroup" aria-label="الباقة">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={pkg === "basic"}
                      className="pkg"
                      onClick={() => setPkg("basic")}
                    >
                      <strong>الباقة الأساسية</strong>
                      <small>
                        تصميم معماري، واجهات بتصور ثلاثي الأبعاد، ومخططات
                        تنفيذية كاملة
                      </small>
                      <span className="tabular" dir="ltr">
                        {fmt(result.basic)}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={pkg === "integrated"}
                      className="pkg"
                      onClick={() => setPkg("integrated")}
                    >
                      <strong>الباقة المتكاملة</strong>
                      <small>
                        نفس الأساسية، ومعها متابعة رخصة البناء حتى تستلمها
                      </small>
                      <span className="tabular" dir="ltr">
                        {result.launch && result.full > result.integrated ? (
                          <s className="was">{fmt(result.full)}</s>
                        ) : null}{" "}
                        {fmt(result.integrated)}
                      </span>
                    </button>
                  </div>
                  {result.launch ? (
                    <p className="muted launch">{pricing.launch.label}</p>
                  ) : null}
                  <p className="muted launch">{pricing.capacity}</p>
                  <p className="total">
                    <span className="tabular" dir="ltr">
                      <Num n={result.total} />
                    </span>{" "}
                    ريال تقريباً
                  </p>
                  <p className="muted">
                    النطاق المتوقع من{" "}
                    <span dir="ltr">{fmt(result.range[0])}</span> إلى{" "}
                    <span dir="ltr">{fmt(result.range[1])}</span> ريال. مسطح
                    البناء التقديري <span dir="ltr">{fmt(result.gfa)}</span> م²
                    {result.ia ? (
                      <>
                        ، ويشمل تصميم داخلي{" "}
                        <span dir="ltr">{fmt(result.ia)}</span> م²
                      </>
                    ) : null}
                    .
                  </p>
                  <p className="muted">
                    تبغى تجرّبنا قبل ما تلتزم؟ المفهوم الأولي بـ
                    <span dir="ltr">{Math.round(pricing.conceptPct * 100)}%</span>
                    {" "}من قيمة العقد:{" "}
                    <strong className="tabular" dir="ltr">
                      <Num n={result.concept} />
                    </strong>{" "}
                    ريال لفيلتك، وينخصم من الدفعة الأولى إذا كمّلت.
                  </p>
                  <table className="pay">
                    <tbody>
                      {pricing.payments.map((p, i) => (
                        <tr key={p.label}>
                          <td>
                            {pkg === "basic" &&
                            i === pricing.payments.length - 1
                              ? pricing.basicLastPayment
                              : p.label}{" "}
                            <span dir="ltr">({Math.round(p.pct * 100)}%)</span>
                          </td>
                          <td className="tabular" dir="ltr">
                            {fmt(paymentAmounts(result.total)[i])}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {!locked && !special ? (
                <div className="calc-cta">
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={() => setLocked(true)}
                  >
                    ثبّت هذا السعر وابدأ
                  </button>
                  <button
                    type="button"
                    className="linkbtn"
                    onClick={() => go(1)}
                  >
                    عدّل إجاباتك
                  </button>
                </div>
              ) : status === "done" ? (
                <div className="calc-done" role="status">
                  <strong>وصل طلبك.</strong>
                  <p>
                    نتواصل معك خلال 48 ساعة. وإذا تبي أسرع، أرسل ملخص طلبك على
                    الواتساب.
                  </p>
                  <a
                    className="btn btn-primary"
                    href={wa}
                    target="_blank"
                    rel="noopener"
                  >
                    أرسل الملخص على الواتساب
                  </a>
                </div>
              ) : (
                <form className="calc-form" onSubmit={submit}>
                  {special ? (
                    <p className="sub">أو اترك رقمك ونتواصل معك</p>
                  ) : (
                    <fieldset>
                      <legend>وش خطوتك الجاية؟</legend>
                      <div className="cards">
                        {NEXT.map((n) => (
                          <label
                            key={n.v}
                            className="card"
                            data-on={next === n.v || undefined}
                          >
                            <input
                              type="radio"
                              name="next"
                              value={n.v}
                              checked={next === n.v}
                              onChange={() => setNext(n.v)}
                            />
                            <strong>{n.t}</strong>
                            <small>
                              {n.v === "concept"
                                ? `${n.s}: ${fmt(result.concept)} ريال لفيلتك، وتنخصم إذا كمّلت`
                                : n.s}
                            </small>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  <div className="form-grid">
                    <label className="field">
                      <span>الاسم *</span>
                      <input
                        name="name"
                        required
                        maxLength={80}
                        autoComplete="name"
                      />
                    </label>
                    <label className="field">
                      <span>الجوال *</span>
                      <input
                        name="phone"
                        required
                        inputMode="tel"
                        dir="ltr"
                        pattern="[+0-9 \-]{8,20}"
                        placeholder="05xxxxxxxx"
                        autoComplete="tel"
                      />
                    </label>
                    <label className="field">
                      <span>البريد</span>
                      <input
                        name="email"
                        type="email"
                        dir="ltr"
                        maxLength={120}
                        autoComplete="email"
                      />
                    </label>
                    <label className="field field-wide">
                      <span>
                        {special === "group"
                          ? "كم فيلا؟ وكم مساحة كل أرض؟ *"
                          : special
                            ? "تفاصيل مشروعك"
                            : next === "question"
                              ? "سؤالك *"
                              : "تفاصيل إضافية"}
                      </span>
                      <textarea
                        name="details"
                        rows={3}
                        maxLength={1200}
                        required={
                          special ? special === "group" : next === "question"
                        }
                      />
                    </label>
                    <label className="hp" aria-hidden="true">
                      <span>اتركه فاضي</span>
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={status === "sending"}
                  >
                    {status === "sending"
                      ? "جاري الإرسال"
                      : special
                        ? "اطلب السعر الخاص"
                        : next === "concept"
                          ? "أرسل طلب المفهوم"
                          : next === "contract"
                            ? "ثبّت هذا السعر وابدأ"
                            : "أرسل سؤالك"}
                  </button>
                  {status === "error" ? (
                    <p className="calc-error" role="alert">
                      ما وصل الطلب. جرّب مرة ثانية أو{" "}
                      <a href={wa} target="_blank" rel="noopener">
                        أرسله على الواتساب
                      </a>
                      .{" "}
                      {errCode ? (
                        <small className="muted" dir="ltr">
                          ({errCode})
                        </small>
                      ) : null}
                    </p>
                  ) : null}
                </form>
              )}
              {special ? null : (
                <p className="fine">
                  الأسعار تقريبية ولا تشمل رسوم الجهات الحكومية، فحص التربة،
                  الرفع المساحي، أو الإشراف على التنفيذ.
                </p>
              )}
            </div>
          )}

          {step > 0 && step < STEPS ? (
            <div className="calc-nav">
              <button
                type="button"
                className="linkbtn"
                onClick={() => go(step - 1)}
              >
                رجوع
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => go(step + 1)}
                disabled={step === 2 && !overArea && area < 150}
              >
                {step === STEPS - 1 ? "اعرض السعر" : "التالي"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
