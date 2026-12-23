// Public business listings only: no private phone numbers, no offer prices, no client data.
// Only names Aqeel approved belong in this file. Places and ratings: Google Maps, 23 Dec 2026.
// Ratings and offers are reviewed on the 1st and 15th of each month.
import type { ScopeId } from "./data";

export type ProviderGroup =
  | "survey"
  | "soil"
  | "build"
  | "supervise"
  | "tank"
  | "ac"
  | "smart"
  | "windows"
  | "doors"
  | "railing"
  | "garage"
  | "paint"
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
  /** One of our clients worked with them (Aqeel's word). Never name the client here. */
  tried?: boolean;
  /** A product brand, not a place to visit: only its name is shown. */
  brand?: boolean;
};

const brandName = (name: string): Provider => ({ name, place: "", does: "", brand: true });

export const mapsHref = (g: Listing) => `https://www.google.com/maps?cid=${g.cid}`;

export const providers: Record<Exclude<ProviderGroup, "build">, Provider[]> = {
  survey: [
    { name: "مكتب عبدالله العبدالمغني للمساحة", place: "الدمام، الإتصالات", does: "مساح", google: { rating: 3.9, reviews: 160, cid: "14117986866265467333" } },
  ],
  soil: [
    { name: "مختبر الإمارات لفحص التربة", place: "سيهات، الزهور", does: "اختبار تربة", google: { rating: 4.6, reviews: 66, cid: "12091867058704472965" } },
    { name: "مختبر إبراهيم الغامدي لمواد البناء", place: "الخبر، ابن سينا", does: "مهندس جيوتقني", google: { rating: 4.0, reviews: 4, cid: "408170852394016036" } },
    { name: "الكعبي لفحص التربة والمواد", place: "الدمام، الفردوس", does: "معدات مختبرات", google: { rating: 4.1, reviews: 40, cid: "11584651459772954167" } },
    { name: "الحوطي ستانجر", place: "الخبر، التعاون", does: "مختبر", google: { rating: 4.0, reviews: 183, cid: "12571976274655828017" } },
    { name: "ITIS مختبر التكامل التقني", place: "الدمام، الخالدية الجنوبية", does: "اختبار تربة", google: { rating: 5.0, reviews: 43, cid: "3565097858237090169" } },
  ],
  supervise: [
    { name: "شركة ديار الصفوة للاستشارات الهندسية", place: "الدمام، العنود", does: "مهندس استشاري", tried: true, google: { rating: 3.9, reviews: 14, cid: "6964070172650941067" } },
    { name: "شركة غيم موف للاستشارات الهندسية", place: "الدمام، العنود", does: "مهندس استشاري", tried: true, google: { rating: 4.6, reviews: 30, cid: "14289294545195893294" } },
    { name: "فدن للاستشارات الهندسية", place: "الدمام، طريق الملك فهد", does: "مهندس استشاري", tried: true, google: { rating: 4.3, reviews: 166, cid: "5667301378664219714" } },
  ],
  tank: [
    { name: "الوطني المهيدب لحلول المياه", place: "الدمام، المحمدية", does: "خزانات مياه", google: { rating: 4.1, reviews: 123, cid: "6488877124719069608" } },
    { name: "الزامل للخزانات", place: "الدمام", does: "تصنيع بلاستيك", google: { rating: 3.8, reviews: 56, cid: "13160243121068711743" }, offer: { text: "خصم 15% على خزانات 1000 إلى 4000 لتر في متجرهم", seen: "2026-12-22", source: "https://store.zamilco.com" } },
    { name: "مؤسسة الخزانات العالمية", place: "الدمام", does: "خزانات مياه", google: { rating: 4.4, reviews: 23, cid: "15725350746416156557" } },
  ],
  ac: [
    { name: "نجم التكييف للمقاولات", place: "الدمام، العنود", does: "مقاول تكييف", google: { rating: 4.9, reviews: 300, cid: "5044517677469697883" } },
    { name: "مؤسسة نطاق التكييف للمقاولات", place: "الدمام، شارع الملك فهد", does: "مقاول تكييف", google: { rating: 4.6, reviews: 18, cid: "17590967470764336202" } },
    { name: "مؤسسة ذرة أكسجين للتكييف", place: "الدمام، الخزان", does: "متجر تكييف", google: { rating: 4.2, reviews: 244, cid: "9875126443990685096" } },
  ],
  smart: [
    { name: "ديار للأنظمة الذكية", place: "الدمام، الشاطئ الشرقي", does: "أتمتة منازل", google: { rating: 5.0, reviews: 2, cid: "11789265380435380130" } },
    { name: "سمارتا", place: "الرياض", does: "أتمتة منازل", google: { rating: 4.8, reviews: 342, cid: "9091027980846187141" } },
  ],
  windows: [
    { name: "المعماري السعودية للنوافذ والأبواب", place: "الخبر، شارع الملك عبدالعزيز", does: "نوافذ وأبواب UPVC", google: { rating: 4.5, reviews: 44, cid: "15915271188620058347" } },
    { name: "مصنع أساس الواجهات للصناعة والألمنيوم", place: "الدمام، الخضرية", does: "نوافذ ألمنيوم", google: { rating: 4.6, reviews: 60, cid: "8331881926491316828" } },
    { name: "ألمنيوم أدما", place: "الدمام، شارع الخليج", does: "تركيب نوافذ", google: { rating: 4.7, reviews: 70, cid: "15425318188769537514" } },
    { name: "شركة سدرة الشتر", place: "سيهات، الرابية", does: "شتر وألمنيوم", google: { rating: 5.0, reviews: 132, cid: "14810953308697663958" } },
  ],
  doors: [
    { name: "هاي لاند لأبواب WPC وUPVC", place: "الدمام، غرناطة", does: "أبواب", google: { rating: 4.7, reviews: 309, cid: "18276736653870385091" } },
    { name: "نرجس الجزيرة لأبواب WPC", place: "الدمام، المزروعية", does: "أبواب", google: { rating: 4.5, reviews: 181, cid: "13783664353914293951" } },
    { name: "سعودي دورز للأبواب والنوافذ الخشبية", place: "الدمام، غرناطة", does: "أبواب ونوافذ خشب", google: { rating: 4.2, reviews: 132, cid: "17564083035363180893" } },
  ],
  railing: [
    { name: "زمكو لإكسسوارات الزجاج والدرابزين", place: "الدمام، الخضرية", does: "درابزين زجاج واستانلس", google: { rating: 4.4, reviews: 154, cid: "1062971811713864012" } },
    { name: "أندلسية الخليج", place: "سيهات، الكوثر", does: "درابزين زجاج", google: { rating: 5.0, reviews: 82, cid: "14879817645196806603" } },
    { name: "مصنع سعودي ستيل للصناعة", place: "سيهات، الغدير", does: "تشكيل معادن", google: { rating: 4.2, reviews: 68, cid: "8000209724760607314" } },
    { name: "Asmetal", place: "الخبر الشمالية", does: "استانلس وحديد وألمنيوم", google: { rating: 4.4, reviews: 22, cid: "11179362692459439686" } },
    { name: "مجاب لأعمال الزجاج والاستانلس ستيل", place: "الدمام، الخضرية", does: "زجاج واستانلس وحديد", google: { rating: 4.2, reviews: 21, cid: "2925656706095372872" } },
  ],
  garage: [
    { name: "مؤسسة بوابة داري للأبواب الأوتوماتيكية", place: "سيهات، الزهور", does: "مورد أبواب كراج", google: { rating: 4.4, reviews: 36, cid: "859040890253739630" } },
    { name: "مؤسسة الدعم الخليجي للأبواب الأوتوماتيكية", place: "الدمام، البادية", does: "صيانة أبواب كراج", google: { rating: 5.0, reviews: 108, cid: "4273778631522499231" } },
    { name: "أنظمتي للأبواب الأوتوماتيكية", place: "الدمام، شارع الملك عبدالعزيز", does: "أبواب كراج وأبواب أوتوماتيكية", google: { rating: 4.3, reviews: 12, cid: "2087634456441941444" } },
    { name: "شركة رندا للأبواب والنوافذ الأوتوماتيكية", place: "الدمام، الخضرية", does: "مورد أبواب", google: { rating: 4.1, reviews: 17, cid: "719323254184287979" } },
  ],
  paint: ["دهانات الجزيرة", "جوتن", "ناشونال", "كابارول", "أوسكار", "عسيب"].map(brandName),
  shade: [
    { name: "مؤسسة مظلة الشرق", place: "الدمام", does: "مورد مظلات", google: { rating: 4.8, reviews: 22, cid: "1012966094686478246" } },
    { name: "مدارات الشرقية للمظلات والبرجولات", place: "الدمام، الخضرية", does: "مظلات وبرجولات", google: { rating: 4.9, reviews: 157, cid: "5022382735015177545" } },
    { name: "عالم التفوق للمظلات والسواتر", place: "الدمام، الخضرية", does: "مورد مظلات", google: { rating: 5.0, reviews: 31, cid: "5959760648931858857" } },
  ],
  trees: [
    { name: "مشتل الوادي الأخضر", place: "القطيف، طريق الملك عبدالعزيز", does: "مشتل جملة", google: { rating: 4.8, reviews: 370, cid: "11052987108145826307" } },
    { name: "مشاتل الريان", place: "سيهات", does: "مشتل", google: { rating: 4.1, reviews: 327, cid: "8812817353439393139" } },
    { name: "نخلة الزراعية", place: "الدمام، المحمدية", does: "مشتل", google: { rating: 4.5, reviews: 124, cid: "10999938340190106252" } },
    { name: "القرية الخضراء للحدائق والري", place: "الدمام، الزهور", does: "مستلزمات حدائق", google: { rating: 4.3, reviews: 15, cid: "8565011703346141989" } },
  ],
  kitchen: [
    { name: "نادكو", place: "الخبر، مدينة العمال", does: "متجر مطابخ", google: { rating: 4.5, reviews: 184, cid: "2638518057622600411" } },
    { name: "مطابخ نانو", place: "الخبر الشمالية", does: "متجر مطابخ", google: { rating: 4.6, reviews: 238, cid: "14857179069635967169" } },
    { name: "فخامة المطابخ", place: "الخبر الشمالية", does: "متجر مطابخ", google: { rating: 4.9, reviews: 189, cid: "11579738209900312600" } },
    { name: "شيخ المطابخ", place: "الخبر، طريق الملك فهد", does: "متجر مطابخ", google: { rating: 4.7, reviews: 25, cid: "11810386080167529769" } },
  ],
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
  city?: "الدمام" | "الخبر";
  /** Scopes the contractor states. Anything missing shows as "ask them". */
  says: ScopeId[];
  google?: Listing;
  offer?: Offer;
  tried?: boolean;
  /** muqawil.org membership, to recheck that it is still active. Not shown. Missing = no confirmed match there. */
  id?: number;
};

