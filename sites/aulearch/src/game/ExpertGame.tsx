"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EXPERT_ROUND, levelFor, levels, order, pickExpert, type Q } from "./data";
import { ar, download, GameHeader, resultCard, shareOrCopy } from "./ui";

/** Share of earlier players who got fewer right answers than `correct`. */
function betterThan(hist: number[], correct: number) {
  const all = hist.reduce((s, v) => s + v, 0);
  if (all < 20) return null;
  const below = hist.slice(0, correct).reduce((s, v) => s + v, 0);
  return Math.round((below / all) * 100);
}

export default function ExpertGame() {
  const [phase, setPhase] = useState<"home" | "play" | "done">("home");
  const [seed, setSeed] = useState(0);
  const [qs, setQs] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ id: string; choice: number }[]>([]);
  const [hist, setHist] = useState<number[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/game/expert", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { hist: number[] }) => setHist(d.hist || []))
      .catch(() => {});
  }, []);

  const start = () => {
    const s = 1 + Math.floor(Math.random() * 2 ** 30);
    setSeed(s);
    setQs(pickExpert(s));
    setI(0);
    setPicked(null);
    setAnswers([]);
    setPhase("play");
    window.scrollTo({ top: 0 });
  };

  const correct = answers.filter((a) => qs.find((q) => q.id === a.id)?.a === a.choice).length;

  const answer = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    setAnswers((a) => [...a, { id: qs[i].id, choice: k }]);
  };

  const next = async () => {
    if (i + 1 < EXPERT_ROUND) {
      setI(i + 1);
      setPicked(null);
      window.scrollTo({ top: 0 });
      return;
    }
    setPhase("done");
    window.scrollTo({ top: 0 });
    try {
      const res = await fetch("/api/game/expert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const d = (await res.json()) as { hist?: number[] };
      if (d.hist?.length) setHist(d.hist);
    } catch {}
  };

  const level = levelFor(correct);

  const share = async (withCard: boolean) => {
    const url = `${location.origin}/khabeer`;
    const text = `طلعت «${level.title}» في «عندك خبير؟»، جبت ${ar(correct)} من ${ar(EXPERT_ROUND)}. أنت مقبل على البنيان؟ شوف مستواك.`;
    if (!withCard) {
      const r = await shareOrCopy({ title: "عندك خبير؟", text, url });
      if (r === "copied") {
        setToast("انسخ الرابط، أرسله لربعك");
        setTimeout(() => setToast(""), 2600);
      }
      return;
    }
    const file = await resultCard({
      kicker: "عندك خبير؟ اختبار المقبل على البنيان",
      big: correct ? ar(correct) : "صفر",
      small: `إجابة صحيحة من ${ar(EXPERT_ROUND)}`,
      lines: [`مستواي: ${level.title}`, "وأنت، تعرف لبنيانك؟"],
      url: `${location.host}/khabeer`,
      name: "aulearch-khabeer.png",
    });
    if (!file) return;
    const r = await shareOrCopy({ title: "عندك خبير؟", text, url, file });
    if (r === "copied" || r === "failed") download(file);
  };

  if (phase === "play" && qs[i]) {
    const q = qs[i];
    const done = picked !== null;
    return (
      <main className="g-page">
        <GameHeader label="عندك خبير؟" />
        <section className="g-play wrap">
          <div className="g-hud">
            <div className="g-side">
              <small>صح</small>
              <strong className="tabular">{correct ? ar(correct) : "صفر"}</strong>
            </div>
            <div className="g-steps is-ten" aria-label={`سؤال ${ar(i + 1)} من ${ar(EXPERT_ROUND)}`}>
              {qs.map((_, k) => (
                <span key={k} className={k < i ? "is-done" : k === i ? "is-now" : ""} />
              ))}
            </div>
            <div className="g-side is-op">
              <small>سؤال</small>
              <strong className="tabular">
                {ar(i + 1)}/{ar(EXPERT_ROUND)}
              </strong>
            </div>
          </div>
          <h2 key={q.id} className="g-q">{q.q}</h2>
          <div key={`o-${q.id}`} className="g-opts">
            {order(seed, q.id).map((k) => {
              const state = !done ? "" : k === q.a ? "is-right" : k === picked ? "is-wrong" : "is-dim";
              return (
                <button key={k} className={`g-opt ${state}`} onClick={() => answer(k)} disabled={done}>
                  {q.o[k]}
                </button>
              );
            })}
          </div>
          {done && (
            <div className="g-after" role="status">
              <p className="g-verdict">{picked === q.a ? "صح عليك" : "لا، الصح هو المظلل"}</p>
              <p className="g-note">{q.note}</p>
              <button className="btn btn-primary g-next" onClick={next} autoFocus>
                {i + 1 < EXPERT_ROUND ? "التالي" : "شوف مستواك"}
              </button>
            </div>
          )}
        </section>
      </main>
    );
  }

  if (phase === "done") {
    const pct = betterThan(hist, correct);
    return (
      <main className="g-page">
        <GameHeader label="عندك خبير؟" />
        <section className="g-result wrap">
          <p className="eyebrow">مستواك في البنيان</p>
          <h1 className="g-title">{level.title}</h1>
          <p className="g-score tabular">
            {correct ? ar(correct) : "صفر"}
            <small> من {ar(EXPERT_ROUND)}</small>
          </p>
          <p className="g-verdict-big">{level.line}</p>
          {pct !== null && <p className="muted">أعلى من {ar(pct)}٪ من اللي لعبوا.</p>}
          <ol className="g-ladder" aria-label="المستويات">
            {levels.map((l) => (
              <li key={l.title} className={l === level ? "is-mine" : ""}>
                <span>{l.title}</span>
                <small className="tabular">{ar(l.min)} إلى {ar(l.max)} صح</small>
              </li>
            ))}
          </ol>
          <div className="actions g-actions">
            <button className="btn btn-primary" onClick={() => share(true)}>
              انشر بطاقة مستواك
            </button>
            <button className="btn g-btn-line" onClick={() => share(false)}>
              تحدّ ربعك
            </button>
            <button className="btn g-btn-line" onClick={start}>
              أسئلة ثانية
            </button>
          </div>
          <div className="g-cross">
            <Link href="/#calc" className="g-cross-card">
              <small>من أوليه أرتش</small>
              <strong>ناوي تبني؟</strong>
              <span>احسب تكلفة تصميم فيلتك في دقيقة، واجتماعك الأول بعد دوامك.</span>
            </Link>
            <Link href="/tahaddi" className="g-cross-card">
              <small>اللعبة الأولى</small>
              <strong>أي منطقة تعرف عمارتها؟</strong>
              <span>تحدي بين مناطق المملكة على الحوي والدروازة والأبراج.</span>
            </Link>
          </div>
        </section>
        {toast && <p className="g-toast" role="status">{toast}</p>}
      </main>
    );
  }

  return (
    <main className="g-page">
      <GameHeader label="عندك خبير؟" />
      <section className="g-home is-single wrap">
        <div className="g-intro">
          <p className="eyebrow">للمقبل على البنيان</p>
          <h1 className="g-title">عندك خبير؟</h1>
          <p className="lead">
            عشرة أسئلة بسيطة عن الأرض والرخصة والهيكل والعزل. لو ناوي تبني، تعرف لبنيانك ولا تحتاج شور؟
          </p>
          <ol className="g-ladder" aria-label="المستويات">
            {levels.map((l) => (
              <li key={l.title}>
                <span>{l.title}</span>
                <small className="tabular">{ar(l.min)} إلى {ar(l.max)} صح</small>
              </li>
            ))}
          </ol>
          <div className="actions">
            <button className="btn btn-primary g-go" onClick={start}>
              ابدأ الاختبار
            </button>
          </div>
          <p className="muted g-small">بدون تسجيل. دقيقتين وتعرف مستواك.</p>
        </div>
      </section>
    </main>
  );
}
