"use client";

import { useEffect, useRef } from "react";

// Sized by measurement, not vw: Cormorant's advance widths make vw guesses overflow or fall short.
export default function FitWordmark({ text }: { text: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    const parent = node?.parentElement;
    if (!node || !parent) return;
    const PROBE = 100;
    const fit = () => {
      node.style.fontSize = `${PROBE}px`;
      const cs = getComputedStyle(parent);
      const available =
        parent.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight);
      if (node.offsetWidth > 0)
        node.style.fontSize = `${(PROBE * available) / node.offsetWidth}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={el} className="wordmark" dir="ltr" aria-hidden="true">
      {text}
    </span>
  );
}
