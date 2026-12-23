import type { Metadata } from "next";
import Rate from "@/tajruba/Rate";
import { copy } from "@/tajruba/copy";
import "@/tajruba/rate.css";

// Shared by link with our clients only, so it stays out of search and out of the menu.
export const metadata: Metadata = {
  title: `${copy.title} | أوليه أرتش`,
  description: copy.lead,
  robots: { index: false, follow: false },
  openGraph: { title: copy.title, description: copy.lead, locale: "ar_SA", type: "website" },
};

export default function Page() {
  return <Rate />;
}
