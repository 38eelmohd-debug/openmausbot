"use client";

import { useEffect, useRef } from "react";
import { brand, hero } from "@/content";
import { drive, easeOutCubic, lerp, range, smoothstep } from "@/lib/scroll";

// 0.00–0.20  the intro headline lifts away from the paper
// 0.04–0.56  the courtyard opening widens until the villa fills the screen
// 0.46–0.70  the second headline and actions resolve over the render
// 0.00–0.08  the scroll hint fades
const BEATS = {
  intro: [0, 0.2],
  open: [0.04, 0.56],
  resolve: [0.46, 0.7],
  hint: [0, 0.08],
} as const;

function aperture(w: number, vh: number) {
  return w < 768
    ? { top: vh * 0.46, bottom: vh * 0.06, side: w * 0.07 }
    : { top: vh * 0.44, bottom: vh * 0.07, side: w * 0.3 };
}

export default function HeroStage() {
  const stage = useRef<HTMLElement>(null);
  const shot = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const resolve = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const readout = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!stage.current) return;
    return drive(stage.current, (p, _rect, vh) => {
      const w = window.innerWidth;
      const start = aperture(w, vh);
      const open = smoothstep(range(p, ...BEATS.open));
      const k = 1 - open;
      const radius = lerp(14, 0, open);
      shot.current!.style.clipPath = `inset(${start.top * k}px ${start.side * k}px ${start.bottom * k}px ${start.side * k}px round ${radius}px)`;
      img.current!.style.transform = `scale(${lerp(1.32, 1, open)})`;

      const out = easeOutCubic(range(p, ...BEATS.intro));
      intro.current!.style.opacity = String(1 - out);
      intro.current!.style.transform = `translate3d(0, ${-out * 8}vh, 0)`;
      word.current!.style.opacity = String(lerp(1, 0, range(p, 0.02, 0.3)));
      word.current!.style.transform = `translate3d(0, ${-out * 4}vh, 0) scale(${lerp(1, 1.08, open)})`;

      const r = easeOutCubic(range(p, ...BEATS.resolve));
      resolve.current!.style.opacity = String(r);
      resolve.current!.style.transform = `translate3d(0, ${(1 - r) * 5}vh, 0)`;
      resolve.current!.style.filter = r < 0.99 ? `blur(${(1 - r) * 8}px)` : "";
      resolve.current!.toggleAttribute("inert", r < 0.5);
      scrim.current!.style.opacity = String(lerp(0, 1, range(p, 0.36, 0.66)));
      hint.current!.style.opacity = String(1 - range(p, ...BEATS.hint));
      readout.current!.textContent = `${Math.round(lerp(40, 100, open))}%`;
    });
  }, []);

  return (
    <section
      ref={stage}
      id="top"
      className="hero-stage"
      aria-label={hero.title}
    >
      <div className="stage-pin">
        <div ref={word} className="hero-word" aria-hidden="true" dir="ltr">
          {brand.nameLatin.toLowerCase()}
        </div>

        <div ref={intro} className="hero-intro wrap">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="hero-title">{hero.title}</h1>
        </div>

        <div ref={shot} className="hero-shot">
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet="/projects/hero-800.webp"
            />
            <img
              ref={img}
              src="/projects/hero-1600.webp"
              alt="تصور ثلاثي الأبعاد لفيلا الظِّل في الدمام بواجهة ترافرتين وشاشة مثقّبة وجلسة خارجية"
              width={1600}
              height={1600}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div ref={scrim} className="hero-scrim" aria-hidden="true" />
          <span className="hero-caption">{hero.caption}</span>
        </div>

        <div ref={resolve} className="hero-resolve wrap">
          <h2 className="hero-resolve-title">
            {hero.resolveLead}{" "}
            <em className="serif-word">{hero.resolveWord}</em>
          </h2>
          <p className="hero-sub">{hero.sub}</p>
          <div className="actions">
            <a
              className="btn btn-primary"
              href={brand.calendly}
              target="_blank"
              rel="noopener"
            >
              {hero.primary}
            </a>
            <a className="btn btn-ghost-light" href="#work">
              {hero.secondary}
            </a>
          </div>
        </div>

        <div className="hero-hud" aria-hidden="true">
          <span dir="ltr">{hero.coords}</span>
          <span>
            الفناء{" "}
            <span ref={readout} className="tabular" dir="ltr">
              40%
            </span>
          </span>
        </div>
        <p ref={hint} className="hero-hint" aria-hidden="true">
          {hero.scrollHint}
        </p>
      </div>
    </section>
  );
}
