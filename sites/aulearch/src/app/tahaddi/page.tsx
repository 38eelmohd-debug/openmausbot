import type { Metadata } from "next";
import RegionGame from "@/game/RegionGame";
import "@/game/game.css";

const title = "أي منطقة تعرف عمارتها؟ | تحدي مناطق المملكة";
const description =
  "تابعت العاصوف وشارع الأعشى؟ تحدَّ أحد راس براس في عمارة السعودية: الحوي والدروازة والروشان والأبراج. كل نقطة تنكتب باسم ديرتك.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images: ["/og-tahaddi.png"], locale: "ar_SA", type: "website" },
  twitter: { card: "summary_large_image", title, description, images: ["/og-tahaddi.png"] },
};

export default function Page() {
  return <RegionGame />;
}
