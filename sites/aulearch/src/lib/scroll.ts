// Adapted from the scroll engine in Scrolltide's ai-studio-skill
// (https://github.com/scrolltide/ai-studio-skill), MIT License, Copyright (c) 2026 Scrolltide.
import Lenis from "lenis";

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const smoothstep = (t: number) => t * t * (3 - 2 * t);

type Tick = (time: number) => void;
const subscribers = new Set<Tick>();
let lenis: Lenis | null = null;

export function startScroll() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: Tick) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/** Progress through a tall section whose child is sticky: 0 when it pins, 1 when it unpins. */
export function pinProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

/** Progress of an unpinned section from entering the bottom of the viewport to leaving the top. */
export function passProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp((vh - rect.top) / (rect.height + vh)), rect, vh };
}

type Measure = typeof pinProgress;

export function drive(
  section: HTMLElement,
  render: (p: number, rect: DOMRect, vh: number) => void,
  measure: Measure = pinProgress,
) {
  let last = -1;
  let lastW = 0;
  return onFrame(() => {
    const { p, rect, vh } = measure(section);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (Math.abs(p - last) < 0.00005 && lastW === window.innerWidth) return;
    last = p;
    lastW = window.innerWidth;
    render(p, rect, vh);
  });
}

export function scrollToTarget(hash: string) {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView();
}

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle("is-locked", locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Progress through the whole document, 0 at the top and 1 at the bottom. */
export function pageProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return clamp(window.scrollY / Math.max(1, max));
}
