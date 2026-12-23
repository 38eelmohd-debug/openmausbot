// Public business listings only: no private phone numbers, no offer prices, no client data.
// Only names Aqeel approved belong in this file. Places and ratings: Google Maps, 23 Dec 2026.
// Ratings and offers are reviewed on the 1st and 15th of each month.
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

/** `until` is the last day it runs; `seen` is the day we read it at `source`, which is kept for rechecking and never linked. */
export type Offer = { text: string; until?: string; seen: string; source: string };

/** What Google Maps shows for the place. A chain uses its branch with the most reviews. */
export type Listing = { rating?: number; reviews: number; cid: string };

export type Provider = {
  name: string;
  place: string;
  does: string;
  google?: Listing;
  offer?: Offer;
  /** Still waiting for Aqeel's answer. Never committed: only the private preview sets it. */
  pending?: boolean;
};

export const mapsHref = (g: Listing) => `https://www.google.com/maps?cid=${g.cid}`;

export const providers: Record<Exclude<ProviderGroup, "build">, Provider[]> = {
  survey: [
    { name: "مكتب عبدالله العبدالمغني للمساحة", place: "الدمام، الإتصالات", does: "مساح", google: { rating: 3.9, reviews: 160, cid: "14117986866265467333" } },
  ],
  soil: [
    { name: "الكعبي لفحص التربة والمواد", place: "الدمام، الفردوس", does: "معدات مختبرات", google: { rating: 4.1, reviews: 40, cid: "11584651459772954167" } },
  ],
  tank: [
    { name: "الوطني المهيدب لحلول المياه", place: "الدمام، المحمدية", does: "خزانات مياه", google: { rating: 4.1, reviews: 123, cid: "6488877124719069608" } },
    { name: "الزامل للخزانات", place: "الدمام", does: "تصنيع بلاستيك", google: { rating: 3.8, reviews: 56, cid: "13160243121068711743" }, offer: { text: "خصم 15% على خزانات 1000 إلى 4000 لتر في متجرهم", seen: "2026-12-22", source: "https://store.zamilco.com" } },
    { name: "مؤسسة الخزانات العالمية", place: "الدمام", does: "خزانات مياه", google: { rating: 4.4, reviews: 23, cid: "15725350746416156557" } },
  ],
  ac: [],
  smart: [],
  shade: [],
  trees: [],
  kitchen: [],
  furniture: [
    { name: "ايكيا الظهران", place: "الظهران", does: "متجر أثاث", google: { rating: 4.3, reviews: 26209, cid: "5743512383503918433" }, offer: { text: "خصم 20% إلى 70% على منتجات مختارة", until: "2027-02-07", seen: "2026-12-22", source: "https://ikea.com/sa/ar/campaigns/new-year-offers-pub3b565660" } },
    { name: "أبيات", place: "الظهران", does: "متجر أثاث", google: { rating: 4.0, reviews: 8848, cid: "4747730424068180225" }, offer: { text: "كاش باك 15% على المطابخ، و15% إلى 25% على أبواب ونوافذ الألمنيوم", until: "2026-12-31", seen: "2026-12-22", source: "https://3rooodnews.net/907262" } },
    { name: "دايز للأثاث", place: "الخبر، الروابي", does: "متجر أثاث", google: { rating: 4.5, reviews: 1206, cid: "14510394477457176716" } },
    { name: "بيت الأنصاري", place: "الخبر، الراكة الجنوبية", does: "متجر أثاث", google: { rating: 4.1, reviews: 308, cid: "2271809958483553275" } },
    { name: "ذي فاكتوري للأثاث", place: "الخبر الجنوبية", does: "متجر كنب", google: { rating: 4.1, reviews: 707, cid: "873935999931088320" }, offer: { text: "تخفيضات نهاية السنة لين 70%، لفترة محدودة", seen: "2026-12-22", source: "https://3rooodnews.net/909635" } },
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
  google?: Listing;
  offer?: Offer;
  pending?: boolean;
  /** muqawil.org membership, to recheck that it is still active. Not shown. */
  id: number;
};

export const contractors: Contractor[] = [
  { name: "ديار وإعمار للمقاولات", city: "الدمام", says: ["materials"], id: 20001766, google: { rating: 4.8, reviews: 20, cid: "5452537482748820025" } },
  { name: "مؤسسة عبدالله حسين المطاوعة للمقاولات", city: "الدمام", says: ["materials", "finish"], id: 20019705, google: { rating: 1.0, reviews: 1, cid: "3418504104511998430" } },
];
