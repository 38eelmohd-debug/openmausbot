"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { journey } from "@/content";
import { page, stages } from "./data";
import VillaSection from "./VillaSection";
import "./journey.css";

export default function JourneyTeaser() {
  const router = useRouter();
  return (
    <section id="journey" className="section j-teaser">
      <div className="wrap">
        <div data-reveal>
          <p className="eyebrow">{journey.eyebrow}</p>
          <h2 className="section-title">{journey.title}</h2>
          <p className="lead">{journey.text}</p>
          <Link className="btn btn-primary" href="/dalil">
            {journey.cta}
          </Link>
        </div>
        <VillaSection
          now={[]}
          done={stages.map((s) => s.id)}
          label={page.drawing}
          onPick={(id) => router.push(`/dalil#${id}`)}
        />
      </div>
    </section>
  );
}
