"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Board } from "@/app/api/game/board/route";
import type { Stats } from "@/app/api/game/stats/route";
import type { DuelState } from "@/app/api/duel/route";
import { loadWiki, Options, QMedia, ReportBox, Source, StatsPanel } from "./parts";
import {
  MAX_SCORE,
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

type Ghost = { r: string; p: number[]; ms: number[] };
type Answer = { id: string; choice: number; ms: number };
type Phase = "home" | "seek" | "host" | "duel" | "solo" | "done";

const KEY = "aule.region";
const K = 10;
const MIN_GAMES = 3;
const SEEK_FALLBACK = 20;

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

function parseLink() {
  const s = new URLSearchParams(location.search);
  const room = s.get("room");
  if (room && /^\d{4}$/.test(room)) return { kind: "room" as const, code: room };
  const seed = Number(s.get("c"));
  const r = s.get("r") || "";
  const g = (s.get("g") || "").split("_");
  if (!seed || !regionName(r) || g.length !== 2) return null;
  const p = g[0].split(".").map(Number);
  const ms = g[1].split(".").map((v) => Number(v) * 100);
  if (p.length !== ROUND || ms.length !== ROUND || [...p, ...ms].some((v) => !Number.isFinite(v))) return null;
  return { kind: "ghost" as const, seed, ghost: { r, p: p.map((v) => Math.max(0, Math.min(100, v))), ms } };
}

function myId() {
  let id = localStorage.getItem("aule.me");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("aule.me", id);
  }
  return id;
}

