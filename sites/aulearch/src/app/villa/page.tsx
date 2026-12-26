/* eslint-disable @next/next/no-img-element -- private pictures come from a signed-in route, not the optimizer */
import Link from "next/link";
import { Suspense } from "react";
import Bar from "@/villa/Bar";
import { copy, news } from "@/villa/copy";
import Foot from "@/villa/Foot";
import Login from "@/villa/Login";
import { steps } from "@/villa/journey";
import { percent, track } from "@/villa/journey-copy";
import { progressOf } from "@/villa/progress";
import Stack from "@/villa/Stack";
import Sketch, { partState } from "@/villa/Sketch";
import Studio from "@/villa/Studio";
import { currentOwner, STUDIO, villaOf } from "@/villa/vault";
import { Plans, Shots } from "@/villa/Viewer";

async function Villa() {
  const id = await currentOwner();
  if (!id) return <Login />;
  if (id === STUDIO) return <Studio />;
  const v = await villaOf(id);
  const { step, ticks } = await progressOf(id).catch(() => ({ step: 0, ticks: [] as number[] }));
  const built = percent(step, ticks.length);
  const hero = (
    <img
      className="vl-hero"
      src={`/api/villa/img/${v.hero}`}
      alt=""
      draggable={false}
      style={{ objectFit: v.heroFit, objectPosition: v.heroAt }}
    />
  );
  return (
    <>
      <Bar at="project" />
      <main>
        {v.posts ? null : hero}
        <div className="vl-hi">
          <div className="wrap">
            <div>
              <h1>{copy.dear} {v.name}</h1>
              <p>{copy.lead}</p>
            </div>
            <dl>
              {v.facts.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {/* A redrawn house opens on its floors; the picture follows them. */}
        {v.posts ? (
          <>
            <Stack floors={v.floors} posts={v.posts} gap={v.gap} note={v.note} />
            {hero}
          </>
        ) : null}
        <section className="vl-where">
          <div className="wrap">
            <Sketch
              label={track.drawing(built)}
              state={(n, i) => partState(n, i, step, ticks)}
            />
            <div>
              <h2>{track.title}</h2>
              {step ? <p className="vl-pct">{built}%</p> : null}
              <p>{step ? `${track.at(step)}: ${steps[step - 1].name}` : track.teaseNew}</p>
              <Link className="btn btn-primary" href="/villa/track">{track.open}</Link>
            </div>
          </div>
        </section>
        {v.posts ? null : (
          <section className="wrap vl-sec">
            <h2>{copy.plans}</h2>
            <p>{copy.plansLead}</p>
            <Plans floors={v.floors} size={v.size} />
            <p className="vl-note">{v.note ?? copy.note}</p>
          </section>
        )}
        <section className="vl-shots">
          <div className="wrap vl-sec">
            <h2>{v.shotsTitle ?? copy.shots}</h2>
            <p>{copy.shotsLead}</p>
            <Shots shots={v.shots} ratio={v.ratio} />
          </div>
        </section>
        <section className="wrap vl-sec vl-tease">
          <div>
            <h2>{copy.tease}</h2>
            <p>{copy.last} {news[0].title}</p>
          </div>
          <Link className="btn btn-primary" href="/villa/news">{copy.seeNews}</Link>
        </section>
      </main>
      <Foot />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="vl-wait" />}>
      <Villa />
    </Suspense>
  );
}
