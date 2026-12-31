import type { Metadata } from "next";
import Link from "next/link";
import FactCount from "@/components/FactCount";
import FitWordmark from "@/components/FitWordmark";
import {
  BackToTop,
  KhobarClock,
  MagneticButtons,
} from "@/components/FooterLive";
import HeroStage from "@/components/HeroStage";
import MobileDock from "@/components/MobileDock";
import JourneyTeaser from "@/journey/JourneyTeaser";
import SplitTitle from "@/components/SplitTitle";
import Ticker from "@/components/Ticker";
import LatestPosts from "@/components/LatestPosts";
import PriceCalc from "@/components/PriceCalc";
import ProcessPath from "@/components/ProcessPath";
import ScrollRoot from "@/components/ScrollRoot";
import SiteNav from "@/components/SiteNav";
import SocialIcon from "@/components/SocialIcon";
import WorkReel from "@/components/WorkReel";
import { brand, closing, faq, nav, offer, register, story } from "@/content";
import { guideLive } from "@/guide-live";
import { homeJsonLd, jsonLdString } from "@/lib/seo";

// Only the home page names itself as the canonical address; other routes keep their own.
export const metadata: Metadata = { alternates: { canonical: "/" } };

const whatsapp = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(brand.whatsappText)}`;

function Arrow() {
  return (
    <svg className="btn-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M13 8H3M7.5 3.5 3 8l4.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      <ScrollRoot />
      <SiteNav />

      <main>
        <HeroStage />

        <section id="story" className="section story">
          <div className="wrap story-grid">
            <div className="story-word" data-reveal>
              <span className="story-latin" dir="ltr">
                {story.word}
              </span>
              <span className="story-gloss">{story.gloss}</span>
            </div>
            <div>
              <h2 className="section-title" data-reveal>
                <SplitTitle text={story.title} />
              </h2>
              <p className="lead" data-reveal>
                {story.body}
              </p>
              <dl className="facts">
                {story.facts.map((fact, i) => (
                  <div
                    key={fact.label}
                    data-reveal
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <dt className="tabular" dir="ltr">
                      <FactCount value={fact.value} delay={(i % 3) * 120} />
                    </dt>
                    <dd>{fact.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="wrap chapters">
            {story.chapters.map((c, i) => (
              <article
                key={c.kicker}
                data-reveal
                style={{ "--i": i } as React.CSSProperties}
              >
                <small>{c.kicker}</small>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </section>

        <Ticker />

        <WorkReel />

        <ProcessPath />

        <section id="register" className="section register">
          <div className="wrap faq-grid">
            <div data-reveal>
              <p className="eyebrow">{register.eyebrow}</p>
              <h2 className="section-title">
                <SplitTitle text={register.title} />
              </h2>
              <p className="lead">{register.lead}</p>
            </div>
            <div>
              {register.sheets.map((s, i) => (
                <details key={s.q} open={i === 0}>
                  <summary>{s.q}</summary>
                  <p>{s.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="wrap register-needs" data-reveal>
            <h3>{register.needTitle}</h3>
            <ul>
              {register.needs.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p>{register.permit}</p>
          </div>
        </section>

        <PriceCalc />

        {guideLive ? <JourneyTeaser /> : null}

        <LatestPosts />

        <section className="section offer">
          <div className="wrap offer-card" data-reveal>
            <div className="offer-figure">
              <span className="offer-value" dir="ltr">
                {offer.value}
              </span>
              <span className="muted">{offer.unit}</span>
            </div>
            <div>
              <p className="eyebrow">{offer.eyebrow}</p>
              <h2 className="section-title">
                <SplitTitle text={offer.title} />
              </h2>
              <p className="lead">{offer.text}</p>
              <a className="btn btn-primary" href="#calc">
                {offer.cta}
                <Arrow />
              </a>
            </div>
          </div>
        </section>

        <section id="faq" className="section faq">
          <div className="wrap faq-grid">
            <div data-reveal>
              <p className="eyebrow">{faq.eyebrow}</p>
              <h2 className="section-title">
                <SplitTitle text={faq.title} />
              </h2>
            </div>
            <div>
              {faq.items.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="closing">
        <div className="wrap">
          <div className="cta-band" data-reveal>
            <div className="cta-copy">
              <p className="eyebrow eyebrow-light">{closing.eyebrow}</p>
              <h2 className="closing-title">
                <SplitTitle text={closing.title} />
              </h2>
              <p className="closing-text">{closing.text}</p>
              <div className="actions">
                <a
                  className="btn btn-primary btn-lg"
                  data-magnetic
                  href={whatsapp}
                  target="_blank"
                  rel="noopener"
                >
                  {closing.whatsapp}
                  <Arrow />
                </a>
                <a
                  className="btn btn-ghost-light"
                  href={brand.calendly}
                  target="_blank"
                  rel="noopener"
                >
                  {closing.book}
                </a>
              </div>
            </div>
            <ol className="cta-steps">
              {closing.steps.map((step, i) => (
                <li
                  key={step}
                  data-reveal
                  style={{ "--i": i + 1 } as React.CSSProperties}
                >
                  <span className="tabular" dir="ltr">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="wrap foot-grid">
          <div className="foot-col foot-founder" data-reveal>
            <strong>{closing.founder}</strong>
            <span>{closing.founderRole}</span>
            <KhobarClock label={closing.clockLabel} />
          </div>
          <nav
            className="foot-col"
            aria-label={closing.sitemapTitle}
            data-reveal
            style={{ "--i": 1 } as React.CSSProperties}
          >
            <h3>{closing.sitemapTitle}</h3>
            {nav.links.map((l) => (
              <a key={l.href} className="ulink" href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div
            className="foot-col"
            data-reveal
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <h3>{closing.contactTitle}</h3>
            <a className="ulink" href={whatsapp} target="_blank" rel="noopener">
              <span dir="ltr">
                +
                {brand.whatsapp.replace(
                  /^(\d{3})(\d{2})(\d{3})(\d{4})$/,
                  "$1 $2 $3 $4",
                )}
              </span>
            </a>
            <a
              className="ulink"
              href={brand.calendly}
              target="_blank"
              rel="noopener"
            >
              Calendly
            </a>
          </div>
          <div
            className="foot-col"
            data-reveal
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <h3>{closing.socialTitle}</h3>
            {brand.socials.map((s) => (
              <a
                key={s.id}
                className="social"
                href={s.href}
                target="_blank"
                rel="noopener"
                aria-label={`${s.label} ${s.handle}، ${s.note}`}
              >
                <SocialIcon id={s.id} />
                <span className="social-text">
                  <strong>{s.label}</strong>
                  <small>{s.note}</small>
                  <small dir="ltr" className="social-handle">
                    {s.handle}
                  </small>
                </span>
              </a>
            ))}
          </div>
        </div>
        <div className="wrap closing-mark">
          <FitWordmark text={brand.nameLatin} />
        </div>
        <div className="wrap closing-foot">
          <span>© {brand.nameAr}</span>
          <span>{brand.tagline}</span>
          <Link href={nav.owners.href}>{nav.owners.label}</Link>
          <span dir="ltr">{brand.descriptor}</span>
          <BackToTop label={closing.top} />
        </div>
      </footer>
      <MagneticButtons />
      <MobileDock />
    </>
  );
}
