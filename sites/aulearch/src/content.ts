import { guideLive } from "./guide-live";

// Every word on the page lives here, so a copy change is one file.
// Source of truth for facts: the studio's live Apps Script site and its "AuleArch — الموقع والتسعير" sheet
// (Portfolio + Settings tabs). Nothing here is invented; anything to confirm is marked TODO.

export const brand = {
  nameAr: "أوليه أرتش",
  nameLatin: "Aulē",
  descriptor: "Architectural Design",
  tagline: "شريكك في رحلة التصميم، من الخبر إلى كل السعودية",
  whatsapp: "966582849517",
  whatsappText: "السلام عليكم، أبغى عرض سعر لتصميم فيلتي",
  calendly: "https://calendly.com/aulearch/1",
  socials: [
    {
      id: "instagram",
      label: "إنستقرام",
      href: "https://instagram.com/aulearch",
      handle: "@aulearch",
      note: "صور مشاريعنا وتصاميم الفلل",
    },
    {
      id: "tiktok",
      label: "تيك توك",
      href: "https://www.tiktok.com/@aule_arch",
      handle: "@aule_arch",
      note: "جولات فيديو داخل التصاميم",
    },
    {
      id: "x",
      label: "إكس",
      href: "https://x.com/AuleArch",
      handle: "@AuleArch",
      note: "نصائح وأخبار عن تصميم البيت",
    },
  ],
};

export const nav = {
  links: [
    { href: "#story", label: "الفكرة" },
    { href: "#work", label: "مشاريعنا" },
    { href: "#process", label: "وش تستلم" },
    { href: "#calc", label: "احسب السعر" },
    ...(guideLive ? [{ href: "#journey", label: "دليل البناء" }] : []),
    { href: "#faq", label: "أسئلة" },
  ],
  cta: "احجز اجتماعك الأول",
  owners: { href: "/villa", label: "بوابة شركائنا في رحلة التصميم" },
  menu: "القائمة",
  close: "إغلاق القائمة",
  menuTitle: "تنقّل في الصفحة",
  home: "البداية",
};

export const hero = {
  eyebrow: "استوديو معماري",
  title: "فيلتك من أول فكرة حتى الرخصة، وأنت في بيتك",
  // Second beat, after the courtyard has opened.
  resolveLead: "بيتك يبدأ من",
  resolveWord: "فنائه",
  sub: "تجلس معنا أونلاين، نرسم معك كل زاوية، ونسلّمك مخططات كاملة وواجهات ثلاثية الأبعاد، ونتابع رخصتك مع مكتب معتمد.",
  primary: "احجز اجتماعك الأول",
  secondary: "شوف مشاريعنا",
  caption: "تصور ثلاثي الأبعاد، فيلا الظِّل في الدمام",
  scrollHint: "مرّر لتفتح الفناء",
  coords: "26.28° N · 50.21° E",
};

export const story = {
  word: "aulē",
  gloss: "αὐλή، باليونانية: الفناء المكشوف، قلب البيت",
  title: "البيت الخليجي يبدأ من فنائه، واحنا نبدأ من اللي تبغاه أنت",
  body: "أوليه أرتش استوديو معماري يقوده م. عقيل الناصر، معماري ومخطط عمراني من المنطقة الشرقية. تجتمع مع المعماري نفسه أونلاين، وكل تخصص يصممه مهندس معتمد في الهيئة السعودية للمهندسين، ومعهم مكتب معتمد لإصدار الرخصة.",
  facts: [
    // Only attraction facts here; contract terms live in the process section.
    // Per Aqeel (Dec 31): 8 projects = 4 built/under construction,
    // 2 farms with full drawings, 2 at concept stage only.
    { value: "8", label: "مشاريع صمّمناها" },
    { value: "6", label: "مشاريع مخططاتها مكتملة" },
    { value: "4", label: "مشاريع تحت الإنشاء" },
    // 290 completed Calendly bookings since Jun 2023, ~218 h, rounded down.
    { value: "+200", label: "ساعة اجتماعات مع عملائنا" },
  ],
  chapters: [
    {
      kicker: "الأصل",
      title: "Aulē",
      text: "كلمة يونانية قديمة للفناء المكشوف المرتبط بالبيت: تنفتح عليه الغرف، ويدخل منه الضوء والهواء، وتبقى حياة الأسرة بعيدة عن عين الشارع.",
    },
    {
      kicker: "الذاكرة",
      title: "الحوي",
      text: "في البيت السعودي التقليدي، من الأحساء إلى نجد، يُسمّى الفناء المكشوف وسط الدار «الحوي»: رئة البيت اللي تمر فيها الحياة كلها، من جلسة الصباح إلى أحاديث المساء.",
    },
    {
      kicker: "اليوم",
      title: "فلسفتنا",
      text: "ما نكرر التراث قالبًا شكليًا. نستلهم روح الفناء عشان نصمم فلل حديثة تتنفس بالضوء الطبيعي، وتوازن بين الانفتاح والخصوصية.",
    },
  ],
};

