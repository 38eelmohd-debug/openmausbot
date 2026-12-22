"use client";

import { useSyncExternalStore } from "react";
import { page } from "./data";
import type { Offer } from "./providers";

type Row = {
  name: string;
  place: string;
  does: string;
  href: string;
  link?: string;
  offer?: Offer;
  pending?: boolean;
};

const still = () => () => {};
const DAY = 86_400_000;
/** An offer with no end date drops off if a review round (every two weeks) was missed. */
const STALE = 17 * DAY;

export function isLive(offer: Offer, today: string) {
  if (!today) return false;
  if (offer.until) return today <= offer.until;
  return Date.parse(today) - Date.parse(offer.seen) <= STALE;
}

const dateAr = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-u-ca-gregory-nu-latn", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

export default function People({ items }: { items: Row[] }) {
  // The page is prerendered, so the date is only known in the browser.
  const today = useSyncExternalStore(
    still,
    () => new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10),
    () => "",
  );
  return (
    <ul className="people">
      {items.map((p) => (
        <li key={p.name}>
          <a href={p.href} target="_blank" rel="noopener">
            <strong>{p.name}</strong>
            <span>{p.place}</span>
            <span>{p.does}</span>
            {p.link ? <small>{p.link}</small> : null}
          </a>
          {p.pending ? <span className="pending">{page.pendingTag}</span> : null}
          {p.offer && isLive(p.offer, today) ? (
            <a className="offer" href={p.offer.href} target="_blank" rel="noopener">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 1.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8z" />
              </svg>
              <span>
                <b>{page.offerTag}:</b> {p.offer.text}
                {p.offer.until ? ` (${page.offerUntil} ${dateAr(p.offer.until)})` : ""}
              </span>
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
