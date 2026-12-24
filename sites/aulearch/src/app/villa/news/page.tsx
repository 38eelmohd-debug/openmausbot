import { Suspense } from "react";
import Bar from "@/villa/Bar";
import { copy, day, news } from "@/villa/copy";
import Foot from "@/villa/Foot";
import Login from "@/villa/Login";
import { currentOwner } from "@/villa/vault";

async function News() {
  if (!(await currentOwner())) return <Login />;
  return (
    <>
      <Bar at="news" />
      <main className="wrap vl-sec vl-news">
        <h1>{copy.news}</h1>
        <p>{copy.updated} {day(news[0].date)}</p>
        <ul>
          {news.map((n) => (
            <li key={n.title}>
              <time dateTime={n.date}>{day(n.date)}</time>
              <div>
                <h2>{n.title}</h2>
                <p>{n.text}</p>
              </div>
              <a className="btn btn-primary btn-sm" href={n.href} {...(n.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener" })}>
                {n.button}
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Foot />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="vl-wait" />}>
      <News />
    </Suspense>
  );
}