// focus: CSS object-position for full-bleed crops (defaults to centre).
export type Frame = { src: string; alt: string; w: number; h: number; focus?: string };
export type Project = { code: string; title: string; place: string; style: string; desc: string; frames: Frame[] };

const f = (name: string, alt: string, w: number, h: number, focus?: string): Frame => ({
  src: `/projects/${name}`,
  alt,
  w,
  h,
  focus,
});

// Order and "two best renders per project" set by Aqeel on 31 Dec 2026; on 1 Jan 2027 he asked to keep the Khafji
// villa, to say that projects 1 and 3 follow the East Coast identity, and gave Ajyal, Dhahran for projects 2 and 3.
// Public titles: names Aqeel approved on 1 Jan 2027 (the city stays in the place line), never the client's name.
// Sources (Drive, 38eelmohd): Dammam travertine villa = AU-25007 renders; Dhahran villa = AU-24006 "Elevation 002";
// Ajyal villa (Dhahran) = AU-24004 presentation PDF (embedded renders are 1364 px wide, no larger copy found);
// chalet = AU-26012 chalets-01; second chalet = renders Aqeel sent in the chat on 1 Jan 2027 (1280 px).
// Aqeel, 1 Jan 2027: the second chalet is in the same place as the first (shown as Al-Ahsa); the small "AQARCH" mark
// on its renders is the studio's name before AuleArch.
export const projects: Project[] = [
  {
    code: "A-01",
    title: "فيلا الظِّل",
    place: "الدمام",
    style: "هوية الساحل الشرقي، حجر ترافرتين وشاشة مثقّبة",
    desc: "تصميم على هوية الساحل الشرقي: واجهة من حجر الترافرتين مع شاشة مثقّبة تعطي خصوصية للأدوار العلوية، وإضاءة مخفية تبرز الكتل في الليل.",
    frames: [
      f("04-dammam-entrance", "مدخل فيلا الظِّل في الدمام: الشاشة المثقّبة فوق الجلسة الخارجية", 1100, 1100),
      f("06-dammam-front", "الواجهة الأمامية لفيلا الظِّل في ضوء النهار", 1600, 1600),
    ],
  },
  {
    code: "A-02",
    title: "فيلا الوَقار",
    place: "حي أجيال، الظهران",
    style: "نيوكلاسيك",
    desc: "واجهة نيوكلاسيك متناظرة بأعمدة وكرانيش هادئة، وفتحات طويلة تدخل الضوء الطبيعي للمجالس.",
    frames: [
      f("10-dhahran-front", "الواجهة الأمامية المتناظرة لفيلا الوَقار في الظهران وقت المغرب", 1600, 960),
      f("11-dhahran-side", "واجهة جانبية لفيلا الوَقار بإضاءة الكرانيش", 1600, 960),
    ],
  },
  {
    code: "A-03",
    title: "فيلا الأصيل",
    place: "حي أجيال، الظهران",
    style: "هوية الساحل الشرقي، حجر طبيعي وخشب",
    desc: "تصميم على هوية الساحل الشرقي: واجهة من الحجر الطبيعي تتوسطها نافذة مقوّسة بإطار خشبي، بخطوط معاصرة وإضاءة دافئة على السور والمداخل.",
    frames: [
      f("30-ajyal-dusk", "فيلا الأصيل وقت المغرب: النافذة المقوّسة مضاءة فوق المدخل والسور الحجري", 1364, 768),
      f("31-ajyal-day", "منظور جانبي لفيلا الأصيل في النهار يبيّن الحجر والخشب والكتل", 1364, 768),
    ],
  },
  {
    code: "A-04",
    title: "فيلا السَّنا",
    place: "الخفجي",
    style: "نيوكلاسيك، إضاءة خطية",
    desc: "واجهة بيضاء بإطارات بارزة حول النوافذ، وإضاءة خطية تحدد الكتل بعد المغرب.",
    frames: [
      f("14-khafji-night", "فيلا السَّنا في الخفجي بعد المغرب بإضاءة خطية حول الكتل", 1600, 1230),
      f("02-khafji", "زاوية لفيلا السَّنا بإطارات النوافذ البارزة", 1100, 772),
    ],
  },
  {
    code: "A-05",
    title: "شاليه الواحة",
    place: "الأحساء",
    style: "دور أرضي، فناء بالنخيل والمسبح",
    desc: "مبنى من دور واحد يلتف حول فناء مفتوح فيه المسبح والنخيل، ومظلات للجلسات الخارجية، وسور بإضاءة خطية على الشارع.",
    frames: [
      f("23-chalet-path", "ممر المدخل بين النخيل حتى واجهة شاليه الواحة", 1600, 961, "55% 60%"),
      f("20-chalet-courtyard", "شاليه الواحة يلتف حول الفناء: نخيل مضاء من تحت، ومظلة الجلسة الخارجية", 1600, 961, "50% 60%"),
    ],
  },
  {
    code: "A-06",
    title: "شاليه السَّمَر",
    place: "الأحساء",
    style: "دور أرضي، مسبح ومظلة دائرية",
    desc: "شاليه من دور واحد بواجهات زجاجية على الحديقة، حوله مسبح ونافورة ومظلة دائرية فوق جلسة نار غاطسة، وسور بشرائح خشب وإضاءة جدارية.",
    frames: [
      f("40-chalet2-house", "واجهة شاليه السَّمَر الزجاجية على النافورة والحديقة وقت المغرب", 1280, 636, "50% 55%"),
      f("41-chalet2-firepit", "جلسة النار الغاطسة تحت المظلة الدائرية في شاليه السَّمَر", 1280, 720, "50% 60%"),
    ],
  },
];

