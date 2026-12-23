"use client";

import { useState } from "react";
import { checker, checks, scopes, type ScopeId } from "./data";

export default function OfferCheck({
  scope,
  onScope,
}: {
  scope: ScopeId | null;
  onScope: (s: ScopeId) => void;
}) {
  const kind = scope ?? "materials";
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const items = checks.filter((c) => c.scopes.includes(kind));
  const missing = items.filter((c) => !ticked.has(c.id));
  const message = [checker.open, ...missing.map((c) => `- ${c.ask}`)].join("\n");

  const toggle = (id: string) => {
    setNote("");
    setTicked((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setNote(checker.copied);
    } catch {
      setNote(checker.copyFail);
    }
  };

  return (
    <section className="offer-check" aria-labelledby="check-title">
      <h3 id="check-title">{checker.title}</h3>
      <p>{checker.lead}</p>
      <fieldset>
        <legend>{checker.scopeLabel}</legend>
        <div className="chips">
          {scopes.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={kind === s.id}
              onClick={() => {
                setNote("");
                onScope(s.id);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>
      <ul className="check-list">
        {items.map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={ticked.has(c.id)} onChange={() => toggle(c.id)} />
              <span>{c.label}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="check-out">
        <p className="check-count" aria-live="polite">
          {missing.length ? checker.missing(missing.length) : checker.done}
        </p>
        {missing.length ? (
          <>
            <p>{checker.note}</p>
            <pre>{message}</pre>
            <div className="actions">
              <button type="button" className="btn btn-light" onClick={copy}>
                {checker.copy}
              </button>
              <a
                className="btn btn-ghost-light"
                href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener"
              >
                {checker.send}
              </a>
              <span className="check-note" role="status">
                {note}
              </span>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
