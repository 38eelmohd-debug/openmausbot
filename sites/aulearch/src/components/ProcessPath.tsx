"use client";

import { useEffect, useRef } from "react";
import FactCount from "@/components/FactCount";
import SplitTitle from "@/components/SplitTitle";
import StepIcon from "@/components/StepIcon";
import { process } from "@/content";
import { drive, passProgress, range } from "@/lib/scroll";

export default function ProcessPath() {
  const section = useRef<HTMLElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const steps = [...list.current!.querySelectorAll<HTMLElement>("li")];
    let reached = -1;
    return drive(
      el,
      (p) => {
        const k = range(p, 0.18, 0.72);
        line.current!.style.transform = `scaleY(${k})`;
        const listRect = list.current!.getBoundingClientRect();
        const tip = listRect.top + listRect.height * k;
        let n = -1;
        steps.forEach((s, i) => {
          if (s.getBoundingClientRect().top + 10 <= tip) n = i;
        });
        if (n !== reached) {
          reached = n;
          steps.forEach((s, i) => s.classList.toggle("is-reached", i <= n));
        }
      },
      passProgress,
    );
  }, []);

  return (
    <section ref={section} id="process" className="section process">
      <div className="wrap process-grid">
        <div className="process-head" data-reveal>
          <p className="eyebrow">{process.eyebrow}</p>
          <h2 className="section-title">
            <SplitTitle text={process.title} />
          </h2>
          <p className="lead">{process.lead}</p>
          <dl className="facts facts-2">
            {process.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="tabular" dir="ltr">
                  <FactCount value={fact.value} />
                </dt>
                <dd>{fact.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="process-path">
          <span className="process-rail" aria-hidden="true">
            <span ref={line} />
          </span>
          <ol ref={list}>
            {process.steps.map((s, i) => (
              <li
                key={s.title}
                data-reveal
                style={{ "--i": i } as React.CSSProperties}
              >
                <StepIcon index={i} />
                <small>{s.when}</small>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
