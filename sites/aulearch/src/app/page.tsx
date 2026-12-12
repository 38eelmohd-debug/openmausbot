import FitWordmark from "@/components/FitWordmark";
import HeroStage from "@/components/HeroStage";
import ProcessPath from "@/components/ProcessPath";
import ScrollRoot from "@/components/ScrollRoot";
import WorkReel from "@/components/WorkReel";
import { brand, closing, faq, nav, offer, story } from "@/content";

const whatsapp = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(brand.whatsappText)}`;

export default function Home() {
  return (
    <>
      <ScrollRoot />
      <header className="nav">
        <div className="wrap nav-row">
          <a href="#top" className="lockup" aria-label={`${brand.nameAr}، الصفحة الرئيسية`}>
            <span className="lockup-latin" dir="ltr">
              {brand.nameLatin}
            </span>
            <span className="lockup-ar">{brand.nameAr}</span>
          </a>
          <nav aria-label="أقسام الصفحة" className="nav-links">
            {nav.links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <a className="btn btn-primary btn-sm nav-cta" href={brand.calendly} target="_blank" rel="noopener">
        {nav.cta}
      </a>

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
                {story.title}
              </h2>
              <p className="lead" data-reveal>
                {story.body}
              </p>
              <dl className="facts">
                {story.facts.map((fact, i) => (
                  <div key={fact.label} data-reveal style={{ "--i": i } as React.CSSProperties}>
                    <dt className="tabular" dir="ltr">
                      {fact.value}
                    </dt>
                    <dd>{fact.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="wrap chapters">
            {story.chapters.map((c, i) => (
              <article key={c.kicker} data-reveal style={{ "--i": i } as React.CSSProperties}>
                <small>{c.kicker}</small>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </section>

        <WorkReel />

        <ProcessPath />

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
              <h2 className="section-title">{offer.title}</h2>
              <p className="lead">{offer.text}</p>
              <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noopener">
                {offer.cta}
              </a>
            </div>
          </div>
        </section>

        <section id="faq" className="section faq">
          <div className="wrap faq-grid">
            <div data-reveal>
              <p className="eyebrow">{faq.eyebrow}</p>
              <h2 className="section-title">{faq.title}</h2>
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
        <div className="wrap closing-grid">
          <div data-reveal>
            <h2 className="closing-title">{closing.title}</h2>
            <p className="closing-text">{closing.text}</p>
            <div className="actions">
              <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noopener">
                {closing.whatsapp}
              </a>
              <a className="btn btn-ghost-light" href={brand.calendly} target="_blank" rel="noopener">
                {closing.book}
              </a>
            </div>
          </div>
          <div className="closing-meta" data-reveal>
            <p>
              <strong>{closing.founder}</strong>
              <span>{closing.founderRole}</span>
            </p>
            <ul className="socials">
              {brand.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener">
                    <span>{s.label}</span>
                    <span dir="ltr">{s.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap closing-mark">
          <FitWordmark text={brand.nameLatin} />
        </div>
        <div className="wrap closing-foot">
          <span>
            © {brand.nameAr}
          </span>
          <span>{brand.tagline}</span>
          <span dir="ltr">{brand.descriptor}</span>
        </div>
      </footer>
    </>
  );
}
