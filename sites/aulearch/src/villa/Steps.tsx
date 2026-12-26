"use client";
/* eslint-disable @next/next/no-img-element -- private pictures come from a signed-in route, not the optimizer */

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { percent, STEPS, track } from "./journey-copy";
import { shareCard } from "./share";
import Sketch, { partState, type PartState } from "./Sketch";
import { Zoom, type Pic } from "./Viewer";

export type StepView = {
  name: string;
  what: string;
  checks: [string, string, string] | null;
  shoot: string[];
  since: string | null;
  /** Written for this owner's own plans. */
  own: [string, string][] | null;
  tips: [string, string][] | null;
  extra: [string, string] | null;
  photos: { id: string; day: string }[];
};

const MAX_SIDE = 1800;

/** Shrinks a phone photo to a JPEG of a few hundred KB. */
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/jpeg", 0.82));
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Photos({ n, step, canUpload }: { n: number; step: StepView; canUpload: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [sure, setSure] = useState("");
  const [pic, setPic] = useState<Pic | null>(null);

  async function add(ev: ChangeEvent<HTMLInputElement>) {
    const input = ev.currentTarget;
    const files = [...(input.files ?? [])];
    setError("");
    let problem = "";
    for (const [i, f] of files.entries()) {
      setBusy(track.adding(i + 1, files.length));
      const body = await shrink(f).catch(() => null);
      if (!body) {
        problem = "type";
        continue;
      }
      const res = await fetch(`/api/villa/photos?step=${n}`, { method: "POST", headers: { "content-type": "image/jpeg" }, body }).catch(() => null);
      if (!res?.ok) {
        const e = ((await res?.json().catch(() => null)) as { error?: string } | null)?.error ?? "net";
        problem = track.errors[e] ? e : "net";
        if (problem !== "type") break;
      }
    }
    input.value = "";
    setBusy("");
    setError(problem ? track.errors[problem] : "");
    router.refresh();
  }

  async function remove(id: string) {
    if (sure !== id) return setSure(id);
    setSure("");
    const res = await fetch(`/api/villa/photos/${id}`, { method: "DELETE" }).catch(() => null);
    setError(res?.ok ? "" : track.errors.net);
    router.refresh();
  }

  return (
    <div className="vl-photos">
      <h3>{track.photos}</h3>
      <p>{track.shoot} {step.shoot.join("، ")}.</p>
      {step.photos.length ? (
        <ul>
          {step.photos.map((p) => (
            <li key={p.id}>
              <button type="button" className="vl-photo" onClick={() => setPic({ src: `/api/villa/photos/${p.id}`, title: `${step.name}، ${p.day}`, zoom: 1 })}>
                <img src={`/api/villa/photos/${p.id}`} alt={`${step.name}، ${p.day}`} loading="lazy" />
              </button>
              <span>{p.day}</span>
              <button type="button" className="vl-text-btn" onClick={() => remove(p.id)}>{sure === p.id ? track.sure : track.remove}</button>
            </li>
          ))}
        </ul>
      ) : null}
      {canUpload ? (
        <label className="btn btn-primary vl-add" aria-disabled={Boolean(busy)}>
          <input type="file" accept="image/*" multiple disabled={Boolean(busy)} onChange={add} />
          {busy || track.add}
        </label>
      ) : (
        <p>{track.soon}</p>
      )}
      <p role="alert" className="vl-warn">{error}</p>
      <p className="vl-note">{track.who}</p>
      {pic ? <Zoom pic={pic} onClose={() => setPic(null)} /> : null}
    </div>
  );
}

const Tips = ({ list }: { list: [string, string][] }) => (
  <dl>
    {list.map(([t, d]) => (
      <div key={t}>
        <dt>{t}</dt>
        <dd>{d}</dd>
      </div>
    ))}
  </dl>
);

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Follows a number with a short ease, so the percentage rolls instead of jumping. */
function useRolling(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    const t0 = performance.now();
    const time = still() ? 1 : 500;
    let raf = requestAnimationFrame(function tick(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / time));
      from.current = start + (target - start) * (1 - (1 - p) ** 3);
      setShown(from.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return Math.round(shown);
}

export default function Steps({ at, ticked, steps, canUpload, personal }: { at: number; ticked: number[]; steps: StepView[]; canUpload: boolean; personal: boolean }) {
  const router = useRouter();
  const [ticks, setTicks] = useState(ticked);
  const [sel, setSel] = useState(at || 1);
  const [replay, setReplay] = useState<number | null>(null); // parts drawn so far while the house builds itself
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  // Moving to another stage brings that stage's own ticks from the server.
  const [seen, setSeen] = useState(at);
  if (seen !== at) {
    setSeen(at);
    setTicks(ticked);
    setSel(at);
    setBusy(false);
  }
  const board = useRef<HTMLDivElement>(null);

  const total = at ? (at - 1) * 3 + ticks.length : 0;
  useEffect(() => {
    if (replay === null) return;
    const t = setTimeout(() => setReplay(replay < total ? replay + 1 : null), replay < total ? 130 : 500);
    return () => clearTimeout(t);
  }, [replay, total]);

  const send = async (body: object) => {
    const res = await fetch("/api/villa/step", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    setMessage(res?.ok ? "" : track.errors.net);
    return Boolean(res?.ok);
  };

  const reach = async (n: number) => {
    setBusy(true);
    if (await send({ step: n })) router.refresh();
    else setBusy(false);
  };
  const tick = async (i: number) => {
    const on = !ticks.includes(i);
    const flip = (yes: boolean) => setTicks((was) => (yes ? [...was.filter((x) => x !== i), i] : was.filter((x) => x !== i)));
    flip(on);
    if (!(await send({ step: at, check: i, on }))) flip(!on);
  };
  const pick = (n: number) => {
    setReplay(null);
    setSel(n);
  };

  const all = ticks.length === 3;
  const built = percent(at, ticks.length);
  const replayStage = replay === null ? 0 : Math.min(STEPS, Math.floor(replay / 3) + 1);
  const shown = useRolling(replay === null ? built : replay < total ? percent(replayStage, replay % 3) : built);

  const state = (n: number, i: number): PartState => {
    if (replay === null) return partState(n, i, at, ticks, sel);
    const order = (n - 1) * 3 + i;
    if (order < replay) return partState(n, i, replayStage, [0, 1, 2], 0);
    return order === replay && order < total ? "now" : "next";
  };

  const share = async () => {
    const svg = board.current?.querySelector("svg");
    if (!svg) return;
    const kept = await shareCard(svg, built, steps[at - 1].name).catch(() => null);
    setMessage(kept === null ? track.errors.net : kept ? track.saved : "");
  };

  const s = steps[sel - 1];
  const where = sel < at ? "done" : sel === at ? "now" : "next";
  const covered = steps.filter((x) => x.photos.length).length;

  return (
    <>
      <div className="vl-board">
        <div className="vl-draw" ref={board}>
          {at ? (
            <div className="vl-built">
              <p>
                <strong className="vl-pct">{shown}%</strong> <span>{track.built}</span>
              </p>
              <p>{track.ahead(at, all)}</p>
            </div>
          ) : null}
          <Sketch state={state} label={track.drawing(built)} onPick={pick} />
          <ol className="vl-rail" aria-label={track.stages}>
            {steps.map((x, i) => (
              <li key={x.name} data-state={i + 1 < at ? "done" : i + 1 === at ? "now" : "next"}>
                <button type="button" aria-pressed={sel === i + 1} aria-label={`${i + 1}. ${x.name}`} onClick={() => pick(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          {at ? (
            <div className="vl-acts">
              <button type="button" className="vl-line-btn" onClick={() => setReplay(still() ? null : 0)}>{track.play}</button>
              <button type="button" className="vl-line-btn" onClick={share}>{track.share}</button>
            </div>
          ) : null}
        </div>

        <section className="vl-step" aria-live="polite">
          <p className="vl-step-state">
            {track.at(sel)}
            {where === "done" ? `، ${track.done}` : ""}
            {where === "now" ? `، ${track.now}${s.since ? ` ${track.since} ${s.since}` : ""}` : ""}
          </p>
          <h2>{s.name}</h2>
          <p>{s.what}</p>
          {where === "now" && s.checks ? (
            <div className="vl-checks">
              <h3>{track.checks}</h3>
              {s.checks.map((c, i) => (
                <label key={c}>
                  <input type="checkbox" checked={ticks.includes(i)} onChange={() => tick(i)} />
                  <i aria-hidden="true" />
                  {c}
                </label>
              ))}
              {all ? (
                <div className="vl-next">
                  <p>{at < STEPS ? track.stageDone : track.ahead(at, true)}</p>
                  {at < STEPS ? (
                    <button type="button" className="btn btn-primary" disabled={busy} onClick={() => reach(at + 1)}>{track.next(steps[at].name)}</button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
          {where === "next" ? (
            <div className="vl-next">
              <p>{personal ? track.lockedOwn : track.locked}</p>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => reach(sel)}>{track.reach}</button>
            </div>
          ) : null}
          <p role="status" className="vl-warn">{message}</p>
          {s.tips ? (
            <>
              {s.own ? (
                <div className="vl-own">
                  <h3>{track.own}</h3>
                  <Tips list={s.own} />
                </div>
              ) : null}
              <h3>{s.own ? track.tipsToo : track.tips}</h3>
              <Tips list={s.extra ? [...s.tips, s.extra] : s.tips} />
              {s.extra || !canUpload ? null : <p className="vl-extra">{track.extraLocked}</p>}
              <Photos key={sel} n={sel} step={s} canUpload={canUpload} />
            </>
          ) : null}
          {where === "done" ? (
            <button type="button" className="vl-text-btn" disabled={busy} onClick={() => reach(sel)}>{track.back}</button>
          ) : null}
        </section>
      </div>

      {at ? (
        <section className="vl-album">
          <h2>{track.album}</h2>
          <p>{track.albumLead(covered)}</p>
          <ol>
            {steps.map((x, i) => (
              <li key={x.name}>
                <button
                  type="button"
                  onClick={() => {
                    pick(i + 1);
                    board.current?.scrollIntoView({ behavior: still() ? "auto" : "smooth" });
                  }}
                >
                  {x.photos[0] ? (
                    <img src={`/api/villa/photos/${x.photos[0].id}`} alt="" loading="lazy" />
                  ) : (
                    <span className="vl-frame">{track.albumEmpty}</span>
                  )}
                  <span>{i + 1}. {x.name}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  );
}
