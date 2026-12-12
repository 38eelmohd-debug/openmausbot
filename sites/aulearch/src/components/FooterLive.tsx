"use client";

import { useEffect, useRef } from "react";
import { onFrame, scrollToTarget } from "@/lib/scroll";

const clockFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Riyadh",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function KhobarClock({ label }: { label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tick = () => {
      if (ref.current) ref.current.textContent = clockFormat.format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="foot-clock">
      <span>{label}</span>
      <span ref={ref} className="tabular" dir="ltr" aria-live="off">
        --:--
      </span>
    </p>
  );
}

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="to-top"
      onClick={() => scrollToTarget("#top")}
    >
      <span>{label}</span>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </button>
  );
}

export function MagneticButtons() {
  useEffect(() => {
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return;
    const items = [
      ...document.querySelectorAll<HTMLElement>("[data-magnetic]"),
    ].map((el) => ({
      el,
      tx: 0,
      ty: 0,
      x: 0,
      y: 0,
    }));
    const onMove = (ev: PointerEvent) => {
      for (const it of items) {
        const r = it.el.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2);
        const dy = ev.clientY - (r.top + r.height / 2);
        const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
        it.tx = near ? dx * 0.22 : 0;
        it.ty = near ? dy * 0.3 : 0;
      }
    };
    const stop = onFrame(() => {
      for (const it of items) {
        it.x += (it.tx - it.x) * 0.18;
        it.y += (it.ty - it.y) * 0.18;
        if (
          Math.abs(it.x) < 0.05 &&
          Math.abs(it.y) < 0.05 &&
          it.tx === 0 &&
          it.ty === 0
        ) {
          if (it.el.style.translate) it.el.style.translate = "";
          continue;
        }
        it.el.style.translate = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
      }
    });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      stop();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return null;
}
