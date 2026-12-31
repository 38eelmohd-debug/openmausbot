"use client";

import { useEffect, useRef } from "react";
import { onFrame, range } from "@/lib/scroll";

// A fact like "+8" or "200" whose number follows the scroll: 0 as its row
// comes up from the bottom of the screen, the full value by the time it
// reaches the middle, and back down again when the visitor scrolls up.
// The server renders the final number, so visitors without JS and crawlers
// see it as written; under prefers-reduced-motion it stays on that number.
export default function FactCount({ value }: { value: string }) {
  const m = value.match(/^(\D*)(\d+)(\D*)$/);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !m) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, prefix, digits, suffix] = m;
    const target = Number(digits);
    let shown = -1;
    return onFrame(() => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the number's top is at the bottom edge, 1 at 55% of the screen.
      const p = range(vh - rect.top, 0, vh * 0.45);
      const n = Math.round(target * p);
      if (n === shown) return;
      shown = n;
      el.textContent = `${prefix}${n}${suffix}`;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span
      ref={ref}
      className="fact-count"
      // Reserve the final width so the row never shifts while digits grow.
      style={{ minWidth: `${value.length}ch` }}
    >
      {value}
    </span>
  );
}
