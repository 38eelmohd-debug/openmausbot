import type { Metadata } from "next";
import ExpertGame from "@/game/ExpertGame";
import "@/game/game.css";

const title = "عندك خبير؟ | اختبار المقبل على البنيان";
const description =
  "عشرة أسئلة بسيطة عن الأرض والرخصة والهيكل والعزل. حدد مستواك في البنيان قبل ما تبدأ.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images: ["/og-khabeer.png"], locale: "ar_SA", type: "website" },
  twitter: { card: "summary_large_image", title, description, images: ["/og-khabeer.png"] },
};

export default function Page() {
  return <ExpertGame />;
}
