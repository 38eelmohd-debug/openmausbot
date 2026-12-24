import type { Metadata } from "next";
import { copy } from "@/villa/copy";
import "@/villa/villa.css";

export const metadata: Metadata = {
  title: `${copy.title} | أوليه أرتش`,
  robots: { index: false, follow: false },
};

export default function Layout({ children }: LayoutProps<"/villa">) {
  return <div className="vl">{children}</div>;
}
