import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "أوليه أرتش | استوديو معماري من الخبر إلى كل السعودية",
  description:
    "أوليه أرتش، استوديو معماري من الخبر إلى كل السعودية. مخططات كاملة وواجهات ثلاثية الأبعاد ومتابعة الرخصة، وأنت في بيتك.",
};

export const viewport: Viewport = { themeColor: "#efefef" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={arabic.variable}>
      <head>
        {/* Reveal targets hide only once script runs, so the page reads without JavaScript. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
