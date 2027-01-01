// Interface words for the follow-up page. Kept apart from journey.ts so the tips of stages
// the owner has not reached never ship to the browser.
export const STEPS = 10;

// Each stage's share of the whole build, out of 100. Our own estimate of the work, not of the cost.
const share = [4, 8, 8, 22, 10, 12, 11, 12, 8, 5];

/** How much of the house is built, with `ticks` of the current stage's three checks done. */
export const percent = (step: number, ticks: number) =>
  step ? Math.round(share.slice(0, step - 1).reduce((a, b) => a + b, 0) + (share[step - 1] * ticks) / 3) : 0;

const FRAME = 5; // the shell is complete after this stage
const left = (n: number) => (n === 1 ? "مرحلة وحدة" : n === 2 ? "مرحلتين" : `${n} مراحل`);

export const track = {
  tab: "المتابعة",
  title: "وين وصل بيتك؟",
  lead: "كل ما خلصت شي في الموقع، علّم عليه هنا وشوف بيتك يكتمل.",
  start: "اختر المرحلة اللي فيها بيتك اليوم، ويبدأ الرسم من عندها.",
  at: (n: number) => `المرحلة ${n} من ${STEPS}`,
  drawing: (p: number) => `مقطع البيت، مكتمل منه ${p}%`,
  built: "من بيتك اكتمل",
  ahead: (step: number, all: boolean) => {
    if (step === STEPS && all) return "مبروك البيت، الله يجعله عامر بأهله.";
    const done = all ? step : step - 1;
    if (done < FRAME) return `باقي ${left(FRAME - done)} ويكتمل العظم.`;
    return done === FRAME ? "اكتمل العظم. الحين يبدأ التشطيب." : `باقي ${left(STEPS - done)} على السكن.`;
  },
  play: "شوف بيتك ينبني",
  share: "شارك وين وصلنا",
  shareTitle: "بيتنا وصل",
  saved: "انحفظت الصورة عندك.",
  stages: "مراحل البناء",
  checks: "علّم على اللي خلص",
  next: (name: string) => `ندخل على: ${name}`,
  stageDone: "خلصت هالمرحلة، الله يتمم على خير.",
  album: "ألبوم البيت",
  albumLead: (n: number) =>
    n === STEPS ? "عندك صورة من كل مرحلة، من الأرض لين السكن." : `صورة من كل مرحلة، من الأرض لين السكن. عندك ${n} من ${STEPS}.`,
  albumEmpty: "ما فيه صورة",
  now: "أنت هنا",
  done: "خلصت",
  reach: "وصلنا هنا",
  back: "رجعنا لها",
  locked: "3 نصايح تنفتح لما توصلها",
  lockedOwn: "لما توصلها، تنفتح لك نصايح كتبناها على مخطط بيتك.",
  since: "من",
  own: "في بيتك أنت",
  tips: "انتبه لها الحين",
  tipsToo: "ومهم في كل بيت",
  extraLocked: "فيه نصيحة رابعة، تنفتح مع أول صورة ترفعها من هالمرحلة.",
  photos: "صورك",
  shoot: "صوّر لنا:",
  add: "ارفع صور",
  adding: (a: number, b: number) => `نرفع ${a} من ${b}…`,
  soon: "رفع الصور يفتح قريب.",
  who: "صورك تشوفها أنت وفريق أوليه أرتش واللي عطيته رمزك بس. وما ننشر أي صورة إلا بموافقتك.",
  remove: "احذف",
  sure: "تأكيد الحذف",
  rule: "النصايح تساعدك تسأل صح. المرجع في موقعك هو المهندس المشرف والمخططات المعتمدة.",
  open: "تابع بيتك",
  estimate: "النسبة تقديرية حسب حجم الشغل في كل مرحلة، مو حسب التكلفة.",
  teaseNew: "حدد مرحلتك، وتنفتح لك أهم نصايحها.",
  errors: {
    type: "هالملف ما قدرنا نقراه كصورة. جرّب صورة ثانية.",
    limit: "رفعت صور كثيرة مع بعض. كمّل بعد ساعة.",
    full: "امتلت مساحة صورك. كلمنا واتساب ونرتبها لك.",
    net: "ما كمل الرفع. تأكد من الإنترنت وجرّب مرة ثانية.",
  } as Record<string, string>,
};

export const studio = {
  title: "متابعة الملاك",
  lead: "مرحلة كل مالك وصوره، والأحدث أول.",
  none: "ما حدد مرحلته للحين",
  noPhotos: "ما رفع صور للحين",
  last: "آخر تحديث",
  likesTitle: "إعجابات المشاريع",
  likesLead: "كم زائر ضغط «عجبني» على كل مشروع في الموقع. الرقم ما يظهر للزوار.",
  likesOff: "قاعدة البيانات ما ردّت، فالأرقام ما ظهرت الحين.",
};
