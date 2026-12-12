"use client";

import { useEffect, useRef, useState } from "react";
import { projects, work } from "@/content";
import { clamp, drive, range } from "@/lib/scroll";

const frames = projects.flatMap((project) =>
  project.frames.map((frame) => ({ ...frame, project })),
);
const pad = (n: number) => String(n).padStart(2, "0");
// The reel runs right to left: the focus line sits left of centre, mirroring an LTR reel.
const FOCUS = 0.4;

export default function WorkReel() {
  const stage = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = stage.current;
    const list = track.current;
    if (!section || !list) return;
    const cards = [...list.querySelectorAll<HTMLElement>(".reel-card")];
    const imgs = cards.map((c) => c.querySelector("img")!);
    let shift = 0;
    let current = -1;
    return drive(section, (p) => {
      const vw = window.innerWidth;
      const k = range(p, 0.05, 0.95);
      const baseLeft = list.getBoundingClientRect().left - shift;
      const travel = Math.max(0, vw * 0.05 - baseLeft);
      shift = k * travel;
      list.style.transform = `translate3d(${shift}px, 0, 0)`;

      const rects = cards.map((c) => c.getBoundingClientRect());
      let nearest = 0;
      let best = Infinity;
      rects.forEach((r, i) => {
        const off = (r.left + r.width / 2 - vw * FOCUS) / vw;
        const a = clamp(Math.abs(off) * 1.5);
        cards[i].style.opacity = String(1 - a * 0.5);
        cards[i].style.transform = `scale(${1 - a * 0.06})`;
        imgs[i].style.transform =
          `translate3d(${off * -50}px, 0, 0) scale(1.12)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      bar.current!.style.transform = `scaleX(${k})`;
      if (nearest !== current) {
        current = nearest;
        setActive(nearest);
      }
    });
  }, []);

  const now = frames[active];
  return (
    <section
      ref={stage}
      id="work"
      className="reel-stage"
      style={{ height: `calc(100svh + ${frames.length * 52}svh)` }}
      aria-labelledby="work-title"
    >
      <div className="stage-pin reel">
        <div className="reel-intro">
          <p className="eyebrow">{work.eyebrow}</p>
          <h2 id="work-title" className="section-title">
            {work.title}
          </h2>
          <div className="reel-now" aria-live="polite">
            <span className="reel-code" dir="ltr">
              {now.project.code}
            </span>
            <strong>{now.project.title}</strong>
            <span className="muted">{now.project.style}</span>
            <p className="reel-desc">{now.project.desc}</p>
          </div>
          <p className="reel-count" aria-hidden="true">
            <span className="tabular" dir="ltr">
              {pad(active + 1)} / {pad(frames.length)}
            </span>
            <span className="bar">
              <span ref={bar} />
            </span>
          </p>
          <p className="reel-note">{work.note}</p>
        </div>
        <ol ref={track} className="reel-track">
          {frames.map((frame, i) => (
            <li
              key={frame.src}
              className="reel-card"
              style={
                { "--ar": `${frame.w} / ${frame.h}` } as React.CSSProperties
              }
            >
              <figure>
                <div className="reel-frame">
                  <picture>
                    <source
                      media="(max-width: 767px)"
                      srcSet={`${frame.src}-800.webp`}
                    />
                    <img
                      src={`${frame.src}-1600.webp`}
                      alt={frame.alt}
                      width={frame.w}
                      height={frame.h}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  </picture>
                  <span className="tag">{work.tag}</span>
                </div>
                <figcaption>
                  <span dir="ltr">{frame.project.code}</span> ·{" "}
                  {frame.project.place}
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
