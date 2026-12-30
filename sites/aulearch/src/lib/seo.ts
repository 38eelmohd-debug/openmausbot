import { brand, faq } from "@/content";

// The address search engines and share cards should point to. On Vercel this is the production
// domain (it follows a custom domain once one is added); elsewhere it falls back to the live site.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://aulearch.vercel.app";

export const SITE_TITLE = "أوليه أرتش | استوديو معماري من الخبر إلى كل السعودية";
export const SITE_DESCRIPTION =
  "أوليه أرتش، استوديو معماري من الخبر إلى كل السعودية. مخططات كاملة وواجهات ثلاثية الأبعاد ومتابعة الرخصة، وأنت في بيتك.";
export const OG_IMAGE = "/og-home.jpg";

/** Structured data for the home page: who the studio is, where it works, and the questions on the page. */
export function homeJsonLd() {
  const studioId = `${SITE_URL}/#studio`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: brand.nameAr,
        alternateName: ["Aulē Arch", "AuleArch"],
        inLanguage: "ar",
        publisher: { "@id": studioId },
      },
      {
        "@type": "ProfessionalService",
        "@id": studioId,
        name: brand.nameAr,
        alternateName: ["Aulē Arch", "AuleArch"],
        description: SITE_DESCRIPTION,
        url: SITE_URL,
        image: `${SITE_URL}${OG_IMAGE}`,
        telephone: `+${brand.whatsapp}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "الخبر",
          addressRegion: "المنطقة الشرقية",
          addressCountry: "SA",
        },
        areaServed: { "@type": "Country", name: "السعودية" },
        founder: { "@type": "Person", name: "عقيل الناصر", jobTitle: "معماري ومخطط عمراني" },
        knowsAbout: ["تصميم الفلل", "مخططات معمارية", "واجهات ثلاثية الأبعاد", "مخططات تنفيذية", "رخصة البناء"],
        sameAs: brand.socials.map((s) => s.href),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: faq.items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so text can't close the tag. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