const post = (url: string, body: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(
    (r) => r.json(),
  );

const sum = (xs: (number | null | undefined)[]) => xs.reduce<number>((s, v) => s + (v ?? 0), 0);
const num = (n: number) => (n ? ar(n) : "صفر");

export default function RegionGame() {
  const [region, setRegion] = useState<RegionId | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [phase, setPhase] = useState<Phase>("home");
  const [link, setLink] = useState<ReturnType<typeof parseLink>>(null);
  const [toast, setToast] = useState("");

  const [seed, setSeed] = useState(0);
  const [qs, setQs] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [pts, setPts] = useState<(number | null)[]>(Array(ROUND).fill(null));
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [ghostPts, setGhostPts] = useState<(number | null)[]>(Array(ROUND).fill(null));
  const t0 = useRef(0);
  const bar = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const [seekFor, setSeekFor] = useState(0);
  const [code, setCode] = useState("");
  const [room, setRoom] = useState("");
  const [duel, setDuel] = useState<DuelState | null>(null);
  const [duelPick, setDuelPick] = useState<Record<number, number>>({});
  const offset = useRef(0);
  const [now, setNow] = useState(0);

  const loadBoard = useCallback(async (not?: string) => {
    try {
      const b = (await (await fetch(`/api/game/board${not ? `?not=${not}` : ""}`, { cache: "no-store" })).json()) as Board;
      setBoard(b);
      return b;
    } catch {
      return null;
    }
  }, []);
  const loadStats = useCallback(async () => {
    try {
      setStats((await (await fetch("/api/game/stats", { cache: "no-store" })).json()) as Stats);
    } catch {}
  }, []);

  const [presence, setPresence] = useState({ online: 1, waiting: false });
  useEffect(() => {
    if (phase !== "home") return;
    let stop = false;
    const ping = () => {
      if (document.hidden) return;
      post("/api/game/presence", { me: myId() })
        .then((p: { online: number; waiting: boolean }) => !stop && setPresence(p))
        .catch(() => {});
    };
    const first = setTimeout(ping, 0);
    const t = setInterval(ping, 30_000);
    return () => {
      stop = true;
      clearTimeout(first);
      clearInterval(t);
    };
  }, [phase]);

  useEffect(() => {
    queueMicrotask(() => {
      const saved = localStorage.getItem(KEY) as RegionId | null;
      if (saved && regionName(saved)) setRegion(saved);
      setLink(parseLink());
      loadBoard();
      loadStats();
    });
    const id = setInterval(() => {
      if (document.visibilityState === "visible") loadBoard();
    }, 60000);
    return () => clearInterval(id);
  }, [loadBoard, loadStats]);

  const choose = (r: RegionId) => {
    setRegion(r);
    localStorage.setItem(KEY, r);
  };
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };
  const top = () => window.scrollTo({ top: 0 });

  /* solo */

  const startSolo = async (fromLink?: { seed: number; ghost: Ghost }) => {
    if (!region) return;
    const s = fromLink ? fromLink.seed : 1 + Math.floor(Math.random() * 2 ** 30);
    let g: Ghost | null = fromLink?.ghost ?? null;
    if (!g) g = (await loadBoard(region))?.ghost ?? null;
    const round = pick(s);
    round.forEach((q) => q.wiki && loadWiki(q.wiki));
    setSeed(s);
    setQs(round);
    setGhost(g);
    setGhostPts(Array(ROUND).fill(null));
    setPts(Array(ROUND).fill(null));
    setAnswers([]);
    setI(0);
    setPicked(null);
    setPhase("solo");
    top();
  };

  const answer = useCallback(
    (choice: number) => {
      if (picked !== null || phase !== "solo") return;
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

  useEffect(() => {
    if (phase !== "solo" || picked !== null || !qs[i]) return;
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

  const nextSolo = async () => {
    if (i + 1 < ROUND) {
      setI(i + 1);
      setPicked(null);
      top();
      return;
    }
    setPhase("done");
    top();
    try {
      await post("/api/game/play", {
        region,
        answers,
        vs: ghost ? { region: ghost.r, score: sum(ghost.p) } : undefined,
      });
    } catch {}
    loadBoard();
    loadStats();
  };

  /* live */

  const enterRoom = useCallback((r: string) => {
    setRoom(r);
    setDuel(null);
    setDuelPick({});
    setPhase("duel");
    window.scrollTo({ top: 0 });
  }, []);

  const seek = () => {
    if (!region) return;
    setSeekFor(0);
    setPhase("seek");
    top();
  };

  useEffect(() => {
    if (phase !== "seek" || !region) return;
    let alive = true;
    const started = Date.now();
    const loop = async () => {
      while (alive) {
        try {
          const r = await post("/api/duel", { op: "find", me: myId(), region });
          if (!alive) return;
          if (r.room) return enterRoom(r.room);
          if (r.error === "store_off") {
            setPhase("home");
            setToast("التحدي المباشر يشتغل أول ما نفعّل قاعدة البيانات");
            setTimeout(() => setToast(""), 2600);
            return;
          }
        } catch {}
        setSeekFor(Math.floor((Date.now() - started) / 1000));
        await new Promise((res) => setTimeout(res, 2000));
      }
    };
    loop();
    return () => {
      alive = false;
    };
  }, [phase, region, enterRoom]);

  const cancelSeek = () => {
    post("/api/duel", { op: "cancel", me: myId() }).catch(() => {});
    setPhase("home");
  };

  const host = async () => {
    if (!region) return;
    try {
      const r = await post("/api/duel", { op: "host", me: myId(), region });
      if (!r.code) return flash("ما قدرنا نفتح غرفة، جرّب بعد شوي");
      setCode(r.code);
      setPhase("host");
      top();
    } catch {
      flash("ما قدرنا نفتح غرفة، جرّب بعد شوي");
    }
  };

  useEffect(() => {
    if (phase !== "host") return;
    const id = setInterval(async () => {
      try {
        const r = await (await fetch(`/api/duel?me=${myId()}`, { cache: "no-store" })).json();
        if (r.room) enterRoom(r.room);
      } catch {}
    }, 2000);
    return () => clearInterval(id);
  }, [phase, enterRoom]);

  const shareRoom = async () => {
    const r = await shareOrCopy({
      title: "تحدي عمارة المناطق",
      text: `تحداني راس براس في «أي منطقة تعرف عمارتها؟». رمز الغرفة ${code}`,
      url: `${location.origin}/tahaddi?room=${code}`,
    });
    if (r === "copied") flash("انسخ الرابط، أرسله لصاحبك");
  };

  const join = async (c: string) => {
    if (!region) return;
    try {
      const r = await post("/api/duel", { op: "join", me: myId(), region, code: c });
      if (r.room) {
        history.replaceState(null, "", "/tahaddi");
        setLink(null);
        return enterRoom(r.room);
      }
      flash(r.error === "self" ? "هذي غرفتك، أرسل الرابط لصاحبك" : "الغرفة انتهت أو دخلها أحد قبلك");
    } catch {
      flash("ما قدرنا ندخل الغرفة");
    }
  };

  type Mode = "solo" | "seek" | "host" | "join" | "ghost";
  const [pending, setPending] = useState<Mode | null>(null);
  const pickRegion = (r: RegionId) => choose(r);
  const go = (m: Mode) => {
    if (!region) {
      setPending(m);
      flash("اختر ديرتك ونبدأ على طول");
      document.querySelector(".g-regions")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (m === "solo") startSolo();
    else if (m === "seek") seek();
    else if (m === "host") host();
    else if (m === "join" && link?.kind === "room") join(link.code);
    else if (m === "ghost" && link?.kind === "ghost") startSolo(link);
  };
  // Picked a mode before a region: start it the moment a region is chosen.
  useEffect(() => {
    if (!region || !pending) return;
    const m = pending;
    queueMicrotask(() => {
      setPending(null);
      go(m);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, pending]);


  useEffect(() => {
    if (phase !== "duel" || !room) return;
    let alive = true;
    const poll = async () => {
      try {
        const sent = Date.now();
        const r = await (await fetch(`/api/duel?me=${myId()}&room=${room}`, { cache: "no-store" })).json();
        if (!alive || !r.state) return;
        offset.current = r.state.now - (sent + Date.now()) / 2;
        setDuel(r.state as DuelState);
      } catch {}
    };
    poll();
    const id = setInterval(poll, 900);
    const tick = setInterval(() => setNow(Date.now() + offset.current), 100);
    return () => {
      alive = false;
      clearInterval(id);
      clearInterval(tick);
    };
  }, [phase, room]);

  const duelSeed = duel?.seed ?? 0;
  const duelQs = useMemo(() => (duelSeed ? pick(duelSeed) : []), [duelSeed]);
  useEffect(() => {
    duelQs.forEach((q) => q.wiki && loadWiki(q.wiki));
  }, [duelQs]);

  const view = useMemo(() => {
    if (!duel) return null;
    const { starts, end } = duel;
    let cur = -1;
    starts.forEach((s, k) => {
      if (now >= s) cur = k;
    });
    const mine = duel.sides[duel.you];
    const theirs = duel.sides[duel.you === "a" ? "b" : "a"];
    if (end && now >= end) return { kind: "over" as const, mine, theirs };
    if (cur < 0) return { kind: "count" as const, left: Math.ceil(((starts[0] ?? now) - now) / 1000), mine, theirs };
    const open =
      now < starts[cur] + SECONDS * 1000 && !(mine.ans[cur] && theirs.ans[cur]) && !starts[cur + 1] && !end;
    return { kind: open ? ("open" as const) : ("reveal" as const), k: cur, mine, theirs };
  }, [duel, now]);

  useEffect(() => {
    if (view?.kind !== "open" || !duel) return;
    const s = duel.starts[view.k];
    const left = Math.max(0, 1 - (now - s) / (SECONDS * 1000));
    if (bar.current) bar.current.style.transform = `scaleX(${left})`;
  }, [view, duel, now]);

  const duelAnswer = async (k: number, choice: number) => {
    if (duelPick[k] !== undefined) return;
    setDuelPick((p) => ({ ...p, [k]: choice }));
    try {
      await post("/api/duel", { op: "answer", me: myId(), room, k, choice });
    } catch {}
  };

  const recorded = useRef("");
  const over = view?.kind === "over";
  useEffect(() => {
    if (over && recorded.current !== room) {
      recorded.current = room;
      const id = setTimeout(() => {
        loadBoard();
        loadStats();
      }, 1500);
      return () => clearTimeout(id);
    }
  }, [over, room, loadBoard, loadStats]);

  /* derived */

  const total = sum(pts);
  const ghostTotal = sum(ghostPts);
  const table = useMemo(() => ranked(board), [board]);
  const rankOf = (r: string | null) => (r ? table.findIndex((x) => x.id === r) : -1);

  const challengeUrl = () => {
    const p = pts.map((v) => v ?? 0).join(".");
    const ms = answers.map((a) => Math.round(a.ms / 100)).join(".");
    return `${location.origin}/tahaddi?c=${seed}&r=${region}&g=${p}_${ms}`;
  };

  const shareChallenge = async () => {
    const r = await shareOrCopy({
      title: "تحدي عمارة المناطق",
      text: `جبت ${num(total)} من ${ar(MAX_SCORE)} باسم ${regionName(region!)} في تحدي عمارة المناطق. نفس الأسئلة تنتظرك، وريني وش عندك.`,
      url: challengeUrl(),
    });
    if (r === "copied") flash("انسخ الرابط، أرسله لربعك");
  };

  const shareCard = async (score: number, line2: string, wall: number[]) => {
    const file = await resultCard({
      kicker: "تحدي عمارة مناطق المملكة",
      big: num(score),
      small: `نقطة من ${ar(MAX_SCORE)}`,
      lines: [`لعبت باسم ${regionName(region!)}`, line2],
      wall,
      url: `${location.host}/tahaddi`,
      name: "aulearch-tahaddi.png",
    });
    if (!file) return;
    const r = await shareOrCopy({ title: "نتيجتي", text: "وش تعرف عن عمارة ديرتك؟", url: `${location.origin}/tahaddi`, file });
    if (r === "copied" || r === "failed") download(file);
  };

  const rankLine = (r: string | null) => {
    const k = rankOf(r);
    if (k < 0 || !r) return null;
    return (
      <p className="muted">
        {regionName(r)} الحين في المركز {ar(k + 1)} من {ar(table.length)}.
        {k > 0 && ` الفرق بينكم وبين ${regionName(table[k - 1].id)} ${ar1(table[k - 1].avg - table[k].avg)} نقطة.`}
      </p>
    );
  };

  const cross = (
    <div className="g-cross">
      <Link href="/khabeer" className="g-cross-card">
        <small>اللعبة الثانية</small>
        <strong>عندك خبير؟</strong>
        <span>خمسة عشر سؤال لكل مقبل على البنيان. حدد مستواك.</span>
      </Link>
      <Link href="/#calc" className="g-cross-card">
        <small>من أوليه أرتش</small>
        <strong>تبغى فيلا لها هوية؟</strong>
        <span>احسب تكلفة تصميم فيلتك في دقيقة.</span>
      </Link>
    </div>
  );

  const header = <GameHeader label="تحدي المناطق" />;
  const toastEl = toast && (
    <p className="g-toast" role="status">
      {toast}
    </p>
  );

  /* screens */

  if (phase === "seek") {
    return (
      <main className="g-page">
        {header}
        <section className="g-wait wrap">
          <div className="g-radar" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="eyebrow">تحدي مباشر راس براس</p>
          <h1 className="g-title is-mid">ندوّر لك خصم…</h1>
          <p className="lead">
            تلعب باسم {regionName(region!)}. أول ما يدخل أحد، تبدأ المواجهة: نفس الأسئلة، نفس الوقت، والأسرع ياخذ أكثر.
          </p>
          <p className="muted tabular">{ar(seekFor)} ثانية</p>
          <div className="actions g-actions">
            {seekFor >= SEEK_FALLBACK && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  cancelSeek();
                  startSolo();
                }}
              >
                العب ضد آخر لاعب من منطقة ثانية
              </button>
            )}
            <button
              className="btn g-btn-line"
              onClick={() => {
                cancelSeek();
                host();
              }}
            >
              تحدّ صديق برمز بدالها
            </button>
            <button className="btn g-btn-line" onClick={cancelSeek}>
              رجوع
            </button>
          </div>
        </section>
        {toastEl}
      </main>
    );
  }

  if (phase === "host") {
    return (
      <main className="g-page">
        {header}
        <section className="g-wait wrap">
          <p className="eyebrow">غرفتك جاهزة</p>
          <p className="g-code tabular" dir="ltr">
            {code.split("").join(" ")}
          </p>
          <p className="lead">أرسل الرابط لصاحبك. أول ما يدخل، تبدأ المواجهة تلقائياً.</p>
          <div className="actions g-actions">
            <button className="btn btn-primary" onClick={shareRoom}>
              أرسل رابط التحدي
            </button>
            <button className="btn g-btn-line" onClick={() => setPhase("home")}>
              رجوع
            </button>
          </div>
          <p className="muted g-small">الغرفة تنتظر ١٥ دقيقة.</p>
        </section>
        {toastEl}
      </main>
    );
  }

  if (phase === "duel") {
    if (!duel || !view)
      return (
        <main className="g-page">
          {header}
          <section className="g-wait wrap">
            <h1 className="g-title is-mid">نجهّز المواجهة…</h1>
          </section>
        </main>
      );
    const myScore = sum(view.mine.ans.map((a) => a?.pts));
    const theirScore = sum(view.theirs.ans.map((a) => a?.pts));

    if (view.kind === "count") {
      return (
        <main className="g-page">
          {header}
          <section className="g-wait wrap">
            <p className="eyebrow">لقينا لك خصم</p>
            <h1 className="g-title is-mid">
              {regionName(view.mine.region)} ضد {regionName(view.theirs.region)}
            </h1>
            <p className="g-count tabular" key={view.left}>
              {ar(Math.max(1, view.left))}
            </p>
            <p className="muted">
              {ar(ROUND)} أسئلة، {ar(SECONDS)} ثانية لكل سؤال. الصح والأسرع يكسب.
            </p>
          </section>
        </main>
      );
    }

    if (view.kind === "over") {
      const won = myScore > theirScore;
      const lost = myScore < theirScore;
      const line = won
        ? `وغلبت خصمي من ${regionName(view.theirs.region)}`
        : lost
          ? `وغلبني خصمي من ${regionName(view.theirs.region)}`
          : `وتعادلت مع ${regionName(view.theirs.region)}`;
      return (
        <main className="g-page">
          {header}
          <section className="g-result wrap">
            <p className="eyebrow">انتهت المواجهة</p>
            <h1 className="g-title is-mid">{won ? "فزت!" : lost ? "خسرتها هالمرة" : "تعادل"}</h1>
            <div className="g-versus tabular">
              <div className={won ? "is-win" : ""}>
                <small>أنت، {regionName(view.mine.region)}</small>
                <strong>{num(myScore)}</strong>
              </div>
              <div className={lost ? "is-win" : ""}>
                <small>خصمك، {regionName(view.theirs.region)}</small>
                <strong>{num(theirScore)}</strong>
              </div>
            </div>
            <ol className="g-recap">
              <li className="g-recap-head" aria-hidden="true">
                <span>السؤال</span>
                <b>أنت</b>
                <b>خصمك</b>
              </li>
              {duelQs.map((q, k) => (
                <li key={q.id}>
                  <span>{q.q}</span>
                  <b className="tabular">{num(view.mine.ans[k]?.pts ?? 0)}</b>
                  <b className="tabular">{num(view.theirs.ans[k]?.pts ?? 0)}</b>
                </li>
              ))}
            </ol>
            {rankLine(region)}
            <div className="actions g-actions">
              <button className="btn btn-primary" onClick={seek}>
                مواجهة ثانية
              </button>
              <button
                className="btn g-btn-line"
                onClick={() => shareCard(myScore, line, view.mine.ans.map((a) => a?.pts ?? 0))}
              >
                انشر بطاقة نتيجتك
              </button>
              <button className="btn g-btn-line" onClick={() => setPhase("home")}>
                الترتيب
              </button>
            </div>
            <ReportBox qs={duelQs} />
            {cross}
          </section>
          {toastEl}
        </main>
      );
    }

    const k = view.k;
    const q = duelQs[k];
    const mine = view.mine.ans[k];
    const theirs = view.theirs.ans[k];
    const myPick = mine?.c ?? duelPick[k] ?? null;
    const reveal = view.kind === "reveal";
    return (
      <main className="g-page">
        {header}
        <section className="g-play wrap">
          <div className="g-hud">
            <div className="g-side">
              <small>أنت، {regionName(view.mine.region)}</small>
              <strong className="tabular">{num(myScore)}</strong>
            </div>
            <div className="g-steps" aria-label={`سؤال ${ar(k + 1)} من ${ar(ROUND)}`}>
              {duelQs.map((_, j) => (
                <span key={j} className={j < k ? "is-done" : j === k ? "is-now" : ""} />
              ))}
            </div>
            <div className="g-side is-op">
              <small>خصمك من {regionName(view.theirs.region)}</small>
              <strong className="tabular">{num(theirScore)}</strong>
            </div>
          </div>
          <div className="g-timer" aria-hidden="true">
            <span ref={bar} style={reveal ? { transform: "scaleX(0)" } : undefined} />
          </div>
          <p className="g-cat">
            سؤال {ar(k + 1)} من {ar(ROUND)}، {q.cat}
            {!reveal && (
              <span className={`g-opp-state${theirs ? " is-in" : ""}`}>{theirs ? "خصمك جاوب" : "خصمك يفكر…"}</span>
            )}
          </p>
          <h2 key={q.id} className="g-q">
            {q.q}
          </h2>
          <QMedia q={q} revealed={reveal} />
          <Options
            q={q}
            ord={order(duel.seed, q.id)}
            picked={myPick}
            reveal={reveal}
            other={reveal ? (theirs?.c ?? null) : null}
            onPick={(c) => duelAnswer(k, c)}
          />
          {reveal ? (
            <div className="g-after" role="status">
              <p className="g-verdict">
                {mine && mine.pts > 0 ? `صح! +${ar(mine.pts)}` : myPick === null ? "خلص الوقت" : "مو هذي"}
                <span className="g-verdict-op">
                  خصمك {theirs && theirs.pts > 0 ? `+${ar(theirs.pts)}` : "ما جابها"}
                </span>
              </p>
              <p className="g-note">{q.note}</p>
              <Source q={q} />
              <p className="muted g-small">{k + 1 < ROUND ? "السؤال اللي بعده يبدأ لحاله…" : "النتيجة بعد ثواني…"}</p>
            </div>
          ) : (
            myPick !== null && <p className="muted g-small">ننتظر خصمك…</p>
          )}
        </section>
      </main>
    );
  }

  if (phase === "solo" && qs[i]) {
    const q = qs[i];
    const done = picked !== null;
    return (
      <main className="g-page">
        {header}
        <section className="g-play wrap">
          <div className="g-hud">
            <div className="g-side">
              <small>{regionName(region!)}</small>
              <strong className="tabular">{num(total)}</strong>
            </div>
            <div className="g-steps" aria-label={`سؤال ${ar(i + 1)} من ${ar(ROUND)}`}>
              {qs.map((_, k) => (
                <span key={k} className={k < i ? "is-done" : k === i ? "is-now" : ""} />
              ))}
            </div>
            <div className="g-side is-op">
              <small>{ghost ? `لاعب سابق من ${regionName(ghost.r)}` : "ضد الوقت"}</small>
              <strong className="tabular">{ghost ? num(ghostTotal) : "—"}</strong>
            </div>
          </div>
          <div className="g-timer" aria-hidden="true">
            <span ref={bar} />
          </div>
          <p className="g-cat">
            سؤال {ar(i + 1)} من {ar(ROUND)}، {q.cat}
          </p>
          <h2 key={q.id} className="g-q">
            {q.q}
          </h2>
          <QMedia q={q} revealed={done} />
          <Options q={q} ord={order(seed, q.id)} picked={picked} reveal={done} onPick={answer} />
          {done && (
            <div className="g-after" role="status">
              <p className="g-verdict">
                {picked === q.a ? `صح! +${ar(pts[i] ?? 0)}` : picked === -1 ? "خلص الوقت" : "مو هذي"}
              </p>
              <p className="g-note">{q.note}</p>
              <Source q={q} />
              <button className="btn btn-primary g-next" onClick={nextSolo} autoFocus>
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
    const gt = ghost ? sum(ghost.p) : 0;
    const verdict = !ghost
      ? null
      : total > gt
        ? `غلبت اللاعب من ${regionName(ghost.r)}، ${num(total)} مقابل ${num(gt)}.`
        : total < gt
          ? `غلبك اللاعب من ${regionName(ghost.r)}، ${num(gt)} مقابل ${num(total)}. ردها له.`
          : `تعادل مع ${regionName(ghost.r)}، ${num(total)} لكل واحد.`;
    const line2 = ghost
      ? total > gt
        ? `وغلبت لاعب من ${regionName(ghost.r)}`
        : total < gt
          ? `وغلبني لاعب من ${regionName(ghost.r)}`
          : `وتعادلت مع ${regionName(ghost.r)}`
      : "وش تعرف عن عمارة ديرتك؟";
    return (
      <main className="g-page">
        {header}
        <section className="g-result wrap">
          <p className="eyebrow">باسم {regionName(region!)}</p>
          <p className="g-score tabular">
            {num(total)}
            <small> من {ar(MAX_SCORE)}</small>
          </p>
          {verdict && <p className="g-verdict-big">{verdict}</p>}
          {rankLine(region)}
          <Wall points={pts} />
          <div className="actions g-actions">
            <button className="btn btn-primary" onClick={seek}>
              تحدَّ أحد مباشر
            </button>
            <button className="btn g-btn-line" onClick={shareChallenge}>
              تحدّ ربعك بنفس الأسئلة
            </button>
            <button className="btn g-btn-line" onClick={() => shareCard(total, line2, pts.map((v) => v ?? 0))}>
              انشر بطاقة نتيجتك
            </button>
            <button className="btn g-btn-line" onClick={() => startSolo()}>
              العب مرة ثانية
            </button>
          </div>
          <ReportBox qs={qs} />
          {cross}
        </section>
        {toastEl}
      </main>
    );
  }

  const inviteGhost = link?.kind === "ghost" ? link : null;
  const inviteRoom = link?.kind === "room" ? link : null;
  return (
    <main className="g-page">
      {header}
      <section className="g-home wrap">
        <div className="g-intro">
          <p className="eyebrow">تحدي الشباب بين مناطق المملكة الـ١٣</p>
          <h1 className="g-title">مين ولد بطنها؟</h1>
          <p className="g-hook">تعرف ديرتك من حويها لأبراجها؟ ماضيها وحاضرها؟ وريهم.</p>
          <p className="lead">
            {ar(ROUND)} أسئلة خفيفة، دقيقة وحدة: من العاصوف وشارع الأعشى، للحوي والدروازة، لين الماستر والبرقولة
            والأبراج. نقاطك تنكتب باسم ديرتك.
          </p>
          <ul className="g-easy">
            <li>بدون تسجيل</li>
            <li>محد يشوف غلطاتك</li>
            <li>دقيقة وتخلص</li>
          </ul>

          {inviteRoom && (
            <p className="g-invite">
              صاحبك فاتح لك غرفة تحدي برمز <strong className="tabular">{inviteRoom.code}</strong>. اختر ديرتك وادخل.
            </p>
          )}
          {inviteGhost && (
            <p className="g-invite">
              واحد من {regionName(inviteGhost.ghost.r)} تحداك بـ <strong>{num(sum(inviteGhost.ghost.p))}</strong> نقطة.
              نفس الأسئلة، وريه.
            </p>
          )}

          <fieldset className="g-regions">
            <legend>{region ? "تلعب باسم" : "وين ديرتك؟"}</legend>
            <div className="g-chips">
              {regions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="g-chip"
                  aria-pressed={region === r.id}
                  onClick={() => pickRegion(r.id)}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="g-online" aria-live="polite">
            <span className="g-dot" aria-hidden="true" />
            <span>{ar(presence.online)} أونلاين الحين</span>
            {presence.waiting && !inviteRoom && !inviteGhost && (
              <button className="g-waiting" onClick={() => go("seek")}>
                عجّل، خصم ينتظرك ←
              </button>
            )}
          </div>

          <div className="g-modes">
            {inviteRoom ? (
              <button className="g-mode is-main" onClick={() => go("join")}>
                <strong>ادخل غرفة صاحبك</strong>
                <span>المواجهة تبدأ أول ما تدخل</span>
              </button>
            ) : inviteGhost ? (
              <button className="g-mode is-main" onClick={() => go("ghost")}>
                <strong>اقبل التحدي</strong>
                <span>نفس الأسئلة اللي جاوبها</span>
              </button>
            ) : (
              <button className="g-mode is-main" onClick={() => go("solo")}>
                <strong>يلا نلعب</strong>
                <span>تبدأ على طول، ضد لاعب من منطقة ثانية</span>
              </button>
            )}
            <button className="g-mode" onClick={() => go("seek")}>
              <strong>راس براس أونلاين</strong>
              <span>نفس الأسئلة بنفس اللحظة، والأسرع يكسب</span>
            </button>
            <button className="g-mode" onClick={() => go("host")}>
              <strong>تحدّ ربعك</strong>
              <span>افتح غرفة وأرسل الرابط للقروب</span>
            </button>
          </div>
          <p className="muted g-small">
            {board?.on && board.live > 0
              ? `${ar(board.live)} لعبة آخر ١٠ دقايق. لا تخلي ديرتك ورى.`
              : "كل لعبة ترفع ديرتك في الترتيب. لا تخليها ورى."}
          </p>
        </div>

        <button
          className="g-sticky"
          onClick={() => go(inviteRoom ? "join" : inviteGhost ? "ghost" : "solo")}
        >
          {inviteRoom ? "ادخل غرفة صاحبك" : inviteGhost ? "اقبل التحدي" : "يلا نلعب"}
        </button>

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
                  const best = table[0].avg || 1;
                  return (
                    <li key={r.id} className={r.id === region ? "is-mine" : ""}>
                      <span className="g-rank tabular">{ar(k + 1)}</span>
                      <span className="g-name">
                        {meta.name}
                        <small>
                          طابع {meta.style}، {ar(r.n)} لعبة
                          {r.w + r.l > 0 && `، فازت ${ar(r.w)} وخسرت ${ar(r.l)}`}
                        </small>
                      </span>
                      <span className="g-avg tabular">{ar1(r.avg)}</span>
                      <span className="g-bar" style={{ transform: `scaleX(${r.avg / best})` }} aria-hidden="true" />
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
              الرقم معدل نقاط المنطقة من {ar(MAX_SCORE)}. المناطق اللي لعباتها قليلة نقرّب معدلها من معدل المملكة عشان
              العدل.
            </p>
          </div>
        </aside>
      </section>
      <StatsPanel stats={stats} />
      {toastEl}
    </main>
  );
}
