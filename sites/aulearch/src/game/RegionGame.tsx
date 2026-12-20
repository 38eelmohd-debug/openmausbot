"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Board } from "@/app/api/game/board/route";
import {
  order,
  pick,
  points,
  regionName,
  regions,
  ROUND,
  SECONDS,
  type Q,
  type RegionId,
} from "./data";
import { ar, ar1, Crenel, download, GameHeader, resultCard, shareOrCopy, Wall } from "./ui";

type Ghost = { r: string; p: number[]; ms: number[]; fromLink?: boolean };
type Answer = { id: string; choice: number; ms: number };

const KEY = "aule.region";
const K = 10;
const MIN_GAMES = 3;

function ranked(board: Board | null) {
  if (!board?.on) return [];
  const played = board.rows.filter((r) => r.n > 0);
  const mean = played.length
    ? played.reduce((s, r) => s + r.sum, 0) / played.reduce((s, r) => s + r.n, 0)
    : 0;
  return board.rows
    .map((r) => ({ ...r, avg: r.n ? (r.sum + K * mean) / (r.n + K) : 0 }))
    .filter((r) => r.n >= MIN_GAMES)
    .sort((a, b) => b.avg - a.avg);
}

function parseLink(): { seed: number; ghost: Ghost } | null {
  const s = new URLSearchParams(location.search);
  const seed = Number(s.get("c"));
  const r = s.get("r") || "";
  const g = (s.get("g") || "").split("_");
  if (!seed || !regionName(r) || g.length !== 2) return null;
  const p = g[0].split(".").map(Number);
  const ms = g[1].split(".").map((v) => Number(v) * 100);
  if (p.length !== ROUND || ms.length !== ROUND || [...p, ...ms].some((v) => !Number.isFinite(v)))
    return null;
  return { seed, ghost: { r, p: p.map((v) => Math.max(0, Math.min(100, v))), ms, fromLink: true } };
}

