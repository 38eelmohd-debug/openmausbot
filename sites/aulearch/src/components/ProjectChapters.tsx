"use client";

import { useEffect, useRef, useState } from "react";
import { projects, work, type Project } from "@/content";
import LikeButton from "./LikeButton";
import { drive, easeOutCubic, lerp, range, smoothstep } from "@/lib/scroll";

const pad = (n: number) => String(n).padStart(2, "0");
const frameCount = (n: number) => (n === 2 ? "صورتين" : n <= 10 ? `${n} صور` : `${n} صورة`);

// Scroll budget for one chapter, in viewport heights beyond the pinned screen:
// the opening, then one wipe per extra frame, then a short hold on the last one.
const OPEN = 0.45;
const STEP = 0.5;
const WIPE = 0.4;
const HOLD = 0.15;
const extra = (n: number) => OPEN + (n - 1) * STEP + HOLD;

/**
 * One project as a pinned chapter. Scrolling opens its first render from an inset
 * card to full bleed (the same "courtyard opens" idea as the hero), then each next
 * render rises from below over the last one. All motion runs along the scroll's own
 * axis, so nothing slides sideways while the visitor scrolls down. Everything is
 * written straight to the elements from the shared rAF loop; React only hears
 * about the active frame index.
 */
function Chapter({ project, index, total }: { project: Project; index: number; total: number }) {
  const stage = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const n = project.frames.length;
  const e = extra(n);

  useEffect(() => {
    const section = stage.current;
    const box = media.current;
    if (!section || !box) return;
    const figs = [...box.querySelectorAll<HTMLElement>(".ch-frame")];
    const imgs = figs.map((f) => f.querySelector("img")!);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = -1;

    return drive(section, (p) => {
      const mobile = window.innerWidth < 768;
      const open = reduced ? 1 : easeOutCubic(range(p, 0, OPEN / e));
      // First frame: an inset card that opens to the full stage.
      const iy = lerp(mobile ? 7 : 13, 0, open);
      const ix = lerp(mobile ? 6 : 10, 0, open);
      const rad = lerp(14, 0, open);
      figs[0].style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${rad}px)`;

      let shown = 0;
      for (let k = 0; k < n; k++) {
        const start = k === 0 ? 0 : (OPEN + (k - 1) * STEP) / e;
        const t = k === 0 ? 1 : smoothstep(range(p, start, start + WIPE / e));
        if (k > 0) figs[k].style.clipPath = `inset(${(1 - t) * 100}% 0 0 0)`;
        if (t > 0.5) shown = k;
        if (reduced) continue;
        // The incoming render rises with its reveal; the outgoing one drifts up behind it.
        const next = k + 1 < n ? smoothstep(range(p, (OPEN + k * STEP) / e, (OPEN + k * STEP + WIPE) / e)) : 0;
        const settle = k === 0 ? open : t;
        const scale = lerp(1.22, 1.04, settle) - 0.04 * range(p, start, 1);
        imgs[k].style.transform = `translate3d(0, ${(1 - t) * 14 - next * 8}%, 0) scale(${scale})`;
      }

      if (card.current) {
        const c = reduced ? 1 : range(open, 0.55, 1);
        card.current.style.opacity = String(c);
        card.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
        card.current.style.transform = `translate3d(0, ${(1 - c) * 24}px, 0)`;
      }
      bar.current!.style.transform = `scaleX(${p})`;
      if (shown !== current) {
        current = shown;
        setActive(shown);
      }
    });
  }, [e, n]);

  const id = `p-${project.code.toLowerCase()}`;
  return (
    <article
      ref={stage}
      id={id}
      className="chapter"
      style={{ "--h": `${Math.round(100 + e * 100)}svh` } as React.CSSProperties}
      aria-labelledby={`${id}-t`}
    >
      <div className="chapter-pin">
        <div ref={media} className="ch-media">
          {project.frames.map((frame) => (
            <figure
              key={frame.src}
              className="ch-frame"
              style={{ "--focus": frame.focus ?? "50% 50%" } as React.CSSProperties}
            >
              <img
                src={`${frame.src}-1600.webp`}
                srcSet={`${frame.src}-800.webp 800w, ${frame.src}-1600.webp ${frame.w}w`}
                sizes="100vw"
                alt={frame.alt}
                width={frame.w}
                height={frame.h}
                loading="lazy"
                decoding="async"
              />
              <span className="tag">{work.tag}</span>
            </figure>
          ))}
        </div>
        <div ref={card} className="ch-card">
          <p className="ch-num" aria-hidden="true">
            <span className="tabular" dir="ltr">
              {pad(index + 1)}
            </span>
            <span className="ch-of" dir="ltr">
              / {pad(total)}
            </span>
          </p>
          <h3 id={`${id}-t`} className="ch-title">
            {project.title}
          </h3>
          <p className="ch-meta">
            {project.place} · {project.style}
          </p>
          <p className="ch-desc">{project.desc}</p>
          <LikeButton code={project.code} title={project.title} />
          <p className="ch-count" aria-hidden="true">
            <span className="tabular" dir="ltr">
              {pad(active + 1)} / {pad(n)}
            </span>
            <span className="bar">
              <span ref={bar} />
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}

export default function ProjectChapters() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="wrap work-intro">
        <div data-reveal>
          <p className="eyebrow">{work.eyebrow}</p>
          <h2 id="work-title" className="section-title">
            {work.title}
          </h2>
          <p className="lead">{work.lead}</p>
          <p className="work-note">{work.note}</p>
        </div>
        <nav aria-label={work.indexLabel}>
          <ol className="work-index">
            {projects.map((p, i) => (
              <li key={p.code} data-reveal style={{ "--i": i } as React.CSSProperties}>
                <a href={`#p-${p.code.toLowerCase()}`}>
                  <span className="wi-num tabular" dir="ltr">
                    {pad(i + 1)}
                  </span>
                  <span className="wi-title">{p.title}</span>
                  <span className="wi-place">{p.place}</span>
                  <span className="wi-count">
                    {frameCount(p.frames.length)}
                  </span>
                  <span className="wi-thumb" aria-hidden="true">
                    <img src={`${p.frames[0].src}-800.webp`} alt="" loading="lazy" decoding="async" />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      {projects.map((p, i) => (
        <Chapter key={p.code} project={p} index={i} total={projects.length} />
      ))}
    </section>
  );
}
