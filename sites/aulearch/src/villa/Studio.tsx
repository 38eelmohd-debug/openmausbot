/* eslint-disable @next/next/no-img-element -- private pictures come from a signed-in route, not the optimizer */
import Bar from "./Bar";
import { dayAt } from "./copy";
import { steps } from "./journey";
import { percent, studio, track } from "./journey-copy";
import { progressOf } from "./progress";
import { ownerIds, villaOf } from "./vault";
import { likeCounts } from "@/lib/likes";

/** What the studio account sees: every owner's stage and photos, latest first. */
export default async function Studio() {
  const owners = await Promise.all(
    (await ownerIds()).map(async (id) => {
      const [v, p] = await Promise.all([villaOf(id), progressOf(id)]);
      return { id, name: v.name, ...p, last: Math.max(0, p.photos[0]?.at ?? 0, ...Object.values(p.since)) };
    }),
  );
  owners.sort((a, b) => b.last - a.last);
  const likes = await likeCounts();
  const top = Math.max(1, ...likes.map((l) => l.likes));
  return (
    <>
      <Bar />
      <main className="wrap vl-sec vl-studio">
        <section className="vl-likes">
          <h2>{studio.likesTitle}</h2>
          <p>{studio.likesLead}</p>
          <ol>
            {[...likes]
              .sort((a, b) => b.likes - a.likes)
              .map((l) => (
                <li key={l.code}>
                  <span>
                    {l.title} <small>{l.place}</small>
                  </span>
                  <span className="vl-likes-bar" style={{ "--w": `${(l.likes / top) * 100}%` } as React.CSSProperties} />
                  <b className="tabular">{l.likes}</b>
                </li>
              ))}
          </ol>
        </section>
        <h1>{studio.title}</h1>
        <p>{studio.lead}</p>
        {owners.map((o) => (
          <section key={o.id}>
            <h2>{o.name}</h2>
            <p>
              {o.step ? `${percent(o.step, o.ticks.length)}%، ${track.at(o.step)}: ${steps[o.step - 1].name}` : studio.none}
              {o.last ? `، ${studio.last} ${dayAt(o.last)}` : ""}
            </p>
            {o.photos.length ? (
              <ul className="vl-studio-pics">
                {o.photos.map((p) => (
                  <li key={p.id}>
                    <a href={`/api/villa/photos/${p.id}?of=${o.id}`} target="_blank" rel="noopener">
                      <img src={`/api/villa/photos/${p.id}?of=${o.id}`} alt="" loading="lazy" />
                      <span>{steps[p.step - 1].name}، {dayAt(p.at)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{studio.noPhotos}</p>
            )}
          </section>
        ))}
      </main>
    </>
  );
}
