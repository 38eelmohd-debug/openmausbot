"use client";

import Link from "next/link";
import { brand } from "@/content";
import { copy } from "./copy";
import { track } from "./journey-copy";

export default function Bar({ at }: { at?: "project" | "track" | "news" }) {
  const out = async () => {
    await fetch("/api/villa/logout", { method: "POST" });
    window.location.reload();
  };
  return (
    <header className="vl-bar">
      <div className="wrap">
        <Link href="/" className="lockup" aria-label={brand.nameAr}>
          <span className="lockup-latin" dir="ltr">{brand.nameLatin}</span>
          <span className="lockup-ar">{brand.nameAr}</span>
        </Link>
        <nav aria-label={copy.title}>
          {at ? (
            <>
              <Link href="/villa" aria-current={at === "project" ? "page" : undefined}>{copy.project}</Link>
              <Link href="/villa/track" aria-current={at === "track" ? "page" : undefined}>{track.tab}</Link>
              <Link href="/villa/news" aria-current={at === "news" ? "page" : undefined}>{copy.news}</Link>
            </>
          ) : null}
          <button type="button" onClick={out}>{copy.out}</button>
        </nav>
      </div>
    </header>
  );
}
