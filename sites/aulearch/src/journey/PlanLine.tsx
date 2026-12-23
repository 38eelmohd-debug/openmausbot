"use client";

import { useState } from "react";
import { page, permit, plan, planText, stages } from "./data";
import { permitFees, towns, VISIT } from "./estimates";
import NumberField from "./NumberField";

const sar = (x: number) => (Math.round(x * 100) / 100).toLocaleString("en-US");

function PermitFees({ area, onArea }: { area: number; onArea: (n: number) => void }) {
  const [town, setTown] = useState(towns[0].id);
  const [wall, setWall] = useState(80);
  const [land, setLand] = useState(500);
  const f = permitFees(town, area, wall, land);
  const rows = [
    { k: permit.build, how: `${sar(area)} م² × ${f.town.build}`, v: f.build },
    { k: permit.wall, how: `${sar(wall)} م × ${f.town.wall}`, v: f.fence },
    { k: permit.survey, how: `${sar(land)} م² × ${f.town.survey}`, v: f.survey },
  ].filter((r) => r.v > 0);
  return (
    <section className="est" aria-labelledby="est-permit">
      <h3 id="est-permit">{permit.title}</h3>
      <fieldset>
        <legend>{permit.town}</legend>
        <div className="chips">
          {towns.map((t) => (
            <button key={t.id} type="button" aria-pressed={town === t.id} onClick={() => setTown(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="nums">
        <NumberField id="permit-area" label={permit.area} unit="م²" min={50} max={5000} value={area} onChange={onArea} />
        <NumberField id="permit-land" label={permit.land} unit="م²" min={0} max={10000} value={land} onChange={setLand} />
        <NumberField id="permit-wall" label={permit.fence} unit="م" min={0} max={1000} value={wall} onChange={setWall} />
      </div>
      <div className="est-out" aria-live="polite">
        <dl>
          {rows.map((r) => (
            <div key={r.k}>
              <dt>{r.k}</dt>
              <dd>
                <small>
                  {r.how} + {VISIT} {permit.visit}
                </small>{" "}
                {sar(r.v)} {page.riyal}
              </dd>
            </div>
          ))}
        </dl>
        <p className="est-sum">
          <span>{permit.total}</span>
          <strong>{sar(f.total)}</strong>
          <span>{page.riyal}</span>
        </p>
      </div>
      <p className="quiet">
        {permit.note}{" "}
        <a className="tlink" href={permit.href} target="_blank" rel="noopener">
          {permit.link}
        </a>
      </p>
    </section>
  );
}

export default function PlanLine({
  step,
  area,
  onArea,
}: {
  step: number;
  area: number;
  onArea: (n: number) => void;
}) {
  return (
    <section id="plan" className="step">
      <h2>{planText.title}</h2>
      <p className="why">{planText.lead}</p>
      <ol className="line">
        {plan.map((p, i) => (
          <li key={p.id} id={p.id} className={i <= step ? "is-on" : undefined}>
            <p className="line-when">{p.when}</p>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            {p.needs.length ? (
              <p className="line-needs">
                {p.needs.map((id) => (
                  <a key={id} className="tlink" href={`#${id}`}>
                    {stages.find((s) => s.id === id)?.short}
                  </a>
                ))}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      <PermitFees area={area} onArea={onArea} />
    </section>
  );
}