export default function RegionGame() {
  const [region, setRegion] = useState<RegionId | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [phase, setPhase] = useState<"home" | "play" | "done">("home");
  const [seed, setSeed] = useState(0);
  const [qs, setQs] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [pts, setPts] = useState<(number | null)[]>(Array(ROUND).fill(null));
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [ghostPts, setGhostPts] = useState<(number | null)[]>(Array(ROUND).fill(null));
  const [invite, setInvite] = useState<{ seed: number; ghost: Ghost } | null>(null);
  const [toast, setToast] = useState("");
  const t0 = useRef(0);
  const bar = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const loadBoard = useCallback(async (not?: string) => {
    try {
      const res = await fetch(`/api/game/board${not ? `?not=${not}` : ""}`, { cache: "no-store" });
      const b = (await res.json()) as Board;
      setBoard(b);
      return b;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    // Read browser-only state after hydration so the prerendered page matches.
    queueMicrotask(() => {
      const saved = localStorage.getItem(KEY) as RegionId | null;
      if (saved && regionName(saved)) setRegion(saved);
      setInvite(parseLink());
      loadBoard();
    });
    const id = setInterval(() => loadBoard(), 30000);
    return () => clearInterval(id);
  }, [loadBoard]);

  const choose = (r: RegionId) => {
    setRegion(r);
    localStorage.setItem(KEY, r);
  };

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };

  const start = async () => {
    if (!region) return;
    const fromLink = invite && invite.ghost.r !== region ? invite : null;
    const s = fromLink ? fromLink.seed : 1 + Math.floor(Math.random() * 2 ** 30);
    let g: Ghost | null = fromLink ? fromLink.ghost : null;
    if (!g) {
      const b = await loadBoard(region);
      g = b?.ghost ?? null;
    }
    setSeed(s);
    setQs(pick(s));
    setGhost(g);
    setGhostPts(Array(ROUND).fill(null));
    setPts(Array(ROUND).fill(null));
    setAnswers([]);
    setI(0);
    setPicked(null);
    setPhase("play");
    window.scrollTo({ top: 0 });
  };

  const answer = useCallback(
    (choice: number) => {
      if (picked !== null || phase !== "play") return;
      cancelAnimationFrame(raf.current);
      const q = qs[i];
      const ms = Math.min(SECONDS * 1000, performance.now() - t0.current);
      setPicked(choice);
      setAnswers((a) => [...a, { id: q.id, choice, ms }]);
      setPts((p) => p.map((v, k) => (k === i ? points(choice === q.a, ms) : v)));
      if (ghost) setGhostPts((p) => p.map((v, k) => (k === i ? ghost.p[i] : v)));
    },
    [picked, phase, qs, i, ghost],
  );

  // Countdown for the open question; the opponent "answers" at its recorded time.
  useEffect(() => {
    if (phase !== "play" || picked !== null || !qs[i]) return;
    t0.current = performance.now();
    const tick = () => {
      const el = performance.now() - t0.current;
      const left = Math.max(0, 1 - el / (SECONDS * 1000));
      if (bar.current) bar.current.style.transform = `scaleX(${left})`;
      if (ghost && el >= ghost.ms[i])
        setGhostPts((p) => (p[i] === null ? p.map((v, k) => (k === i ? ghost.p[i] : v)) : p));
      if (left <= 0) answer(-1);
      else raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, picked, i, qs, ghost, answer]);

  const total = pts.reduce<number>((s, v) => s + (v ?? 0), 0);
  const ghostTotal = ghostPts.reduce<number>((s, v) => s + (v ?? 0), 0);

  const next = async () => {
    if (i + 1 < ROUND) {
      setI(i + 1);
      setPicked(null);
      window.scrollTo({ top: 0 });
      return;
    }
    setPhase("done");
    window.scrollTo({ top: 0 });
    try {
      await fetch("/api/game/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          region,
          answers,
          vs: ghost ? { region: ghost.r, score: ghost.p.reduce((s, v) => s + v, 0) } : undefined,
        }),
      });
    } catch {}
    loadBoard();
  };

  const table = useMemo(() => ranked(board), [board]);
  const myRank = region ? table.findIndex((r) => r.id === region) : -1;

  const challengeUrl = () => {
    const p = pts.map((v) => v ?? 0).join(".");
    const ms = answers.map((a) => Math.round(a.ms / 100)).join(".");
    return `${location.origin}/tahaddi?c=${seed}&r=${region}&g=${p}_${ms}`;
  };

  const shareChallenge = async () => {
    const r = await shareOrCopy({
      title: "تحدي عمارة المناطق",
      text: `جبت ${ar(total)} من ٥٠٠ باسم ${regionName(region!)} في تحدي عمارة المناطق. نفس الأسئلة تنتظرك، وريني وش عندك.`,
      url: challengeUrl(),
    });
    if (r === "copied") flash("انسخ الرابط، أرسله لربعك");
  };

  const shareCard = async () => {
    const file = await resultCard({
      kicker: "تحدي عمارة مناطق المملكة",
      big: total ? ar(total) : "صفر",
      small: "نقطة من ٥٠٠",
      lines: [`لعبت باسم ${regionName(region!)}`, ghost ? (total > ghostTotal ? `وغلبت خصمي من ${regionName(ghost.r)}` : total < ghostTotal ? `وغلبني خصمي من ${regionName(ghost.r)}` : `وتعادلت مع ${regionName(ghost.r)}`) : "وش تعرف عن عمارة ديرتك؟"],
      wall: pts.map((v) => v ?? 0),
      url: `${location.host}/tahaddi`,
      name: "aulearch-tahaddi.png",
    });
    if (!file) return;
    const r = await shareOrCopy({ title: "نتيجتي", text: "وش تعرف عن عمارة ديرتك؟", url: `${location.origin}/tahaddi`, file });
    if (r === "copied" || r === "failed") download(file);
  };

  if (phase === "play" && qs[i]) {
    const q = qs[i];
    const ord = order(seed, q.id);
    const done = picked !== null;
    const gotIt = done && picked === q.a;
    return (
      <main className="g-page">
        <GameHeader label="تحدي المناطق" />
        <section className="g-play wrap">
          <div className="g-hud">
            <div className="g-side">
              <small>{regionName(region!)}</small>
              <strong className="tabular">{total ? ar(total) : "صفر"}</strong>
            </div>
            <div className="g-steps" aria-label={`سؤال ${ar(i + 1)} من ${ar(ROUND)}`}>
              {qs.map((_, k) => (
                <span key={k} className={k < i ? "is-done" : k === i ? "is-now" : ""} />
              ))}
            </div>
            <div className="g-side is-op">
              <small>{ghost ? `خصمك من ${regionName(ghost.r)}` : "بدون خصم"}</small>
              <strong className="tabular">{ghost ? (ghostTotal ? ar(ghostTotal) : "صفر") : "—"}</strong>
            </div>
          </div>
          <div className="g-timer" aria-hidden="true">
            <span ref={bar} />
          </div>
          <p className="g-cat">
            سؤال {ar(i + 1)} من {ar(ROUND)}، {q.cat}
          </p>
          <h2 key={q.id} className="g-q">{q.q}</h2>
          <div key={`o-${q.id}`} className="g-opts">
            {ord.map((k) => {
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
              <p className="g-verdict">
                {gotIt ? `صح! +${ar(pts[i] ?? 0)}` : picked === -1 ? "خلص الوقت" : "مو هذي"}
              </p>
              <p className="g-note">{q.note}</p>
              <button className="btn btn-primary g-next" onClick={next} autoFocus>
                {i + 1 < ROUND ? "السؤال اللي بعده" : "شوف نتيجتك"}
              </button>
            </div>
          )}
          <Wall points={pts} live={i} />
        </section>
      </main>
    );
  }

  if (phase === "done") {
    const gt = ghost ? ghost.p.reduce((s, v) => s + v, 0) : 0;
    const verdict = !ghost
      ? null
      : total > gt
        ? `غلبت خصمك من ${regionName(ghost.r)}، ${ar(total)} مقابل ${ar(gt)}.`
        : total < gt
          ? `غلبك خصمك من ${regionName(ghost.r)}، ${ar(gt)} مقابل ${ar(total)}. ردها له.`
          : `تعادل مع ${regionName(ghost.r)}، ${ar(total)} لكل واحد.`;
    return (
      <main className="g-page">
        <GameHeader label="تحدي المناطق" />
        <section className="g-result wrap">
          <p className="eyebrow">باسم {regionName(region!)}</p>
          <p className="g-score tabular">
            {total ? ar(total) : "صفر"}
            <small> من ٥٠٠</small>
          </p>
          {verdict && <p className="g-verdict-big">{verdict}</p>}
          {myRank >= 0 && (
            <p className="muted">
              {regionName(region!)} الحين في المركز {ar(myRank + 1)} من {ar(table.length)}.
              {myRank > 0 && ` الفرق بينكم وبين ${regionName(table[myRank - 1].id)} ${ar1(table[myRank - 1].avg - table[myRank].avg)} نقطة.`}
            </p>
          )}
          <Wall points={pts} />
          <div className="actions g-actions">
            <button className="btn btn-primary" onClick={shareChallenge}>
              تحدّ ربعك بنفس الأسئلة
            </button>
            <button className="btn g-btn-line" onClick={shareCard}>
              انشر بطاقة نتيجتك
            </button>
            <button className="btn g-btn-line" onClick={start}>
              العب مرة ثانية
            </button>
          </div>
          <div className="g-cross">
            <Link href="/khabeer" className="g-cross-card">
              <small>اللعبة الثانية</small>
              <strong>عندك خبير؟</strong>
              <span>عشرة أسئلة لكل مقبل على البنيان. حدد مستواك.</span>
            </Link>
            <Link href="/#calc" className="g-cross-card">
              <small>من أوليه أرتش</small>
              <strong>تبغى فيلا لها هوية؟</strong>
              <span>احسب تكلفة تصميم فيلتك في دقيقة.</span>
            </Link>
          </div>
        </section>
        {toast && <p className="g-toast" role="status">{toast}</p>}
      </main>
    );
  }

  return (
    <main className="g-page">
      <GameHeader label="تحدي المناطق" />
      <section className="g-home wrap">
        <div className="g-intro">
          <p className="eyebrow">تحدي مناطق المملكة الـ١٣ في العمارة</p>
          <h1 className="g-title">أي منطقة تعرف عمارتها؟</h1>
          <p className="lead">
            خمسة أسئلة عن الحوي والدروازة والروشان والأبراج والشوارع. الصح له نقاط، والأسرع ياخذ أكثر،
            وكل نقطة تنكتب باسم ديرتك.
          </p>

          {invite && (
            <p className="g-invite">
              واحد من {regionName(invite.ghost.r)} تحداك بـ{" "}
              <strong>{ar(invite.ghost.p.reduce((s, v) => s + v, 0))}</strong> نقطة. نفس الأسئلة، وريه.
            </p>
          )}

          <fieldset className="g-regions">
            <legend>{region ? "تلعب باسم" : "اختر ديرتك"}</legend>
            <div className="g-chips">
              {regions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="g-chip"
                  aria-pressed={region === r.id}
                  onClick={() => choose(r.id)}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="actions">
            <button className="btn btn-primary g-go" onClick={start} disabled={!region}>
              {region ? `افزع لـ${regionName(region)}` : "اختر ديرتك أول"}
            </button>
          </div>
          <p className="muted g-small">
            بدون تسجيل. دقيقة وتخلص.
            {board?.on && board.live > 0 && `، و${ar(board.live)} لعبة آخر ١٠ دقايق`}
          </p>
        </div>

        <aside className="g-board" aria-labelledby="board-title">
          <Crenel />
          <div className="g-board-in">
            <div className="g-board-head">
              <h2 id="board-title">من أقوى منطقة؟</h2>
              {board?.on && board.total > 0 && <small className="muted">{ar(board.total)} لعبة للحين</small>}
            </div>
            {table.length ? (
              <ol className="g-rows">
                {table.map((r, k) => {
                  const meta = regions.find((x) => x.id === r.id)!;
                  const top = table[0].avg || 1;
                  return (
                    <li key={r.id} className={r.id === region ? "is-mine" : ""}>
                      <span className="g-rank tabular">{ar(k + 1)}</span>
                      <span className="g-name">
                        {meta.name}
                        <small>طابع {meta.style}، {ar(r.n)} لعبة</small>
                      </span>
                      <span className="g-avg tabular">{ar1(r.avg)}</span>
                      <span className="g-bar" style={{ transform: `scaleX(${r.avg / top})` }} aria-hidden="true" />
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="g-empty">
                الترتيب يفتح أول ما تلعب كل منطقة {ar(MIN_GAMES)} لعبات. كن أول من يكتب اسم ديرته هنا.
              </p>
            )}
            <p className="g-fine muted">
              الرقم معدل نقاط المنطقة من ٥٠٠. المناطق اللي لعباتها قليلة نقرّب معدلها من معدل المملكة عشان العدل.
            </p>
          </div>
        </aside>
      </section>
      {toast && <p className="g-toast" role="status">{toast}</p>}
    </main>
  );
}
