"use client";

import { useEffect, useRef, useState } from "react";
import SocialIcon from "@/components/SocialIcon";
import SplitTitle from "@/components/SplitTitle";
import { brand, latest, type Platform } from "@/content";

const ROTATE_MS = 12000;

const scripts: Record<Platform, string> = {
  instagram: "https://www.instagram.com/embed.js",
  x: "https://platform.twitter.com/widgets.js",
  tiktok: "https://www.tiktok.com/embed.js",
};

type EmbedWindow = Window & {
  instgrm?: { Embeds: { process: () => void } };
  twttr?: { widgets: { load: (el?: Element) => void } };
};

const escapeAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function markup(platform: Platform, url: string) {
  const u = escapeAttr(url);
  if (platform === "instagram") {
    return `<blockquote class="instagram-media" data-instgrm-permalink="${u}" data-instgrm-version="14"></blockquote>`;
  }
  if (platform === "x") {
    const twitterUrl = escapeAttr(url.replace("://x.com/", "://twitter.com/"));
    return `<blockquote class="twitter-tweet" data-dnt="true" data-theme="light" data-lang="ar"><a href="${twitterUrl}"></a></blockquote>`;
  }
  const id = url.match(/video\/(\d+)/)?.[1] ?? "";
  return `<blockquote class="tiktok-embed" cite="${u}" data-video-id="${escapeAttr(id)}"><section></section></blockquote>`;
}

function loadEmbed(platform: Platform, host: HTMLElement) {
  const w = window as EmbedWindow;
  if (platform === "instagram" && w.instgrm) return w.instgrm.Embeds.process();
  if (platform === "x" && w.twttr) return w.twttr.widgets.load(host);
  document
    .querySelectorAll(`script[data-embed="${platform}"]`)
    .forEach((s) => s.remove());
  const s = document.createElement("script");
  s.src = scripts[platform];
  s.async = true;
  s.dataset.embed = platform;
  document.body.appendChild(s);
}

export default function LatestPosts() {
  const posts = latest.posts;
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: "200px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const post = posts[index];
    if (!visible || !post || !host.current) return;
    host.current.innerHTML = markup(post.platform, post.url);
    loadEmbed(post.platform, host.current);
  }, [index, visible, posts]);

  useEffect(() => {
    if (!visible || paused || posts.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(
      () => setIndex((i) => (i + 1) % posts.length),
      ROTATE_MS,
    );
    return () => window.clearTimeout(id);
  }, [index, visible, paused, posts.length]);

  const go = (step: number) =>
    setIndex((i) => (i + step + posts.length) % posts.length);
  const post = posts[index];
  const account = (p: Platform) => brand.socials.find((s) => s.id === p)!;

  return (
    <section
      ref={root}
      id="latest"
      className="section latest"
      aria-labelledby="latest-title"
    >
      <div className="wrap latest-grid">
        <div data-reveal>
          <p className="eyebrow">{latest.eyebrow}</p>
          <h2 id="latest-title" className="section-title">
            <SplitTitle text={latest.title} />
          </h2>
          <p className="lead">{post ? latest.text : latest.emptyText}</p>
          {post ? (
            <div className="latest-controls">
              <button
                type="button"
                className="latest-btn"
                onClick={() => go(-1)}
                aria-label="المنشور السابق"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M3 8h10M8.5 3.5 13 8l-4.5 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
              <ol className="latest-dots">
                {posts.map((p, i) => (
                  <li key={p.url}>
                    <button
                      type="button"
                      aria-label={`${account(p.platform).label}، منشور ${i + 1} من ${posts.length}`}
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => setIndex(i)}
                    >
                      <SocialIcon id={p.platform} />
                    </button>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="latest-btn"
                onClick={() => go(1)}
                aria-label="المنشور التالي"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M13 8H3M7.5 3.5 3 8l4.5 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
            </div>
          ) : null}
        </div>

        {post ? (
          <div
            className="latest-frame"
            data-reveal
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="latest-head">
              <span className="latest-platform">
                <SocialIcon id={post.platform} />
                {account(post.platform).label}
              </span>
              <span className="tabular" dir="ltr">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(posts.length).padStart(2, "0")}
              </span>
            </div>
            <span
              key={`${index}-${paused}`}
              className={`latest-timer${paused ? " is-paused" : ""}`}
              style={{ "--ms": `${ROTATE_MS}ms` } as React.CSSProperties}
              aria-hidden="true"
            />
            <div ref={host} className="latest-embed" aria-live="polite" />
            <a
              className="latest-open ulink"
              href={post.url}
              target="_blank"
              rel="noopener"
            >
              {latest.open[post.platform]}
            </a>
          </div>
        ) : (
          <ul className="latest-accounts" data-reveal>
            {brand.socials.map((s) => (
              <li key={s.id}>
                <a href={s.href} target="_blank" rel="noopener">
                  <SocialIcon id={s.id} />
                  <strong>{s.label}</strong>
                  <small>{s.note}</small>
                  <span dir="ltr">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
