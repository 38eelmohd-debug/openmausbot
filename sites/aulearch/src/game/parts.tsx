"use client";

import { useEffect, useState } from "react";
import type { Stats } from "@/app/api/game/stats/route";
import { bank, regionName, regions, type Q } from "./data";
import { ar, ar1 } from "./ui";

type Wiki = { title: string; page: string; img: string | null; small: string | null };
const wikiCache = new Map<string, Promise<Wiki | null>>();

/** Arabic Wikipedia's summary API answers browsers directly (CORS), so photos load from the reader's phone. */
export function loadWiki(title: string) {
  if (!wikiCache.has(title)) {
    wikiCache.set(
      title,
      fetch(`https://ar.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (!j) return null;
          const thumb: string | null = j.thumbnail?.source ?? null;
          const orig = j.originalimage as { source: string; width: number } | undefined;
          // Wikimedia only serves thumbnails at its standard widths (960 is one of them).
          const img = orig && orig.width <= 960 ? orig.source : thumb ? thumb.replace(/\/\d+px-/, "/960px-") : null;
          return { title: j.title, page: j.content_urls?.desktop?.page ?? "", img, small: thumb };
        })
        .catch(() => null),
    );
  }
  return wikiCache.get(title)!;
}

function useWiki(title?: string) {
  const [w, setW] = useState<Wiki | null>(null);
  useEffect(() => {
    let live = true;
    if (title) loadWiki(title).then((v) => live && setW(v));
    return () => {
      live = false;
    };
  }, [title]);
  return title && w?.title ? w : null;
}

export function QMedia({ q, revealed }: { q: Q; revealed: boolean }) {
  const w = useWiki(q.pic ? q.wiki : undefined);
  if (!q.pic || !w?.img || (q.pic === 2 && !revealed)) return null;
  return <Pic key={w.img} w={w} />;
}

function Pic({ w }: { w: Wiki }) {
  const [src, setSrc] = useState<string | null>(w.img);
  const [loaded, setLoaded] = useState(false);
  if (!src) return null;
  return (
    <figure className={`g-media${loaded ? " is-in" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote Wikimedia photo picked at runtime */}
      <img
        src={src}
        alt={w.title}
        onLoad={() => setLoaded(true)}
        onError={() => setSrc(w.small && src !== w.small ? w.small : null)}
      />
      <figcaption>صورة: ويكيميديا كومنز</figcaption>
    </figure>
  );
}

export function Source({ q }: { q: Q }) {
  const w = useWiki(q.wiki);
  const link = q.ref ?? (w ? { t: `ويكيبيديا: ${w.title}`, u: w.page } : null);
  if (!link) return null;
  return (
    <p className="g-src">
      المرجع:{" "}
      <a href={link.u} target="_blank" rel="noopener noreferrer">
        {link.t} ↗
      </a>
    </p>
  );
}

export function Options({
  q,
  ord,
  picked,
  reveal,
  other,
  onPick,
}: {
  q: Q;
  ord: number[];
  picked: number | null;
  reveal: boolean;
  other?: number | null;
  onPick: (k: number) => void;
}) {
  return (
    <div key={`o-${q.id}`} className="g-opts">
      {ord.map((k) => {
        const state = !reveal
          ? k === picked
            ? "is-picked"
            : ""
          : k === q.a
            ? "is-right"
            : k === picked
              ? "is-wrong"
              : "is-dim";
        return (
          <button key={k} className={`g-opt ${state}`} onClick={() => onPick(k)} disabled={picked !== null || reveal}>
            {q.o[k]}
            {reveal && other === k && <span className="g-tag">خصمك</span>}
          </button>
        );
      })}
    </div>
  );
}

const reasons = [
  { id: "wrong", t: "الإجابة الصحيحة غلط" },
  { id: "unclear", t: "السؤال مو واضح" },
  { id: "missing", t: "المعلومة ناقصة أو قديمة" },
  { id: "other", t: "شي ثاني" },
];

export function ReportBox({ qs }: { qs: Q[] }) {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState("");
  const [reason, setReason] = useState("wrong");
  const [text, setText] = useState("");
  const [state, setState] = useState<"" | "sending" | "sent" | "fail">("");

  const send = async () => {
    if (!id) return;
    setState("sending");
    try {
      const r = await fetch("/api/game/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, reason, text }),
      });
      setState(r.ok ? "sent" : "fail");
    } catch {
      setState("fail");
    }
  };

  if (!open)
    return (
      <button className="g-link" onClick={() => setOpen(true)}>
        عندك اعتراض أو تصحيح على سؤال؟
      </button>
    );
  if (state === "sent")
    return <p className="g-report g-report-done">وصلنا اعتراضك، شكراً. نراجعه ونعدّل السؤال إذا معك حق.</p>;
  return (
    <div className="g-report">
      <h3>اعتراض وتصحيح</h3>
      <label className="g-field">
        <span>أي سؤال؟</span>
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">اختر السؤال</option>
          {qs.map((q, i) => (
            <option key={q.id} value={q.id}>
              {ar(i + 1)}. {q.q}
            </option>
          ))}
        </select>
      </label>
      <div className="g-chips" role="radiogroup" aria-label="سبب الاعتراض">
        {reasons.map((r) => (
          <button key={r.id} type="button" className="g-chip" aria-pressed={reason === r.id} onClick={() => setReason(r.id)}>
            {r.t}
          </button>
        ))}
      </div>
      <label className="g-field">
        <span>وش الصح برأيك؟ (اختياري)</span>
        <textarea value={text} maxLength={400} rows={3} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="actions">
        <button className="btn btn-primary" onClick={send} disabled={!id || state === "sending"}>
          {state === "sending" ? "يرسل…" : "أرسل الاعتراض"}
        </button>
        <button className="btn g-btn-line" onClick={() => setOpen(false)}>
          إلغاء
        </button>
      </div>
      {state === "fail" && <p className="muted">ما وصل، جرّب بعد شوي.</p>}
    </div>
  );
}

export function StatsPanel({ stats }: { stats: Stats | null }) {
  if (!stats?.on) return null;
  const rated = bank
    .map((q) => ({ q, n: stats.qn[q.id] || 0, ok: stats.qok[q.id] || 0 }))
    .filter((x) => x.n >= 10)
    .map((x) => ({ ...x, pct: (x.ok / x.n) * 100 }))
    .sort((a, b) => a.pct - b.pct);
  const fast = regions
    .map((r) => ({ id: r.id, n: stats.cn[r.id] || 0, ms: stats.cms[r.id] || 0 }))
    .filter((r) => r.n >= 10)
    .map((r) => ({ ...r, avg: r.ms / r.n / 1000 }))
    .sort((a, b) => a.avg - b.avg);
  const duelKing = Object.entries(stats.dw).sort((a, b) => b[1] - a[1])[0];
  const rival = Object.entries(stats.vs).sort((a, b) => b[1] - a[1])[0];
  const cards: { k: string; big: string; t: string }[] = [];
  if (rated.length) {
    cards.push({ k: "أصعب سؤال", big: `${ar(rated[0].pct)}٪ جاوبوه صح`, t: rated[0].q.q });
    const easy = rated[rated.length - 1];
    if (rated.length > 1) cards.push({ k: "أسهل سؤال", big: `${ar(easy.pct)}٪ جاوبوه صح`, t: easy.q.q });
  }
  if (fast.length) cards.push({ k: "أسرع منطقة", big: regionName(fast[0].id), t: `تجاوب صح في ${ar1(fast[0].avg)} ثانية بالمعدل` });
  if (duelKing) cards.push({ k: "ملك التحدي المباشر", big: regionName(duelKing[0]), t: `فازت ${ar(duelKing[1])} مواجهة راس براس` });
  if (rival) {
    const [w, l] = rival[0].split(">");
    const back = stats.vs[`${l}>${w}`] || 0;
    cards.push({ k: "أقوى استقعاد", big: `${regionName(w)} على ${regionName(l)}`, t: `غلبتها ${ar(rival[1])} مرة وانغلبت ${ar(back)}` });
  }
  if (!cards.length) return null;
  return (
    <section className="g-stats wrap" aria-labelledby="stats-title">
      <div className="g-stats-head">
        <h2 id="stats-title">أرقام التحدي</h2>
        <p className="muted">
          {[stats.duels > 0 && `${ar(stats.duels)} مواجهة مباشرة`, stats.live > 0 && `${ar(stats.live)} لعبة آخر ١٠ دقايق`]
            .filter(Boolean)
            .join("، ")}
        </p>
      </div>
      <div className="g-stats-grid">
        {cards.map((c) => (
          <article key={c.k} className="g-stat">
            <small>{c.k}</small>
            <strong>{c.big}</strong>
            <p>{c.t}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
