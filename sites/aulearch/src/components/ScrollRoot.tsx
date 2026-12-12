"use client";

import { useEffect } from "react";
import { scrollToTarget, startScroll } from "@/lib/scroll";
import { watchReveals } from "@/lib/reveals";

export default function ScrollRoot() {
  useEffect(() => {
    const stop = startScroll();
    const stopReveals = watchReveals(document.body);
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement).closest?.<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      const hash = a?.getAttribute("href");
      if (!hash || hash === "#") return;
      ev.preventDefault();
      scrollToTarget(hash);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => {
      stop();
      stopReveals();
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