export const contractors: Contractor[] = [
  { name: "شركة إبراهيم يوسف الجديدي", city: "الخبر", says: [], tried: true, google: { reviews: 0, cid: "9655948754923470239" } },
  { name: "حسين علي آل درويش للمقاولات", says: [], tried: true },
  { name: "جميل للمقاولات", says: [], tried: true },
  { name: "ديار وإعمار للمقاولات", city: "الدمام", says: ["materials"], id: 20001766, google: { rating: 4.8, reviews: 20, cid: "5452537482748820025" } },
  { name: "مؤسسة عبدالله حسين المطاوعة للمقاولات", city: "الدمام", says: ["materials", "finish"], id: 20019705, google: { rating: 1.0, reviews: 1, cid: "3418504104511998430" } },
  { name: "شركة روعة عالم التصميم للمقاولات", city: "الدمام", says: ["finish"], id: 20001556, google: { rating: 4.5, reviews: 46, cid: "1892829401453824331" } },
  { name: "شركة الأنهر للمقاولات", city: "الدمام", says: [], id: 20021104, google: { rating: 4.1, reviews: 25, cid: "14248158079203761283" } },
  { name: "شركة تلال الظهران للمقاولات", city: "الخبر", says: [], id: 20001848, google: { rating: 4.6, reviews: 15, cid: "3627653275845226064" } },
  { name: "شركة إعمار القمة للمقاولات", city: "الدمام", says: [], google: { rating: 5.0, reviews: 5, cid: "7070000480075212821" } },
  { name: "نايف الموسى للمقاولات", city: "الدمام", says: [], google: { rating: 5.0, reviews: 1, cid: "10060139938470268621" } },
  { name: "مؤسسة أيمن بن علي المؤمن للمقاولات", city: "الدمام", says: [], id: 20011118 },
];
