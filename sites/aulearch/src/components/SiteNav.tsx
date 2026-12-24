"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SocialIcon from "@/components/SocialIcon";
import { brand, nav } from "@/content";
import { lockScroll, onFrame, pageProgress } from "@/lib/scroll";

const whatsapp = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(brand.whatsappText)}`;
const num = (i: number) => String(i + 1).padStart(2, "0");

export default function SiteNav() {
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const marker = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hovered = useRef(-1);
  const activeRef = useRef(-1);
  const openRef = useRef(false);

  const placeMarker = useCallback((i: number) => {
    const m = marker.current;
    const a = links.current[i];
    if (!m) return;
    if (!a) {
      m.style.opacity = "0";
      return;
    }
    const row = a.parentElement!.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    m.style.opacity = "1";
    m.style.width = `${r.width}px`;
    m.style.transform = `translateX(${r.left - row.left}px)`;
  }, []);

  useEffect(() => {
    const sections = nav.links.map((l) =>
      document.querySelector<HTMLElement>(l.href),
    );
    let lastY = window.scrollY;
    let lastP = -1;
    return onFrame(() => {
      const p = pageProgress();
      if (Math.abs(p - lastP) > 0.0005) {
        lastP = p;
        if (bar.current)
          bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      const line = window.innerHeight * 0.4;
      let idx = -1;
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top <= line) idx = i;
      });
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
        if (hovered.current < 0) placeMarker(idx);
      }
      const y = window.scrollY;
      if (!openRef.current && Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > window.innerHeight * 0.6);
        lastY = y;
      }
    });
  }, [placeMarker]);

  useEffect(() => {
    const onResize = () => placeMarker(activeRef.current);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [placeMarker]);

  useEffect(() => {
    openRef.current = open;
    document.documentElement.classList.toggle("menu-open", open);
    lockScroll(open);
    if (open) panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (!open) return;
      if (ev.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (ev.key === "Tab" && panel.current) {
        const items = [
          toggle.current,
          ...panel.current.querySelectorAll<HTMLElement>("a"),
        ].filter(Boolean) as HTMLElement[];
        const first = items[0];
        const last = items[items.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1081px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const close = () => setOpen(false);
  const tucked = hidden && !open;

  return (
    <>
      <header className={`nav${tucked ? " is-hidden" : ""}`}>
        <span className="nav-progress" aria-hidden="true">
          <span ref={bar} />
        </span>
        <div className="wrap nav-row">
          <a
            href="#top"
            className="lockup"
            aria-label={`${brand.nameAr}، ${nav.home}`}
            onClick={close}
          >
            <span className="lockup-latin" dir="ltr">
              {brand.nameLatin}
            </span>
            <span className="lockup-ar">{brand.nameAr}</span>
          </a>
          <nav
            aria-label={nav.menuTitle}
            className="nav-links"
            onPointerLeave={() => {
              hovered.current = -1;
              placeMarker(activeRef.current);
            }}
          >
            {nav.links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                ref={(el) => {
                  links.current[i] = el;
                }}
                aria-current={active === i ? "location" : undefined}
                onPointerEnter={() => {
                  hovered.current = i;
                  placeMarker(i);
                }}
              >
                <small className="tabular" dir="ltr">
                  {num(i)}
                </small>
                {l.label}
              </a>
            ))}
            <span ref={marker} className="nav-marker" aria-hidden="true" />
          </nav>
          <a className="nav-owners" href={nav.owners.href}>
            {nav.owners.label}
          </a>
          <span className="nav-now" aria-hidden="true">
            {active >= 0 ? (
              <>
                <small dir="ltr">{num(active)}</small>
                {nav.links[active].label}
              </>
            ) : null}
          </span>
          <button
            ref={toggle}
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? nav.close : nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <a
        className={`btn btn-primary btn-sm nav-cta${tucked ? " is-hidden" : ""}`}
        href={brand.calendly}
        target="_blank"
        rel="noopener"
      >
        {nav.cta}
      </a>

      <div
        id="site-menu"
        ref={panel}
        className="menu"
        role="dialog"
        aria-modal="true"
        aria-label={nav.menuTitle}
        hidden={!open}
      >
        <div className="wrap menu-inner">
          <ol className="menu-links">
            {nav.links.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <a
                  href={l.href}
                  onClick={close}
                  aria-current={active === i ? "location" : undefined}
                >
                  <small className="tabular" dir="ltr">
                    {num(i)}
                  </small>
                  {l.label}
                </a>
              </li>
            ))}
          </ol>
          <div
            className="menu-foot"
            style={{ "--i": nav.links.length } as React.CSSProperties}
          >
            <a
              className="btn btn-primary"
              href={whatsapp}
              target="_blank"
              rel="noopener"
            >
              واتساب
            </a>
            <a
              className="btn btn-ghost-light"
              href={brand.calendly}
              target="_blank"
              rel="noopener"
            >
              {nav.cta}
            </a>
            <a className="btn btn-ghost-light" href={nav.owners.href}>
              {nav.owners.label}
            </a>
            <ul className="menu-socials">
              {brand.socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${s.label}، ${s.note}`}
                  >
                    <SocialIcon id={s.id} />
                    <span>
                      <strong>{s.label}</strong>
                      <small>{s.note}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
