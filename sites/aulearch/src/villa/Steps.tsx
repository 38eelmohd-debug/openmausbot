"use client";
/* eslint-disable @next/next/no-img-element -- private pictures come from a signed-in route, not the optimizer */

import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";
import { track } from "./journey-copy";
import { Zoom, type Pic } from "./Viewer";

export type StepView = {
  name: string;
  what: string;
  shoot: string[];
  since: string | null;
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

export default function Steps({ at, steps, canUpload }: { at: number; steps: StepView[]; canUpload: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(at);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const reach = (step: number) =>
    start(async () => {
      const res = await fetch("/api/villa/step", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ step }),
      }).catch(() => null);
      setError(res?.ok ? "" : track.errors.net);
      if (res?.ok) router.refresh();
    });

  return (
    <>
      <p role="alert" className="vl-warn">{error}</p>
      <ol className="vl-steps">
        {steps.map((s, i) => {
          const n = i + 1;
          const state = n < at ? "done" : n === at ? "now" : "next";
          const shown = open === n && s.tips;
          return (
            <li key={s.name} data-state={state}>
              <div className="vl-step-head">
                <span className="vl-step-n" aria-hidden="true">{n}</span>
                <div>
                  <h2>
                    {s.tips ? (
                      <button type="button" aria-expanded={Boolean(shown)} onClick={() => setOpen(shown ? 0 : n)}>{s.name}</button>
                    ) : (
                      s.name
                    )}
                  </h2>
                  <p>{s.what}</p>
                  <p className="vl-step-state">
                    {state === "now" ? track.now : state === "done" ? track.done : track.locked}
                    {s.since && state === "now" ? `، ${track.since} ${s.since}` : ""}
                  </p>
                </div>
                {state === "now" ? null : (
                  <button type="button" className={state === "done" ? "vl-text-btn" : "vl-line-btn"} disabled={pending} onClick={() => reach(n)}>
                    {state === "done" ? track.back : track.reach}
                  </button>
                )}
              </div>
              {shown && s.tips ? (
                <div className="vl-step-body">
                  <div>
                    <h3>{track.tips}</h3>
                    <dl>
                      {(s.extra ? [...s.tips, s.extra] : s.tips).map(([t, d]) => (
                        <div key={t}>
                          <dt>{t}</dt>
                          <dd>{d}</dd>
                        </div>
                      ))}
                    </dl>
                    {s.extra || !canUpload ? null : <p className="vl-extra">{track.extraLocked}</p>}
                  </div>
                  <Photos n={n} step={s} canUpload={canUpload} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </>
  );
}
