"use client";
/* eslint-disable @next/next/no-img-element -- private pictures come from a signed-in route, not the optimizer */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { copy } from "./copy";
import type { Floor } from "./vault";

const src = (file: string) => `/api/villa/img/${file}`;
export type Pic = { src: string; title: string; zoom: number };

export function Zoom({ pic, onClose }: { pic: Pic; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const z = useRef(pic.zoom);

  // Zoom 1 fits the screen; bigger scrolls, keeping the middle in place.
  const fit = () => {
    const s = stage.current;
    const i = img.current;
    if (!s || !i?.naturalWidth) return;
    const cx = (s.scrollLeft + s.clientWidth / 2) / s.scrollWidth;
    const cy = (s.scrollTop + s.clientHeight / 2) / s.scrollHeight;
    const k = Math.min(s.clientWidth / i.naturalWidth, s.clientHeight / i.naturalHeight);
    i.style.width = `${i.naturalWidth * k * z.current}px`;
    s.scrollLeft = cx * s.scrollWidth - s.clientWidth / 2;
    s.scrollTop = cy * s.scrollHeight - s.clientHeight / 2;
  };
  const step = (by: number) => {
    z.current = Math.min(6, Math.max(1, z.current * by));
    fit();
  };

  useEffect(() => {
    box.current?.showModal();
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <dialog ref={box} className="vl-zoom" aria-label={pic.title} onClose={onClose}>
      <div className="vl-zoom-bar">
        <strong>{pic.title}</strong>
        <button type="button" aria-label={copy.zoomOut} onClick={() => step(1 / 1.5)}>−</button>
        <button type="button" aria-label={copy.zoomIn} onClick={() => step(1.5)}>+</button>
        <button type="button" onClick={() => box.current?.close()}>{copy.close}</button>
      </div>
      <div ref={stage} className="vl-stage" dir="ltr">
        <img ref={img} src={pic.src} alt={pic.title} onLoad={fit} draggable={false} />
      </div>
    </dialog>
  );
}

/** With `page`, each floor has its own page and the tabs are links to them. */
export function Plans({ floors, size, page }: { floors: Floor[]; size: [number, number]; page?: number }) {
  const [picked, setAt] = useState(0);
  const at = page ?? picked;
  const [room, setRoom] = useState(0);
  const [pic, setPic] = useState<Pic | null>(null);
  const floor = floors[at];
  const [name, m2, dims] = floor.rooms[room];
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <>
      <div className="vl-tabs">
        {floors.map((f, i) => page !== undefined ? (
          <Link key={f.img} href={`/villa/plan/${i + 1}`} aria-current={i === at ? "page" : undefined}>{f.name}</Link>
        ) : (
          <button key={f.img} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setRoom(0); }}>
            {f.name}
          </button>
        ))}
      </div>
      <div className="vl-map">
        <p className="vl-info" aria-live="polite">
          <strong>{name}</strong>
          <span>{copy.about} {m2} م²</span>
          {dims ? <span><bdi dir="ltr">{dims}</bdi> م</span> : null}
        </p>
        <div className="vl-plan-col">
          <div className="vl-plan" dir="ltr" onContextMenu={(e) => e.preventDefault()}>
            <img src={src(floor.img)} alt={floor.name} draggable={false} />
            {floor.rooms.flatMap((r, i) =>
              r[3].map((b, j) => (
                <button
                  key={`${at}-${i}-${j}`}
                  type="button"
                  aria-label={r[0]}
                  aria-pressed={i === room}
                  onClick={() => setRoom(i)}
                  style={{
                    left: pct(b[0], size[0]),
                    top: pct(b[1], size[1]),
                    width: pct(b[2] - b[0], size[0]),
                    height: pct(b[3] - b[1], size[1]),
                  }}
                />
              )),
            )}
          </div>
          <button
            type="button"
            className="vl-line-btn"
            onClick={() => setPic({ src: src(floor.img), title: floor.name, zoom: window.innerWidth < 800 ? 2 : 1 })}
          >
            {copy.enlarge}
          </button>
        </div>
        <ul className="vl-rooms">
          {floor.rooms.map((r, i) => (
            <li key={`${at}-${r[0]}`}>
              <button type="button" aria-pressed={i === room} onClick={() => setRoom(i)}>
                <span>{r[0]}</span>
                <span>{r[1]} م²</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {pic ? <Zoom pic={pic} onClose={() => setPic(null)} /> : null}
    </>
  );
}

export function Shots({ shots, ratio }: { shots: [string, string][]; ratio?: string }) {
  const [pic, setPic] = useState<Pic | null>(null);
  return (
    <>
      <div className="vl-shots-grid" onContextMenu={(e) => e.preventDefault()}>
        {shots.map(([file, title]) => (
          <button key={file} type="button" aria-label={`${copy.zoomIn}: ${title}`} onClick={() => setPic({ src: src(file), title, zoom: 1 })}>
            <img src={src(file)} alt={title} loading="lazy" draggable={false} style={{ aspectRatio: ratio ?? "16/9" }} />
          </button>
        ))}
      </div>
      {pic ? <Zoom pic={pic} onClose={() => setPic(null)} /> : null}
    </>
  );
}