export const work = {
  eyebrow: "مشاريعنا",
  title: "مشاريع صمّمناها في الشرقية",
  note: "كل الصور تصور ثلاثي الأبعاد من مشاريع حقيقية سلّمناها لأصحابها.",
  lead: "فلل وشاليهات صمّمناها لأصحابها. مرّر وشوف كل مشروع يفتح قدامك.",
  indexLabel: "المشاريع",
  like: "عجبني",
  liked: "عجبك",
  tag: "تصور ثلاثي الأبعاد",
};

export const process = {
  eyebrow: "وش تستلم",
  title: "من أول اجتماع إلى الرخصة",
  lead: "عقد واحد، سعر واضح قبل أول اجتماع، وعدد اجتماعات مكتوب في العقد. فتعرف متى يخلص التصميم بدل ما يمتد شهور.",
  // Contract terms, moved here from the story facts at Aqeel's ask (Dec 31).
  facts: [
    { value: "20", label: "اجتماع أونلاين في العقد" },
    { value: "45", label: "يوم عمل للمخططات التنفيذية" },
  ],
  steps: [
    { when: "الأسبوع الأول", title: "اجتماع المتطلبات", text: "نسمع منك: كم غرفة، وش تحب، وكم ميزانيتك. وتحجز الموعد بنفسك من التقويم." },
    { when: "خلال 10 أيام عمل", title: "الفكرة والمساقط", text: "يوصلك المسقط الأرضي، وبعده باقي الأدوار." },
    { when: "جولتين تعديل", title: "الواجهات والمناظير", text: "تشوف فيلتك قبل ما تنبني، وتعدّل عليها." },
    { when: "45 يوم عمل", title: "المخططات التنفيذية", text: "معماري، إنشائي، كهرباء، تكييف، صحي، وكفاءة طاقة. كل التخصصات جاهزة من تاريخ اعتمادك للتصميم." },
    { when: "الباقة المتكاملة", title: "الرخصة", text: "نتابعها مع مكتب معتمد حتى تستلمها، ونتعامل مع ملاحظات البلدية عنك." },
  ],
};

