import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guideLive } from "@/guide-live";
import Journey from "@/journey/Journey";
import "@/journey/journey.css";

const title = "من الأرض لين تسكن | دليل بناء الفيلا في الشرقية";
const description =
  "16 مرحلة من الرفع المساحي وتقرير التربة واختيار المقاول والمهندس المشرف، إلى الخزان والتكييف والسمارت هوم والنوافذ والأبواب وهاندريل الدرج والكراج والدهان والمظلة والأشجار والمطبخ والأثاث: وش تسأل قبل ما تدفع، ومين تكلّم في الشرقية.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, locale: "ar_SA", type: "website" },
};

export default function Page() {
  if (!guideLive) notFound();
  return <Journey />;
}
