"use client";
/* eslint-disable @next/next/no-img-element -- private pictures come from a signed-in route, not the optimizer */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { copy } from "./copy";
import type { Floor, Villa } from "./vault";

// All in % of the picture's width: the usual room between two floors, the empty strip above the top
// floor's picture that is cut off, and where the ground floor ends inside its picture.
const GAP = 50;
const HEAD = 10;
const END = 80;

type Props = { floors: Floor[]; posts: NonNullable<Villa["posts"]>; gap?: number; note?: string };

export default function Stack({ floors, posts, gap = GAP, note = copy.displayNote }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const last = floors.length - 1;
  const top = (i: number) => (last - i) * gap - HEAD;
  const tall = top(0) + END;

  // The house opens once, when a good part of it is on screen.
  useEffect(() => {
    const see = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setOpen(true);
        see.disconnect();
      },
      { rootMargin: "0px 0px -45% 0px" },
    );
    see.observe(box.current!);
    return () => see.disconnect();
  }, []);

  return (
    <section className="vl-iso-sec">
      <div className="wrap vl-sec">
        <div className="vl-iso-head">
          <h2>{copy.stackTitle}</h2>
          <p>{copy.stackLead}</p>
        </div>
        <div className="vl-iso-side">
          <ul className="vl-iso-list">
            {floors.map((f, i) => (
              <li key={f.img}>
                <Link href={`/villa/plan/${i + 1}`}>
                  <span>{f.name}</span>
                  <span>{copy.openFloor}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="vl-note"><span className="vl-label">{copy.display}</span></p>
          <p className="vl-note">{note}</p>
        </div>
        <div
          ref={box}
          className="vl-iso"
          data-open={open || undefined}
          data-deep={gap > GAP || undefined}
          style={{ aspectRatio: `100 / ${tall}` }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {floors.flatMap((f, i) => [
            <div key={f.img} className="vl-iso-floor" style={{ top: `${(top(i) / tall) * 100}%`, ["--i" as string]: i }}>
              <div>
                <img src={`/api/villa/img/${f.iso}`} alt="" draggable={false} />
                <Link
                  href={`/villa/plan/${i + 1}`}
                  aria-label={`${copy.openFloor}: ${f.name}`}
                  tabIndex={-1}
                  style={{ clipPath: `polygon(${f.shape?.map(([x, y]) => `${x}% ${y}%`).join(",")})` }}
                />
                <span className="vl-iso-name" aria-hidden>{f.name}</span>
              </div>
            </div>,
            i < last ? (
              <svg key={`${f.img}-posts`} className="vl-iso-lines" viewBox={`0 0 100 ${tall}`} aria-hidden>
                {posts[i].map(([x, below, above]) => (
                  <line key={`${x}`} x1={x} x2={x} y1={below + top(i)} y2={above + top(i + 1)} />
                ))}
              </svg>
            ) : null,
          ])}
        </div>
      </div>
    </section>
  );
}
