"use client";

import { useEffect, useState } from "react";
import { brand, dock } from "@/content";
import { onFrame } from "@/lib/scroll";

const whatsapp = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(brand.whatsappText)}`;

export default function MobileDock() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const story = document.querySelector<HTMLElement>("#story");
    const end = document.querySelector<HTMLElement>(".closing");
    let last = false;
    return onFrame(() => {
      const vh = window.innerHeight;
      const past = (story?.getBoundingClientRect().top ?? vh) < vh * 0.5;
      const atEnd = (end?.getBoundingClientRect().top ?? vh) < vh;
      const next =
        past &&
        !atEnd &&
        !document.documentElement.classList.contains("menu-open");
      if (next !== last) {
        last = next;
        setShown(next);
      }
    });
  }, []);
  return (
    <div className={`dock${shown ? " is-shown" : ""}`} inert={!shown}>
      <a
        className="btn btn-primary dock-main"
        href={whatsapp}
        target="_blank"
        rel="noopener"
      >
        {dock.whatsapp}
      </a>
      <a
        className="dock-book"
        href={brand.calendly}
        target="_blank"
        rel="noopener"
        aria-label={dock.book}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <rect x="3.5" y="5" width="17" height="15" rx="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </a>
    </div>
  );
}
