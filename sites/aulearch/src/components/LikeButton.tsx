"use client";

import { useState, useSyncExternalStore } from "react";
import { work } from "@/content";

const LIKED = "aule-liked";
const VISITOR = "aule-visitor";

const read = (): string[] => {
  try {
    const a = JSON.parse(localStorage.getItem(LIKED) || "[]");
    return Array.isArray(a) ? a.map(String) : [];
  } catch {
    return [];
  }
};

// Every heart on the page reads the same list, so a like shows the moment it is pressed.
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
const snapshot = () => localStorage.getItem(LIKED) || "[]";

const visitor = () => {
  let v = localStorage.getItem(VISITOR);
  if (!v || !/^[a-z0-9-]{12,40}$/.test(v)) {
    v = crypto.randomUUID();
    localStorage.setItem(VISITOR, v);
  }
  return v;
};

/** A heart per project. The browser remembers the visitor's likes; the count itself stays private. */
export default function LikeButton({ code, title }: { code: string; title: string }) {
  const liked = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const on = liked.includes(`"${code}"`);
  const [pop, setPop] = useState(false);

  const toggle = () => {
    const next = !on;
    setPop(next);
    try {
      const list = read().filter((c) => c !== code);
      if (next) list.push(code);
      localStorage.setItem(LIKED, JSON.stringify(list));
      listeners.forEach((f) => f());
      fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, v: visitor(), on: next }),
        keepalive: true,
      }).catch(() => {});
    } catch {}
  };

  return (
    <button
      type="button"
      className={`like${on ? " is-on" : ""}${pop ? " is-pop" : ""}`}
      aria-pressed={on}
      aria-label={`${work.like} ${title}`}
      onClick={toggle}
      onAnimationEnd={() => setPop(false)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
        <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.7 1.2-1.6 2.7-2.7 4.7-2.7 3.4 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" />
      </svg>
      <span>{on ? work.liked : work.like}</span>
    </button>
  );
}
