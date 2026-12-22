// Public business listings only: no private phone numbers, no offer prices, no client data.
// Only names Aqeel approved belong in this file. Checked 22 Dec 2026.
// Offers are reviewed on the 1st and 15th of each month.
import type { ScopeId } from "./data";

export type ProviderGroup =
  | "survey"
  | "soil"
  | "build"
  | "tank"
  | "ac"
  | "smart"
  | "shade"
  | "trees"
  | "kitchen"
  | "furniture";

/** `until` is the last day it runs; `seen` is the day we read it at the source. */
export type Offer = { text: string; until?: string; seen: string; href: string };

export type Provider = {
  name: string;
  place: string;
  does: string;
  href: string;
  offer?: Offer;
  /** Still waiting for Aqeel's answer. Never committed: only the private preview sets it. */
  pending?: boolean;
};

const map = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const providers: Record<Exclude<ProviderGroup, "build">, Provider[]> = {
  survey: [
    { name: "مكتب عبدالله العبدالمغني للمساحة", place: "الدمام", does: "رفع مساحي ومناسيب وتثبيت حدود", href: "https://asamso.com" },
  ],
  soil: [
    { name: "الكعبي لفحص التربة والمواد", place: "الدمام، الفردوس", does: "فحص تربة ومواد وجيوفيزياء", href: "https://kaabi.com" },
  ],
  tank: [
    { name: "الوطني المهيدب لحلول المياه", place: "الدمام", does: "خزانات ومضخات وسخانات", href: "https://www.mnt-sa.com" },
    { name: "الزامل للخزانات", place: "الدمام", does: "بولي إيثيلين للسطح وتحت الأرض", href: "https://store.zamilco.com", offer: { text: "خصم 15% على خزانات 1000 إلى 4000 لتر في متجرهم", seen: "2026-12-22", href: "https://store.zamilco.com" } },
    { name: "مؤسسة الخزانات العالمية", place: "الدمام", does: "بولي إيثيلين وفايبرجلاس أرضي", href: "https://www.sfpwt.com" },
  ],
  ac: [],
  smart: [],
  shade: [],
  trees: [],
  kitchen: [],
  furniture: [
    { name: "ايكيا الظهران", place: "الظهران", does: "أثاث وتخزين ومطابخ", href: "https://www.ikea.com/sa/en/stores/dhahran/", offer: { text: "خصم 20% إلى 70% على منتجات مختارة", until: "2027-02-07", seen: "2026-12-22", href: "https://ikea.com/sa/ar/campaigns/new-year-offers-pub3b565660" } },
    { name: "أبيات", place: "الظهران", does: "أثاث وأدوات صحية وإنارة", href: map("أبيات الظهران"), offer: { text: "كاش باك 15% على المطابخ، و15% إلى 25% على أبواب ونوافذ الألمنيوم", until: "2026-12-31", seen: "2026-12-22", href: "https://3rooodnews.net/907262" } },
    { name: "دايز للأثاث", place: "الخبر", does: "غرف نوم وجلسات", href: map("دايز للاثاث الخبر") },
    { name: "بيت الأنصاري", place: "الخبر", does: "جلسات وغرف طعام", href: map("بيت الأنصاري الخبر") },
    { name: "ذي فاكتوري للأثاث", place: "الخبر", does: "كنب وجلسات", href: map("ذي فاكتوري للأثاث الخبر"), offer: { text: "تخفيضات نهاية السنة لين 70%، لفترة محدودة", seen: "2026-12-22", href: "https://3rooodnews.net/909635" } },
  ],
};

export type Contractor = {
  name: string;
  city: "الدمام" | "الخبر";
  /** Scopes the contractor states. Anything missing shows as "ask them". */
  says: ScopeId[];
  /** Says it does shell work without saying who supplies the materials. */
  shellOpen?: boolean;
  sakani?: boolean;
  offer?: Offer;
  pending?: boolean;
  id: number;
};

export const contractors: Contractor[] = [
  { name: "ديار وإعمار للمقاولات", city: "الدمام", says: ["materials"], id: 20001766 },
  { name: "مؤسسة عبدالله حسين المطاوعة للمقاولات", city: "الدمام", says: ["materials", "finish"], id: 20019705 },
];

export const recordHref = (id: number) => `https://muqawil.org/ar/contractors/${id}/143`;
