import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Bar from "@/villa/Bar";
import { copy } from "@/villa/copy";
import Foot from "@/villa/Foot";
import Login from "@/villa/Login";
import { currentOwner, STUDIO, villaOf } from "@/villa/vault";
import { Plans } from "@/villa/Viewer";

type Props = { params: Promise<{ floor: string }> };

async function FloorPlan({ params }: Props) {
  const id = await currentOwner();
  if (!id) return <Login />;
  if (id === STUDIO) redirect("/villa");
  const v = await villaOf(id);
  const at = Number((await params).floor) - 1;
  // Houses that are not redrawn yet keep their plans on the project page.
  if (!v.posts || !v.floors[at]) redirect("/villa");
  return (
    <>
      <Bar at="project" />
      <main className="wrap vl-sec vl-floor">
        <Link className="vl-back" href="/villa">{copy.back}</Link>
        <h1>{v.floors[at].name}</h1>
        <p className="vl-label">{copy.display}</p>
        <Plans key={at} floors={v.floors} size={v.size} page={at} />
        <p className="vl-note">{v.note ?? copy.displayNote}</p>
      </main>
      <Foot />
    </>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="vl-wait" />}>
      <FloorPlan params={params} />
    </Suspense>
  );
}
