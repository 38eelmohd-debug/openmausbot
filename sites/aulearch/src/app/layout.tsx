import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const latin = Cormorant_Garamond({
  variable: "--font-latin",
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "أوليه أرتش | تصميم فلل أونلاين من الخبر",
  description:
    "أوليه أرتش، استوديو تصميم فلل أونلاين من الخبر. مخططات كاملة وواجهات ثلاثية الأبعاد ومتابعة الرخصة، وأنت في بيتك.",
};

export const viewport: Viewport = { themeColor: "#fbf9f5" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable}`}>
      <head>
        {/* Reveal targets hide only once script runs, so the page reads without JavaScript. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