export const register = {
  eyebrow: "سجل اللوحات",
  title: "كل لوحة تستلمها، مكتوبة من البداية",
  lead: "القائمة مأخوذة من مخططات سلّمناها لفلل سابقة. عدد اللوحات يختلف من فيلا لفيلا.",
  sheets: [
    { q: "المعمارية", a: "جدول المساحات والموقع العام، مساقط كل الأدوار بالفرش والأبعاد، الواجهات الأربع، القطاعات، تفاصيل الدرج والمطابخ والحمامات والتكسيات، ونماذج الأبواب والشبابيك." },
    { q: "الإنشائية", a: "الأساسات، الأعمدة، الجسور، البلاطات، الدرج، وجداول التسليح والتفاصيل." },
    { q: "الكهرباء", a: "الإنارة، الأفياش، التيار الخفيف، لوحات التوزيع، وتغذية التكييف." },
    { q: "السباكة", a: "تغذية المياه، الصرف، الخزانات، وتصريف التكييف." },
    { q: "كفاءة الطاقة", a: "العزل الحراري والزجاج والبيانات المطلوبة للرخصة." },
    { q: "الواجهات ثلاثية الأبعاد", a: "مناظير خارجية لفيلتك قبل ما تنبني." },
  ],
  needTitle: "اللي نحتاجه منك",
  needs: [
    "صك إلكتروني محدّث",
    "الهوية الوطنية",
    "التقرير المساحي للأرض",
    "تقرير فحص التربة",
    "تفويض المكتب المعتمد في بلدي",
    "اسم مقاول البناء",
  ],
  permit: "الرخصة في الباقة المتكاملة: مكتب معتمد يختم المخططات ويرفعها على بلدي، ونعالج ملاحظات البلدية وشركة الفحص الفني.",
};

export const offer = {
  eyebrow: "جرّبنا قبل ما تلتزم",
  value: "2%",
  unit: "من قيمة العقد",
  title: "أول مفهوم لفيلتك",
  text: "ترسل لنا الصك وطلباتك، ونرسم لك مساقط مبدئية للأرضي والأول والملحق خلال 7 أيام عمل، ونعرضها عليك في اجتماع أونلاين. عجبك؟ نكمل والمبلغ ينخصم من الدفعة الأولى. ما عجبك؟ رسوماتك لك، وما عليك أي التزام.",
  cta: "احسب مبلغ المفهوم لفيلتك",
};

export const journey = {
  eyebrow: "دليل البناء",
  title: "من الأرض لين تسكن",
  text: "مين يرفع أرضك، ومين يفحص تربتها، وكيف تختار المقاول وتفحص عرضه، ومين يشرف عليه، وبعدها الخزان والتكييف والسمارت هوم والنوافذ والأبواب وهاندريل الدرج والكراج والدهان والمظلة والمطبخ والأثاث. رتّبناها لك 16 مرحلة.",
  cta: "افتح الدليل",
};

