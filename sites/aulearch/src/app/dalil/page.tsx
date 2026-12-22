import type { Metadata } from "next";
import Journey from "@/journey/Journey";
import "@/journey/journey.css";

const title = "من الأرض لين تسكن | دليل بناء الفيلا في الشرقية";
const description =
  "عشر مراحل من الرفع المساحي وتقرير التربة واختيار المقاول، إلى الخزان والتكييف والسمارت هوم والمظلة والأشجار والمطبخ والأثاث: وش تسأل قبل ما تدفع، ومين تكلّم في الشرقية.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, locale: "ar_SA", type: "website" },
};

export default function Page() {
  return <Journey />;
}
