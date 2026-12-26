import { redirect } from "next/navigation";
import { Suspense } from "react";
import Bar from "@/villa/Bar";
import Foot from "@/villa/Foot";
import { steps } from "@/villa/journey";
import { track } from "@/villa/journey-copy";
import Login from "@/villa/Login";
import { photosReady, progressOf } from "@/villa/progress";
import Steps, { type StepView } from "@/villa/Steps";
import { dayAt } from "@/villa/copy";
import { currentOwner, STUDIO, villaOf } from "@/villa/vault";

async function Track() {
  const id = await currentOwner();
  if (!id) return <Login />;
  if (id === STUDIO) redirect("/villa");
  const [p, villa] = await Promise.all([progressOf(id), villaOf(id)]);
  // Tips of stages ahead stay on the server, so reaching a stage really opens something.
  const view: StepView[] = steps.map((s, i) => {
    const n = i + 1;
    const photos = p.photos.filter((x) => x.step === n).map((x) => ({ id: x.id, day: dayAt(x.at) }));
    const open = n <= p.step;
    return {
      name: s.name,
      what: s.what,
      checks: open ? s.checks : null,
      shoot: s.shoot,
      since: open && p.since[n] ? dayAt(p.since[n]) : null,
      own: open ? (villa.tips?.[n] ?? null) : null,
      tips: open ? s.tips : null,
      extra: open && photos.length ? s.extra : null,
      photos,
    };
  });
  return (
    <>
      <Bar at="track" />
      <main className="wrap vl-sec vl-track">
        <h1>{track.title}</h1>
        <p>{p.step ? track.lead : track.start}</p>
        <Steps at={p.step} ticked={p.ticks} steps={view} canUpload={photosReady()} personal={Boolean(villa.tips)} />
        <p className="vl-note">{track.rule} {track.estimate}</p>
      </main>
      <Foot />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="vl-wait" />}>
      <Track />
    </Suspense>
  );
}
