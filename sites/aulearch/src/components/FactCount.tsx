"use client";

import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";

// A story fact like "+5" or "200". The server renders the final number, so
// visitors without JS (and crawlers) see it as written. Once the page
// hydrates it drops to 0 while the row is still hidden by its reveal, then
// rolls up to the number the first time the row scrolls into view.
// Under prefers-reduced-motion it just stays on the final number.
export default function FactCount({
  value,
  delay = 0,
}: {
  value: string;
  delay?: number;
}) {
  const m = value.match(/^(\D*)(\d+)(\D*)$/);
  const prefix = m?.[1] ?? "";
  const target = m ? Number(m[2]) : 0;
  const suffix = m?.[3] ?? "";

  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(target);

  useEffect(() => {
    const el = ref.current;
    if (!el || !m) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    let t: number | undefined;
    // Drop to 0 on the next frame, while the row is still hidden by its reveal.
    const raf = window.requestAnimationFrame(() => setN(0));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => setN(target), 250 + delay);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.cancelAnimationFrame(raf);
      if (t) window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, delay]);

  if (!m) return <span>{value}</span>;

  return (
    <span ref={ref}>
      <NumberFlow
        value={n}
        prefix={prefix || undefined}
        suffix={suffix || undefined}
        locales="en-US"
        format={{ maximumFractionDigits: 0, useGrouping: false }}
        respectMotionPreference
        spinTiming={{ duration: 1400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}
      />
    </span>
  );
}
