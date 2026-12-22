"use client";

import { useState } from "react";
import { pick, scopes, type ScopeId } from "./data";
import People from "./People";
import { contractors, recordHref, type Contractor } from "./providers";

const cities = [...new Set(contractors.map((c) => c.city))];

const says = (c: Contractor) => [
  ...(c.shellOpen ? ["عظم"] : []),
  ...scopes.filter((s) => c.says.includes(s.id)).map((s) => s.label),
];

const rows = (items: Contractor[]) =>
  items.map((c) => ({
    name: c.name,
    place: c.city,
    does: [...says(c), ...(c.sakani ? [pick.sakani] : [])].join("، "),
    href: recordHref(c.id),
    link: pick.record,
    offer: c.offer,
    pending: c.pending,
  }));

export default function ContractorPicker({
  scope,
  onScope,
}: {
  scope: ScopeId | null;
  onScope: (s: ScopeId | null) => void;
}) {
  const [city, setCity] = useState<string | null>(null);
  const here = contractors.filter((c) => !city || c.city === city);
  const yes = scope ? here.filter((c) => c.says.includes(scope)) : here;
  const ask = scope ? here.filter((c) => !c.says.includes(scope)) : [];
  const chosen = scopes.find((s) => s.id === scope);

  return (
    <div className="picker">
      <fieldset>
        <legend>{pick.title}</legend>
        <div className="chips">
          <button type="button" aria-pressed={!scope} onClick={() => onScope(null)}>
            {pick.all}
          </button>
          {scopes.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scope === s.id}
              onClick={() => onScope(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>
      {chosen ? (
        <dl className="split-duty">
          <div>
            <dt>{pick.he}</dt>
            <dd>{chosen.he}</dd>
          </div>
          <div>
            <dt>{pick.you}</dt>
            <dd>{chosen.you}</dd>
          </div>
        </dl>
      ) : null}
      {cities.length > 1 ? (
      <fieldset>
        <legend>{pick.cityLabel}</legend>
        <div className="chips">
          <button type="button" aria-pressed={!city} onClick={() => setCity(null)}>
            {pick.cityAll}
          </button>
          {cities.map((c) => (
            <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)}>
              {c}
            </button>
          ))}
        </div>
      </fieldset>
      ) : null}
      <div aria-live="polite">
        {here.length === 0 ? <p className="quiet">{pick.empty}</p> : null}
        {scope && yes.length === 0 && ask.length > 0 ? (
          <p className="quiet">{pick.noneSays}</p>
        ) : null}
        {scope && yes.length > 0 ? <h4>{pick.yesTitle}</h4> : null}
        <People items={rows(yes)} />
        {ask.length > 0 && yes.length > 0 ? <h4>{pick.askTitle}</h4> : null}
        <People items={rows(ask)} />
      </div>
      <p className="quiet">
        {pick.basis}{" "}
        <a className="tlink" href={pick.searchHref} target="_blank" rel="noopener">
          {pick.search}
        </a>
      </p>
    </div>
  );
}
