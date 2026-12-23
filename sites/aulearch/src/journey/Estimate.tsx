"use client";

import { useState } from "react";
import { page, type ScopeId } from "./data";
import { estimators, money, type PricedStage, type Values } from "./estimates";
import NumberField from "./NumberField";

export default function Estimate({
  id,
  area,
  onArea,
  scope,
  onScope,
}: {
  id: PricedStage;
  area: number;
  onArea: (n: number) => void;
  scope: ScopeId | null;
  onScope: (s: ScopeId) => void;
}) {
  const e = estimators[id];
  const [own, setOwn] = useState<Values>(() => Object.fromEntries(e.fields.map((f) => [f.id, f.def])));
  // The built area and the contractor's scope are typed once and shared down the page.
  const v: Values = { ...own, area, ...(scope ? { scope } : {}) };
  const set = (k: string, x: string | number) => {
    if (k === "area") onArea(Number(x));
    else if (k === "scope") onScope(x as ScopeId);
    else setOwn((o) => ({ ...o, [k]: x }));
  };
  const fields = e.fields.filter(
    (f) => !(id === "build" && f.id === "level" && v.scope !== "finish" && v.scope !== "turnkey"),
  );
  const r = e.run(v);

  return (
    <section className="est" aria-labelledby={`est-${id}`}>
      <h3 id={`est-${id}`}>{e.title}</h3>
      <div className="nums">
        {fields.map((f) =>
          f.kind === "number" ? (
            <NumberField
              key={f.id}
              id={`${id}-${f.id}`}
              label={f.label}
              unit={f.unit}
              min={f.min}
              max={f.max}
              step={f.step}
              value={Number(v[f.id])}
              onChange={(x) => set(f.id, x)}
            />
          ) : null,
        )}
      </div>
      {fields.map((f) =>
        f.kind === "choice" ? (
          <fieldset key={f.id}>
            <legend>{f.label}</legend>
            <div className="chips">
              {f.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={v[f.id] === o.id}
                  onClick={() => set(f.id, o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null,
      )}
      {r ? (
        <div className="est-out" aria-live="polite">
          <dl>
            {r.facts.map(([k, x]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{x}</dd>
              </div>
            ))}
          </dl>
          <p className="est-sum">
            <span>{page.estAvg}</span>
            <strong>{money((r.lo + r.hi) / 2)}</strong>
            <span>{page.riyal}</span>
          </p>
          {r.hi > r.lo ? (
            <p>
              {page.estFrom} {money(r.lo)} {page.estTo} {money(r.hi)} {page.riyal}
            </p>
          ) : null}
        </div>
      ) : null}
      <p className="quiet">
        {e.note} {page.estBasis}
      </p>
    </section>
  );
}
