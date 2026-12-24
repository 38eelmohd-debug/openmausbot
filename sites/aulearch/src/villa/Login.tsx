"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { brand } from "@/content";
import { copy } from "./copy";

const help = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(copy.helpText)}`;

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/villa/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), code: data.get("code") }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const { error: e } = (await res.json()) as { error: string };
      setError(copy.errors[e] ?? copy.errors.net);
    } catch {
      setError(copy.errors.net);
    }
    setBusy(false);
  }

  return (
    <main className="vl-gate">
      <Link href="/" className="lockup" aria-label={brand.nameAr}>
        <span className="lockup-latin" dir="ltr">{brand.nameLatin}</span>
        <span className="lockup-ar">{brand.nameAr}</span>
      </Link>
      <div className="vl-gate-body">
        <div>
          <p className="vl-gate-kicker">{copy.title}</p>
          <h1>{copy.loginTitle}</h1>
          <p>{copy.loginLead}</p>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="vl-name">{copy.name}</label>
          <input id="vl-name" name="name" autoComplete="username" autoCapitalize="none" required />
          <label htmlFor="vl-code">{copy.code}</label>
          <input id="vl-code" name="code" type="password" dir="ltr" autoComplete="current-password" autoCapitalize="characters" required />
          <p role="alert" className="vl-error">{error}</p>
          <button className="btn" disabled={busy}>{busy ? copy.entering : copy.enter}</button>
          <a href={help} target="_blank" rel="noopener">{copy.help}</a>
        </form>
      </div>
      <p className="vl-gate-foot">{brand.tagline}</p>
    </main>
  );
}
