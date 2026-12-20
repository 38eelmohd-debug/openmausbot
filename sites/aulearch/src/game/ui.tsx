"use client";

import Link from "next/link";

const AR = new Intl.NumberFormat("ar-SA", { useGrouping: true });
const AR1 = new Intl.NumberFormat("ar-SA", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const ar = (n: number) => AR.format(Math.round(n));
export const ar1 = (n: number) => AR1.format(n);

export function GameHeader({ label }: { label: string }) {
  return (
    <header className="g-head">
      <Link href="/" className="lockup" aria-label="أوليه أرتش، الصفحة الرئيسية">
        <span className="lockup-latin" dir="ltr">Aulē</span>
        <span className="lockup-ar">أوليه أرتش</span>
      </Link>
      <span className="g-head-label">{label}</span>
    </header>
  );
}

/** Najdi crenellation (شرافات) drawn as a row of stepped triangles. */
export function Crenel({ className = "" }: { className?: string }) {
  return (
    <svg className={`g-crenel ${className}`} viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
      <path
        d={Array.from({ length: 12 }, (_, i) => {
          const x = i * 10;
          return `M${x} 10 L${x} 6 L${x + 2} 6 L${x + 2} 3 L${x + 4} 3 L${x + 4} 0 L${x + 6} 0 L${x + 6} 3 L${x + 8} 3 L${x + 8} 6 L${x + 10} 6 L${x + 10} 10 Z`;
        }).join(" ")}
      />
    </svg>
  );
}

/** The score as a mud-brick wall: one course per question, filled by its points. */
export function Wall({ points, max = 100, live }: { points: (number | null)[]; max?: number; live?: number }) {
  return (
    <div className="g-wall" aria-hidden="true">
      {points.map((p, i) => (
        <div key={i} className={`g-course${i === live ? " is-live" : ""}`}>
          <span style={{ transform: `scaleX(${p == null ? 0 : p / max})` }} />
        </div>
      )).reverse()}
    </div>
  );
}

export async function shareOrCopy(data: { title: string; text: string; url: string; file?: File }) {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  const withFile: ShareData = data.file ? { ...data, files: [data.file] } : data;
  try {
    if (nav.share && (!data.file || nav.canShare?.(withFile))) {
      await nav.share(withFile);
      return "shared";
    }
    if (nav.share) {
      await nav.share({ title: data.title, text: data.text, url: data.url });
      return "shared";
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return "cancelled";
  }
  try {
    await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
    return "copied";
  } catch {
    return "failed";
  }
}

/** Draws a 1080×1350 result card on a canvas and returns it as a PNG file. */
export async function resultCard(o: {
  kicker: string;
  big: string;
  small: string;
  lines: string[];
  wall?: number[];
  url: string;
  name: string;
}): Promise<File | null> {
  await document.fonts?.ready;
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  if (!x) return null;
  const font = getComputedStyle(document.body).fontFamily;
  const ink = "#323232", mist = "#efefef", line = "#ddd3c4";
  x.fillStyle = mist;
  x.fillRect(0, 0, W, H);
  x.direction = "rtl";

  // Crenellation along the top.
  x.fillStyle = ink;
  const step = W / 18;
  for (let i = 0; i < 18; i++) {
    const s = i * step, u = step / 5;
    x.beginPath();
    x.moveTo(s, 70); x.lineTo(s, 52); x.lineTo(s + u, 52); x.lineTo(s + u, 38);
    x.lineTo(s + 2 * u, 38); x.lineTo(s + 2 * u, 24); x.lineTo(s + 3 * u, 24); x.lineTo(s + 3 * u, 38);
    x.lineTo(s + 4 * u, 38); x.lineTo(s + 4 * u, 52); x.lineTo(s + 5 * u, 52); x.lineTo(s + 5 * u, 70);
    x.closePath(); x.fill();
  }
  x.fillRect(0, 70, W, 8);

  x.textAlign = "right";
  x.fillStyle = ink;
  x.font = `500 44px ${font}`;
  x.fillText(o.kicker, W - 80, 190);

  x.font = `700 300px ${font}`;
  x.fillText(o.big, W - 70, 500);
  x.font = `500 52px ${font}`;
  x.fillStyle = "#5f5f5f";
  x.fillText(o.small, W - 80, 590);

  x.fillStyle = ink;
  x.font = `700 58px ${font}`;
  o.lines.forEach((l, i) => x.fillText(l, W - 80, 720 + i * 84));

  if (o.wall) {
    const top = 720 + o.lines.length * 84 + 10, h = 34, gap = 10;
    [...o.wall].reverse().forEach((p, i) => {
      const y = top + i * (h + gap);
      x.fillStyle = line;
      x.fillRect(80, y, W - 160, h);
      x.fillStyle = ink;
      const w = (W - 160) * Math.max(0, Math.min(1, p / 100));
      x.fillRect(W - 80 - w, y, w, h);
    });
  }

  x.fillStyle = ink;
  x.fillRect(0, H - 150, W, 150);
  x.fillStyle = mist;
  x.font = `500 40px ${font}`;
  x.textAlign = "right";
  x.fillText("أوليه أرتش", W - 80, H - 62);
  x.textAlign = "left";
  x.direction = "ltr";
  x.font = `500 38px ${font}`;
  x.fillText(o.url, 80, H - 62);

  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
  return blob ? new File([blob], o.name, { type: "image/png" }) : null;
}

export function download(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
