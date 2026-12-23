"use client";

import { useSyncExternalStore } from "react";
import { brand } from "@/content";
import { page } from "./data";
import { mapsHref, type Listing, type Offer } from "./providers";

type Row = {
  name: string;
  place?: string;
  does: string;
  google?: Listing;
  offer?: Offer;
  tried?: boolean;
  brand?: boolean;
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

const rated = (g?: Listing) =>
  !g ? page.notOnMaps
  : g.rating ? `${page.rating} ${g.rating.toFixed(1)} ${page.ratingOf} (${g.reviews.toLocaleString("en-US")})`
  : page.noRating;

/** Google Maps is the only place a name links to. */
function Entry({ google, children }: { google?: Listing; children: React.ReactNode }) {
  return google ? (
    <a className="entry" href={mapsHref(google)} target="_blank" rel="noopener">
      {children}
    </a>
  ) : (
    <div className="entry">{children}</div>
  );
}

export default function People({ items }: { items: Row[] }) {
  // The page is prerendered, so the date is only known in the browser.
  const today = useSyncExternalStore(
    still,
    () => new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10),
    () => "",
  );
  return (
    <>
      <ul className="people">
        {items.map((p) => (
          <li key={p.name}>
            <Entry google={p.google}>
              <strong>{p.name}</strong>
              {p.place ? <span>{p.place}</span> : null}
              {p.does ? <span>{p.does}</span> : null}
              {p.brand ? null : <small>{rated(p.google)}</small>}
            </Entry>
            {p.tried ? (
              <p className="tried">
                <b className="stamp">{page.tried}</b>
                <a
                  className="tlink"
                  href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(page.triedText(p.name))}`}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${page.triedAsk}: ${p.name}`}
                >
                  {page.triedAsk}
                </a>
              </p>
            ) : null}
            {p.offer && isLive(p.offer, today) ? (
              <p className="offer">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 1.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8z" />
                </svg>
                <span>
                  <b>{page.offerTag}:</b> {p.offer.text}
                  {p.offer.until ? ` (${page.offerUntil} ${dateAr(p.offer.until)})` : ""}
                </span>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {items.some((p) => p.tried) ? <p className="quiet">{page.triedNote}</p> : null}
    </>
  );
}
