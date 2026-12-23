"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/content";
import ContractorPicker from "./ContractorPicker";
import { page, plan, stages, type ScopeId, type Stage, type StageId } from "./data";
import Estimate from "./Estimate";
import IdeaArt from "./IdeaArt";
import OfferCheck from "./OfferCheck";
import People from "./People";
import PlanLine from "./PlanLine";
import { providers } from "./providers";
import VillaSection from "./VillaSection";

const wa = (text: string) => `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`;

const allIds = stages.map((s) => s.id);

function StageBody({ stage, children }: { stage: Stage; children?: React.ReactNode }) {
  const people = stage.group === "build" ? null : providers[stage.group];
  const step = plan.find((p) => p.needs.includes(stage.id));
  return (
    <>
      <h2>{stage.title}</h2>
      <p className="when">
        <b>{page.whenLabel}:</b> {stage.when}
      </p>
      {step ? (
        <p className="when">
          <b>{page.planLabel}:</b>{" "}
          <a className="tlink" href={`#${step.id}`}>
            {step.title}
          </a>
        </p>
      ) : null}
      <p className="why">{stage.why}</p>
      {stage.early ? (
        <p className="early">
          <b>{page.earlyLabel}</b>
          {stage.early}
        </p>
      ) : null}
      {stage.ideas ? (
        <ul className="ideas">
          {stage.ideas.map((i) => (
            <li key={i.art}>
              <IdeaArt id={i.art} />
              <strong>{i.title}</strong>
              <p>{i.text}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {stage.trend ? (
        <>
          <h3>{page.trendTitle}</h3>
          <ul className="asks">
            {stage.trend.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      ) : null}
      <h3>{stage.askTitle}</h3>
      <ul className="asks">
        {stage.asks.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      {stage.source ? (
        <a className="tlink" href={stage.source.href} target="_blank" rel="noopener">
          {stage.source.label}
        </a>
      ) : null}
      {children}
      {people ? (
        <>
          <h3>{people.some((p) => p.brand) ? page.brandsTitle : page.peopleTitle}</h3>
          {people.length ? <People items={people} /> : <p className="quiet">{page.soon}</p>}
        </>
      ) : null}
    </>
  );
}

export default function Journey() {
  const [active, setActive] = useState(-1);
  const [step, setStep] = useState(-1);
  const [area, setArea] = useState(400);
  const [scope, setScope] = useState<ScopeId | null>(null);
  const rail = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const narrow = window.innerWidth <= 960;
      const line = window.innerHeight * (narrow ? 0.62 : 0.45);
      const last = (ids: string[]) =>
        ids.reduce((found, id, i) => {
          const el = document.getElementById(id);
          return el && el.getBoundingClientRect().top <= line ? i : found;
        }, -1);
      setActive(last(stages.map((s) => s.id)));
      setStep(last(plan.map((p) => p.id)));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  useEffect(() => {
    // Keep the current stage visible in the phone rail without moving the page.
    const list = rail.current;
    const item = list?.children[Math.max(0, active)] as HTMLElement | undefined;
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    const l = list.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    list.scrollBy({ left: r.left + r.width / 2 - (l.left + l.width / 2), behavior: "smooth" });
  }, [active]);

  const go = (id: StageId | "plan") => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  };

  // On the permit timeline the drawing follows the plan; after it, the stages.
  const now = active >= 0 ? [allIds[active]] : (plan[step]?.needs ?? []);
  const done =
    active >= 0 ? allIds.slice(0, active) : plan.slice(0, Math.max(0, step)).flatMap((p) => p.needs);

  return (
    <div className="journey">
      <header className="j-top wrap">
        <Link href="/" className="lockup" aria-label={brand.nameAr}>
          <span className="lockup-latin" dir="ltr">
            {brand.nameLatin}
          </span>
          <span className="lockup-ar">{brand.nameAr}</span>
        </Link>
        <Link href="/" className="tlink">
          {page.back}
        </Link>
      </header>

      <main className="wrap j-grid">
        <div className="j-intro">
          <h1>{page.title}</h1>
          <p>{page.lead}</p>
          <button type="button" className="btn btn-primary" onClick={() => go("plan")}>
            {page.start}
          </button>
        </div>

        <div className="j-stage">
          <VillaSection now={now} done={done} label={page.drawing} onPick={go} />
          <nav aria-label={page.railLabel}>
            <ol className="rail" ref={rail}>
              {stages.map((s, i) => (
                <li key={s.id} className={i < active ? "is-done" : undefined}>
                  <button
                    type="button"
                    aria-current={i === active ? "step" : undefined}
                    onClick={() => go(s.id)}
                  >
                    {s.short}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <div className="j-steps">
          <PlanLine step={step} area={area} onArea={setArea} />
          {stages.map((s, i) => (
            <div key={s.id}>
              {i === 0 || stages[i - 1].phase !== s.phase ? (
                <p className="phase">
                  {page.phases[s.phase]}
                  <span>{page.phaseNotes[s.phase]}</span>
                </p>
              ) : null}
              <article id={s.id} className="step">
                <StageBody stage={s}>
                  {s.group === "build" ? (
                    <ContractorPicker scope={scope} onScope={setScope} />
                  ) : null}
                  {s.id !== "supervise" ? (
                    <Estimate id={s.id} area={area} onArea={setArea} scope={scope} onScope={setScope} />
                  ) : null}
                </StageBody>
                {s.group === "build" ? <OfferCheck scope={scope} onScope={setScope} /> : null}
              </article>
            </div>
          ))}
          <p className="rule">
            {page.rule} {page.reviewed}.{" "}
            <a className="tlink" href={wa(page.joinText)} target="_blank" rel="noopener">
              {page.join}
            </a>
          </p>
        </div>
      </main>

      <footer className="j-close">
        <div className="wrap">
          <h2>{page.closeTitle}</h2>
          <p>{page.closeText}</p>
          <div className="actions">
            <a className="btn btn-light" href={wa(brand.whatsappText)} target="_blank" rel="noopener">
              {page.closeCta}
            </a>
            <Link className="btn btn-ghost-light" href="/#calc">
              {page.closeCalc}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