export const faq = {
  eyebrow: "أسئلة",
  title: "أسئلة قبل ما تبدأ",
  items: [
    { q: "مين اللي يصمم فيلتي؟", a: "م. عقيل الناصر يقود التصميم ويجتمع معك بنفسه، وكل تخصص يصممه مهندس معتمد في الهيئة السعودية للمهندسين وعنده خبرة في الفلل." },
    { q: "هل لازم أحضر للمكتب؟", a: "أبداً. كل الاجتماعات أونلاين، وتستلم مخططاتك كلها إلكترونياً." },
    { q: "كم ياخذ التصميم من وقت؟", a: "التصميم المبدئي غالباً من 8 إلى 12 أسبوع، حسب سرعة اعتمادك. بعدها المخططات التنفيذية خلال 45 يوم عمل." },
    { q: "كم اجتماع يشمل العقد؟", a: "حتى 20 اجتماع أونلاين (45 دقيقة لكل اجتماع) موزعة على مراحل التصميم، وأي اجتماع إضافي بـ500 ريال." },
    { q: "كيف تكون الدفعات؟", a: "على 5 دفعات مرتبطة بمراحل التسليم: 25% بعد توقيع العقد، ثم 20% بعد التصميم المبدئي، و20% بعد الواجهات، و20% بعد المخططات التنفيذية، و15% عند بدء إجراءات الرخصة." },
  ],
};

export const closing = {
  title: "خلنا نبدأ من فنائك",
  text: "أرسل بيانات أرضك على الواتساب، ونرد عليك خلال 48 ساعة.",
  whatsapp: "كلّمنا واتساب",
  book: "احجز اجتماع أونلاين، 45 دقيقة",
  founder: "م. عقيل الناصر",
  founderRole: "معماري ومخطط عمراني، مؤسس أوليه أرتش",
  eyebrow: "الخطوة الأولى",
  steps: [
    "ترسل موقع الأرض ومساحتها",
    "نرد خلال 48 ساعة بتصور مبدئي للتكلفة",
    "نبدأ المفهوم الأولي بـ2% من قيمة العقد، وتنخصم من الدفعة الأولى",
  ],
  sitemapTitle: "الصفحة",
  contactTitle: "تواصل",
  socialTitle: "تابعنا",
  clockLabel: "الوقت الآن في الخبر",
  top: "للأعلى",
};

export type Platform = "instagram" | "tiktok" | "x";

/**
 * Posts shown in the "latest posts" box, newest first. Paste the post's own
 * link (open the post, then Share > Copy link). The box rotates through
 * them in this order; with no posts it shows the three accounts instead.
 */
export const latest: {
  eyebrow: string;
  title: string;
  text: string;
  emptyText: string;
  open: Record<Platform, string>;
  posts: { platform: Platform; url: string }[];
} = {
  eyebrow: "من حساباتنا",
  title: "آخر ما نشرناه",
  text: "منشور من إنستقرام، ومرة من تيك توك، ومرة من إكس. تتبدّل وحدها، وتقدر تتنقّل بينها.",
  emptyText: "كل حساب له طابعه: الصور في إنستقرام، والجولات في تيك توك، والنصائح في إكس.",
  open: {
    instagram: "افتح المنشور في إنستقرام",
    tiktok: "افتح الفيديو في تيك توك",
    x: "افتح التغريدة في إكس",
  },
  posts: [
    { platform: "instagram", url: "https://www.instagram.com/reel/DgnEpKYpEyZ/" },
    { platform: "tiktok", url: "https://www.tiktok.com/@aule_arch/video/7716198296431299860" },
  ],
};

export const ticker = [
  "الدمام",
  "الظهران",
  "الخفجي",
  "مودرن",
  "نيوكلاسيك",
  "فناء داخلي",
  "حتى 20 اجتماع أونلاين",
  "مخططات تنفيذية خلال 45 يوم عمل",
  "من الفكرة إلى الرخصة",
];

export const dock = {
  whatsapp: "ابدأ على الواتساب",
  book: "احجز اجتماع أونلاين",
};
