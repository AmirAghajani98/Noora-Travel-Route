import {
  GROWTH_NODES,
  GROWTH_NODE_MAP,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import type { SiteLang } from '@/components/site/SitePreferencesProvider';
import { getGrowthNodeCopy, getLocalizedCaseStudies, getLocalizedServiceDetails } from '@/lib/i18n';
import type { CaseStudy } from '@/lib/site-data';

export type DiagnosticScore = 1 | 2 | 3 | 4;

export type IndustryBenchmarkId =
  | 'all'
  | 'saas'
  | 'fintech'
  | 'ecommerce'
  | 'industrial';

export type BenchmarkStandingKind = 'above' | 'aligned' | 'below';

export interface StageBenchmark {
  readonly median: number;
  readonly topQuartile: number;
}

export interface IndustryBenchmarkProfile {
  readonly id: IndustryBenchmarkId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly overallMedian: number;
  readonly overallTopQuartile: number;
  readonly stages: Readonly<Record<GrowthNodeId, StageBenchmark>>;
}

export interface DiagnosticOption {
  readonly score: DiagnosticScore;
  readonly tierLabel: string;
  readonly statement: string;
}

export interface DiagnosticQuestion {
  readonly nodeId: GrowthNodeId;
  readonly stageNumber: string;
  readonly question: string;
  readonly contextHint: string;
  readonly options: readonly [
    DiagnosticOption,
    DiagnosticOption,
    DiagnosticOption,
    DiagnosticOption,
  ];
  readonly bottleneckFinding: string;
  readonly phaseAction: string;
}

export interface StageScoreEntry {
  readonly nodeId: GrowthNodeId;
  readonly stageNumber: string;
  readonly label: string;
  readonly score: DiagnosticScore;
  readonly percentage: number;
  readonly statusLabel: string;
  readonly statusKind: 'constraint' | 'emerging' | 'stable';
  readonly insight: string;
  readonly peerMedian: number;
  readonly topQuartile: number;
  readonly deltaFromMedian: number;
  readonly deltaFromTopQuartile: number;
  readonly standingKind: BenchmarkStandingKind;
  readonly standingLabel: string;
}

export interface RoadmapPhase {
  readonly phaseIndex: string;
  readonly horizon: string;
  readonly title: string;
  readonly focusStageId: GrowthNodeId;
  readonly focusStageLabel: string;
  readonly focusStageNumber: string;
  readonly rationale: string;
  readonly actions: readonly string[];
}

export interface DiagnosticEvaluation {
  readonly overallReadiness: number;
  readonly maturityBandLabel: string;
  readonly maturitySummary: string;
  readonly benchmarkProfile: IndustryBenchmarkProfile;
  readonly overallPeerMedian: number;
  readonly overallTopQuartile: number;
  readonly overallDeltaFromMedian: number;
  readonly overallGapToTop: number;
  readonly overallStandingKind: BenchmarkStandingKind;
  readonly overallStandingLabel: string;
  readonly aboveMedianCount: number;
  readonly belowMedianCount: number;
  readonly primaryBottleneck: StageScoreEntry;
  readonly secondaryPriority: StageScoreEntry;
  readonly strongestPillar: StageScoreEntry;
  readonly stageScores: readonly StageScoreEntry[];
  readonly roadmapPhases: readonly [RoadmapPhase, RoadmapPhase, RoadmapPhase];
  readonly matchedCaseStudies: readonly CaseStudy[];
  readonly executiveBriefDraft: string;
}

export interface DiagnosticBriefHandoff {
  readonly overallReadiness: number;
  readonly maturityBandLabel: string;
  readonly primaryStageId: GrowthNodeId;
  readonly secondaryStageId: GrowthNodeId;
  readonly generatedSummary: string;
  readonly createdAt: string;
  readonly benchmarkProfileId?: IndustryBenchmarkId;
  readonly benchmarkProfileLabel?: string;
  readonly overallDeltaFromMedian?: number;
  readonly primaryGapFromMedian?: number;
}

const DIAGNOSTIC_STORAGE_KEY = 'noorateam:diagnostic-handoff';

const QUESTIONS_FA: readonly DiagnosticQuestion[] = [
  {
    nodeId: 'foundation',
    stageNumber: '01',
    question: 'زیرساخت محصول، جریان پذیرش و پیشنهاد ارزش کسب‌وکار شما تا چه حد آمادهٔ مقیاس‌پذیری است؟',
    contextHint: 'ساختار فنی و شفافیت محصول پیش از افزایش بودجهٔ جذب',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'زیرساخت و تجربهٔ محصول گسسته است و بخشی از سرنخ‌ها در ثبت‌نام یا استفادهٔ اولیه ریزش می‌کنند.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'هستهٔ محصول کار می‌کند اما پیشنهاد ارزش و مسیر ورود کاربر هنوز کاملاً شفاف و استاندارد نیست.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'پیشنهاد ارزش روشن است و معماری فنی پایدار عمل می‌کند، اما برای رشد سریع‌تر نیاز به بهبودهای هدفمند دارد.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'معماری محصول، سرعت سرویس و مسیر پذیرش کاربر کاملاً پایدار و آمادهٔ پذیرش تقاضای بالا است.',
      },
    ],
    bottleneckFinding:
      'افزایش ورودی روی زیرساخت ناپایدار یا پیام محصول مبهم، هزینهٔ جذب را بالا برده و نرخ نگهداری اولیه را کاهش می‌دهد.',
    phaseAction: 'تثبیت معماری فنی، شفاف‌سازی پیشنهاد ارزش و رفع اصطکاک مسیر پذیرش کاربر',
  },
  {
    nodeId: 'presence',
    stageNumber: '02',
    question: 'برند و جایگاه دیجیتال شما در مواجهه با تصمیم‌گیرندگان بازار چقدر متمایز و قابل اعتماد است؟',
    contextHint: 'هویت بصری، پیام‌رسانی و تمایز در مقایسه با رقبا',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'هویت بصری و پیام برند پراکنده است و مخاطب به سرعت مزیت واقعی ما را از رقبا تشخیص نمی‌دهد.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'وب‌سایت و هویت اولیه وجود دارد، اما بیان ارزش در سطح تصمیم‌گیرندگان سازمانی یا مشتریان ایده‌آل به اندازهٔ کافی دقیق نیست.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'جایگاه‌یابی مشخص است و زبان برند در کانال‌های اصلی ثبات دارد، اما به انسجام عمیق‌تر نیاز دارد.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'برند یک جایگاه متمایز، معتبر و یکپارچه در تمامی نقاط تماس کلیدی بازار ایجاد کرده است.',
      },
    ],
    bottleneckFinding:
      'وقتی جایگاه برند و تمایز کیفی شفاف نباشد، تیم فروش ناچار به رقابت قیمتی یا توجیه طولانی مزیت‌ها می‌شود.',
    phaseAction: 'بازطراحی جایگاه‌یابی بازار، یکپارچه‌سازی زبان برند و استانداردسازی حضور دیجیتال',
  },
  {
    nodeId: 'connection',
    stageNumber: '03',
    question: 'نقاط تماس محتوایی و تعامل مستمر چگونه مخاطبان جدید را به اعتماد پایدار می‌رسانند؟',
    contextHint: 'معماری اعتماد، محتوای تخصصی و ارتباط چرخهٔ عمر مشتری',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'محتوا و ارتباط با مخاطب بدون تقویم و نقشهٔ سفر مشتری منتشر می‌شود و اعتمادسازی نظام‌مندی نداریم.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'کانال‌های ارتباطی فعال هستند، اما ارتباط میان محتوای تخصصی و دغدغهٔ تصمیم‌گیرندگان پیوسته نیست.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'روایت و محتوای تخصصی منظم تولید می‌شود و مخاطب در مراحل بررسی پاسخ‌های روشنی دریافت می‌کند.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'معماری اعتماد از نخستین آشنایی تا پیگیری مستمر به‌صورت منسجم طراحی و اجرا می‌شود.',
      },
    ],
    bottleneckFinding:
      'فاصلهٔ میان آشنایی اولیه تا تصمیم خرید طولانی است و مخاطبان پیش از رسیدن به فروش از قیف خارج می‌شوند.',
    phaseAction: 'طراحی معماری اعتماد، نقشهٔ نقاط تماس و تولید روایت‌های مبتنی بر شواهد واقعی',
  },
  {
    nodeId: 'conversion',
    stageNumber: '04',
    question: 'مسیر تبدیل بازدیدکننده به سرنخ کیفی یا مشتری با چه میزان شفافیت و اصطکاک عمل می‌کند؟',
    contextHint: 'طراحی قیف تصمیم‌گیری، صفحات کلیدی و اتصال به تیم فروش',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'ترافیک جذب می‌شود اما مسیر اقدام روشن نیست و نرخ تبدیل یا کیفیت سرنخ‌ها پایین است.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'فرم‌ها و صفحات فرود داریم، اما بخش قابل توجهی از سرنخ‌ها نامرتبط هستند یا نیمه‌کاره رها می‌شوند.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'نرخ تبدیل قابل قبول است و قیف تجاری تعریف شده، اما نقاط اصطکاک مشخصی برای بهبود دارد.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'مسیر تصمیم‌گیری شفاف، نرخ تبدیل سنجیده‌شده و انتقال سرنخ به فروش کاملاً دقیق است.',
      },
    ],
    bottleneckFinding:
      'بخشی از تقاضای واقعی و بودجهٔ جذب به دلیل ابهام در گام بعدی یا اصطکاک تجربهٔ کاربری از دست می‌رود.',
    phaseAction: 'مهندسی مسیر تبدیل، صلاحیت‌سنجی سرنخ‌ها و هم‌راستایی کامل صفحات کلیدی با فروش',
  },
  {
    nodeId: 'optimization',
    stageNumber: '05',
    question: 'عملیات داخلی، تحویل پروژه و فرآیندهای پشتیبانی چقدر با رشد تقاضا هماهنگ هستند؟',
    contextHint: 'بهره‌وری جریان‌های کاری و جلوگیری از فرسایش تیم هنگام رشد',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'کارها وابسته به پیگیری دستی است و با افزایش مشتریان، تأخیرها و خطاهای عملیاتی بالا می‌رود.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'فرآیندهای اصلی تعریف شده‌اند اما انتقال کار بین بازاریابی، فروش و اجرا گلوگاه ایجاد می‌کند.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'جریان‌های کاری مستند و منظم هستند و چرخه‌های بازبینی دوره‌ای برای بهبود سرعت انجام می‌شود.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'سیستم‌های عملیاتی خودتنظیم هستند و افزایش حجم کار بدون افت کیفیت یا فرسودگی تیم مدیریت می‌شود.',
      },
    ],
    bottleneckFinding:
      'فشار رشد به جای ایجاد سودآوری بیشتر، به گلوگاه تحویل، تأخیر پاسخگویی و هدررفت منابع داخلی تبدیل می‌شود.',
    phaseAction: 'کالیبراسیون فرآیندهای عملیاتی، حذف گلوگاه‌های تحویل و یکپارچه‌سازی جریان کار تیم‌ها',
  },
  {
    nodeId: 'expansion',
    stageNumber: '06',
    question: 'کسب‌وکار شما تا چه اندازه برای ورود ساختارمند به بخش‌های جدید بازار و مقیاس‌دهی آماده است؟',
    contextHint: 'توسعهٔ کانال‌های مکمل و بخش‌های جدید بدون افت بازدهی',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'رشد به یک کانال یا تعداد محدودی مشتری متکی است و هنوز الگوی تکرارپذیری برای توسعه نداریم.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'تجربه‌های پراکنده در کانال‌های جدید داشته‌ایم اما هنوز چارچوب مشخصی برای سنجش و تکرار موفقیت نیست.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'مدل جذب اصلی اثبات شده و در حال گسترش حساب‌شده به بخش‌های مجاور بازار هستیم.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'ورود به بازارها و جریان‌های درآمدی جدید با پایش ریسک، بودجه و بازدهی تکرارپذیر انجام می‌شود.',
      },
    ],
    bottleneckFinding:
      'توسعهٔ شتاب‌زده یا اتکا به یک کانال واحد، رشد سازمان را در برابر تغییرات بازار آسیب‌پذیر می‌سازد.',
    phaseAction: 'طراحی نقشهٔ مقیاس‌دهی کانال‌های اثبات‌شده و ورود مرحله‌ای به بخش‌های جدید بازار',
  },
  {
    nodeId: 'intelligence',
    stageNumber: '07',
    question: 'تصمیم‌های مدیریتی و بودجه‌گذاری رشد تا چه حد بر پایهٔ داده‌های زنده و یکپارچه گرفته می‌شوند؟',
    contextHint: 'یکپارچگی داده‌های محصول، بازاریابی و فروش در یک تصویر واحد',
    options: [
      {
        score: 1,
        tierLabel: 'واکنشی',
        statement: 'گزارش‌ها پراکنده یا دستی هستند و تصمیم‌های رشد عمدتاً بر اساس حدس و تجربه گرفته می‌شوند.',
      },
      {
        score: 2,
        tierLabel: 'در حال شکل‌گیری',
        statement: 'ابزارهای تحلیلی جداگانه داریم، اما داده‌های جذب، فروش و نگهداری به هم متصل نیستند.',
      },
      {
        score: 3,
        tierLabel: 'ساختارمند',
        statement: 'شاخص‌های کلیدی به‌طور منظم پایش می‌شوند و تصویر نسبی از نرخ بازگشت سرمایه در هر بخش داریم.',
      },
      {
        score: 4,
        tierLabel: 'یکپارچه',
        statement: 'لایهٔ هوشمندی زنده تمام هفت رکن را به هم وصل کرده و تصمیم‌های اجرایی بر شواهد دقیق استوار است.',
      },
    ],
    bottleneckFinding:
      'نبود تصویر یکپارچه از قیف تا درآمد باعث می‌شود بودجه به کانال‌ها یا پروژه‌های کم‌بازده هدایت شود.',
    phaseAction: 'راه‌اندازی لایهٔ تله‌متری یکپارچه و اتصال شاخص‌های کلیدی تمامی مراحل به تصمیم‌گیری',
  },
];

const QUESTIONS_EN: readonly DiagnosticQuestion[] = [
  {
    nodeId: 'foundation',
    stageNumber: '01',
    question: 'How ready are your product architecture, onboarding flow, and value proposition for scale?',
    contextHint: 'Technical stability and product clarity before increasing acquisition spend',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'Product flows feel fragmented and prospective customers drop off during initial onboarding.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'Core product works, yet our value proposition and user activation path lack sharp consistency.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Value proposition and technical foundations are solid, with targeted room to streamline activation.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'Product architecture, performance, and onboarding reliably absorb higher demand without friction.',
      },
    ],
    bottleneckFinding:
      'Driving demand onto unstable architecture or unclear product framing inflates acquisition cost and hurts retention.',
    phaseAction: 'Stabilize technical architecture, sharpen value framing, and eliminate onboarding drop-off',
  },
  {
    nodeId: 'presence',
    stageNumber: '02',
    question: 'How clearly does your digital identity differentiate you in front of key buyers?',
    contextHint: 'Market positioning, visual identity coherence, and strategic visibility',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'Brand identity and messaging are scattered; buyers struggle to see why we differ from alternatives.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'Digital assets exist, but positioning does not yet command authority with executive decision-makers.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Positioning is distinct across primary channels, though secondary touchpoints need tighter cohesion.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'Our brand commands immediate authority and recognizable differentiation across every buyer channel.',
      },
    ],
    bottleneckFinding:
      'Weak market positioning forces commercial teams into price competition and slow manual persuasion.',
    phaseAction: 'Sharpen market positioning, unify visual & verbal identity, and elevate key channel presence',
  },
  {
    nodeId: 'connection',
    stageNumber: '03',
    question: 'How consistently do your content and lifecycle touchpoints convert awareness into trust?',
    contextHint: 'Trust architecture, buyer education, and deliberate journey touchpoints',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'Content and outreach happen ad hoc with no structured path to build buyer credibility.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'Channels are active, but content does not systematically bridge early interest to buying confidence.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Consistent thought leadership and lifecycle touchpoints answer core buyer objections reliably.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'A connected trust engine nurtures prospects cleanly from first discovery to commercial readiness.',
      },
    ],
    bottleneckFinding:
      'Without deliberate trust-building touchpoints, prospects stall mid-evaluation or disengage quietly.',
    phaseAction: 'Architect trust touchpoints, evidence-led narrative, and cohesive lifecycle communication',
  },
  {
    nodeId: 'conversion',
    stageNumber: '04',
    question: 'How cleanly does your funnel turn engaged visitors into qualified pipeline and revenue?',
    contextHint: 'Decision clarity, friction removal, and commercial handoff alignment',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'We generate attention, yet conversion rates are low and commercial next steps lack clarity.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'Lead capture forms exist, but too many inquiries are unqualified or abandon mid-flow.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Conversion pathways perform predictably, with targeted UX and qualification improvements remaining.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'Engineered conversion paths consistently convert intent into qualified pipeline with minimal friction.',
      },
    ],
    bottleneckFinding:
      'High-intent prospects leak out of decision pages due to friction, unclear offers, or weak qualification.',
    phaseAction: 'Re-engineer decision pathways, lead qualification UX, and sales-aligned conversion triggers',
  },
  {
    nodeId: 'optimization',
    stageNumber: '05',
    question: 'How resilient are internal workflows and delivery handoffs when demand accelerates?',
    contextHint: 'Operational efficiency, team handoffs, and continuous calibration cycles',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'Execution depends on manual heroics; higher volume quickly introduces delays and errors.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'Core processes exist, yet handoffs between marketing, sales, and delivery create recurring bottlenecks.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Workflows are documented and calibrated regularly to remove operational drag.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'Internal systems scale smoothly so rising demand increases margin rather than complexity.',
      },
    ],
    bottleneckFinding:
      'Operational bottlenecks turn top-line demand into delivery friction, slower responses, and margin erosion.',
    phaseAction: 'Calibrate internal handoffs, streamline delivery workflows, and automate repetitive bottlenecks',
  },
  {
    nodeId: 'expansion',
    stageNumber: '06',
    question: 'How prepared is your growth engine to expand into new segments and complementary channels?',
    contextHint: 'Repeatable channel playbooks and disciplined expansion capacity',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'Growth relies heavily on a single channel or referral stream without a repeatable expansion playbook.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'We have tested new channels sporadically, without a repeatable framework to validate and scale winners.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Our primary engine is proven and expanding systematically into adjacent market segments.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'Expansion into new verticals and revenue streams follows disciplined unit economics and clear staging.',
      },
    ],
    bottleneckFinding:
      'Over-reliance on a single channel or uncalibrated market expansion exposes growth to sudden volatility.',
    phaseAction: 'Codify proven acquisition playbooks and stage controlled expansion into adjacent segments',
  },
  {
    nodeId: 'intelligence',
    stageNumber: '07',
    question: 'To what extent do leadership decisions rely on unified live telemetry across all stages?',
    contextHint: 'Cross-pillar data governance linking acquisition, conversion, and retention',
    options: [
      {
        score: 1,
        tierLabel: 'Reactive',
        statement: 'Reporting is manual and fragmented; strategic calls rely primarily on intuition.',
      },
      {
        score: 2,
        tierLabel: 'Emerging',
        statement: 'Individual tools track metrics separately, but product, funnel, and revenue data remain disconnected.',
      },
      {
        score: 3,
        tierLabel: 'Structured',
        statement: 'Core KPIs are reviewed consistently with clear visibility into channel efficiency and pipeline.',
      },
      {
        score: 4,
        tierLabel: 'Integrated',
        statement: 'Unified operational intelligence connects all seven stages so leadership acts on live system evidence.',
      },
    ],
    bottleneckFinding:
      'Disconnected telemetry obscures where growth actually compounds, causing misallocated budget and effort.',
    phaseAction: 'Establish unified performance telemetry linking all seven stages directly to executive decisions',
  },
];

interface RawBenchmarkConfig {
  readonly id: IndustryBenchmarkId;
  readonly faLabel: string;
  readonly faShortLabel: string;
  readonly faDescription: string;
  readonly enLabel: string;
  readonly enShortLabel: string;
  readonly enDescription: string;
  readonly stages: Readonly<Record<GrowthNodeId, StageBenchmark>>;
}

// Illustrative reference peer baselines calibrated to the 25–100 maturity scale.
const RAW_INDUSTRY_BENCHMARKS: readonly RawBenchmarkConfig[] = [
  {
    id: 'all',
    faLabel: 'مرجع کل صنایع دیجیتال',
    faShortLabel: 'همهٔ صنایع',
    faDescription: 'میانگین مرجع سازمان‌های دیجیتال‌محور در حال رشد در هفت ایستگاه.',
    enLabel: 'All-Industry Reference',
    enShortLabel: 'All Industries',
    enDescription: 'Cross-sector reference baseline across scaling digital-first organizations.',
    stages: {
      foundation: { median: 62, topQuartile: 84 },
      presence: { median: 60, topQuartile: 82 },
      connection: { median: 54, topQuartile: 78 },
      conversion: { median: 58, topQuartile: 82 },
      optimization: { median: 52, topQuartile: 76 },
      expansion: { median: 50, topQuartile: 75 },
      intelligence: { median: 46, topQuartile: 74 },
    },
  },
  {
    id: 'saas',
    faLabel: 'محصولات B2B SaaS',
    faShortLabel: 'B2B SaaS',
    faDescription: 'الگوی مرجع تیم‌های نرم‌افزاری با تمرکز بر پذیرش کاربر، تبدیل و داده.',
    enLabel: 'B2B SaaS & Software',
    enShortLabel: 'B2B SaaS',
    enDescription: 'Reference profile skewed toward product onboarding, funnel velocity, and telemetry.',
    stages: {
      foundation: { median: 72, topQuartile: 90 },
      presence: { median: 62, topQuartile: 84 },
      connection: { median: 58, topQuartile: 80 },
      conversion: { median: 64, topQuartile: 86 },
      optimization: { median: 58, topQuartile: 80 },
      expansion: { median: 56, topQuartile: 78 },
      intelligence: { median: 60, topQuartile: 85 },
    },
  },
  {
    id: 'fintech',
    faLabel: 'فین‌تک و خدمات مالی',
    faShortLabel: 'فین‌تک',
    faDescription: 'الگوی مرجع کسب‌وکارهای مالی با حساسیت بالا روی زیرساخت، اعتماد و پایش.',
    enLabel: 'Fintech & Payments',
    enShortLabel: 'Fintech',
    enDescription: 'Reference profile emphasizing resilient infrastructure, buyer trust, and governance.',
    stages: {
      foundation: { median: 76, topQuartile: 92 },
      presence: { median: 66, topQuartile: 86 },
      connection: { median: 62, topQuartile: 82 },
      conversion: { median: 58, topQuartile: 80 },
      optimization: { median: 64, topQuartile: 84 },
      expansion: { median: 52, topQuartile: 76 },
      intelligence: { median: 62, topQuartile: 86 },
    },
  },
  {
    id: 'ecommerce',
    faLabel: 'فروشگاه و تجارت آنلاین',
    faShortLabel: 'تجارت آنلاین',
    faDescription: 'الگوی مرجع برندهای خرده‌فروشی دیجیتال با تمرکز بر تبدیل، تعامل و مقیاس.',
    enLabel: 'E-Commerce & Retail',
    enShortLabel: 'E-Commerce',
    enDescription: 'Reference profile weighted toward storefront presence, conversion, and channel scale.',
    stages: {
      foundation: { median: 60, topQuartile: 82 },
      presence: { median: 68, topQuartile: 88 },
      connection: { median: 62, topQuartile: 84 },
      conversion: { median: 68, topQuartile: 88 },
      optimization: { median: 56, topQuartile: 78 },
      expansion: { median: 60, topQuartile: 82 },
      intelligence: { median: 48, topQuartile: 76 },
    },
  },
  {
    id: 'industrial',
    faLabel: 'صنعتی و خدمات B2B',
    faShortLabel: 'صنعتی B2B',
    faDescription: 'الگوی مرجع تولیدکنندگان و شرکت‌های B2B در مسیر دیجیتالی‌سازی فروش.',
    enLabel: 'Industrial & B2B Services',
    enShortLabel: 'Industrial B2B',
    enDescription: 'Reference profile for B2B manufacturers and service firms modernizing digital demand.',
    stages: {
      foundation: { median: 54, topQuartile: 78 },
      presence: { median: 50, topQuartile: 76 },
      connection: { median: 46, topQuartile: 72 },
      conversion: { median: 48, topQuartile: 74 },
      optimization: { median: 58, topQuartile: 80 },
      expansion: { median: 48, topQuartile: 72 },
      intelligence: { median: 38, topQuartile: 68 },
    },
  },
];

const VALID_BENCHMARK_IDS = new Set<IndustryBenchmarkId>(
  RAW_INDUSTRY_BENCHMARKS.map((item) => item.id),
);

function averageStageMetric(
  stages: Readonly<Record<GrowthNodeId, StageBenchmark>>,
  field: 'median' | 'topQuartile',
): number {
  const values = GROWTH_NODES.map((node) => stages[node.id][field]);
  return Math.round(values.reduce((sum, val) => sum + val, 0) / values.length);
}

export function getIndustryBenchmarks(lang: SiteLang): readonly IndustryBenchmarkProfile[] {
  const isEn = lang === 'en';
  return RAW_INDUSTRY_BENCHMARKS.map((cfg) => ({
    id: cfg.id,
    label: isEn ? cfg.enLabel : cfg.faLabel,
    shortLabel: isEn ? cfg.enShortLabel : cfg.faShortLabel,
    description: isEn ? cfg.enDescription : cfg.faDescription,
    overallMedian: averageStageMetric(cfg.stages, 'median'),
    overallTopQuartile: averageStageMetric(cfg.stages, 'topQuartile'),
    stages: cfg.stages,
  }));
}

export function getIndustryBenchmarkById(
  id: IndustryBenchmarkId,
  lang: SiteLang,
): IndustryBenchmarkProfile {
  const profiles = getIndustryBenchmarks(lang);
  return profiles.find((p) => p.id === id) ?? profiles[0];
}

export function formatSignedDelta(delta: number): string {
  if (delta > 0) return `+${delta}%`;
  if (delta < 0) return `−${Math.abs(delta)}%`;
  return '±0%';
}

function resolveStanding(
  delta: number,
  isEn: boolean,
): { kind: BenchmarkStandingKind; label: string } {
  if (delta >= 4) {
    return {
      kind: 'above',
      label: isEn ? 'Above Peer' : 'بالاتر از میانگین',
    };
  }
  if (delta <= -4) {
    return {
      kind: 'below',
      label: isEn ? 'Below Peer' : 'پایین‌تر از میانگین',
    };
  }
  return {
    kind: 'aligned',
    label: isEn ? 'On Peer' : 'هم‌سطح میانگین',
  };
}

export function getDiagnosticQuestions(lang: SiteLang): readonly DiagnosticQuestion[] {
  return lang === 'en' ? QUESTIONS_EN : QUESTIONS_FA;
}

export function evaluateDiagnostic(
  answers: Readonly<Partial<Record<GrowthNodeId, DiagnosticScore>>>,
  lang: SiteLang,
  benchmarkProfileId: IndustryBenchmarkId = 'all',
): DiagnosticEvaluation {
  const questions = getDiagnosticQuestions(lang);
  const serviceDetails = getLocalizedServiceDetails(lang);
  const benchmarkProfile = getIndustryBenchmarkById(benchmarkProfileId, lang);
  const isEn = lang === 'en';

  const stageScores: StageScoreEntry[] = questions.map((q) => {
    const rawScore = answers[q.nodeId] ?? 2;
    const scorePct = Math.max(25, Math.min(100, rawScore * 25));
    const statusKind: StageScoreEntry['statusKind'] =
      rawScore <= 2 ? 'constraint' : rawScore === 3 ? 'emerging' : 'stable';

    const statusLabel = isEn
      ? statusKind === 'constraint'
        ? 'Primary Constraint'
        : statusKind === 'emerging'
          ? 'Developing'
          : 'System Ready'
      : statusKind === 'constraint'
        ? 'نقطهٔ فشار اصلی'
        : statusKind === 'emerging'
          ? 'در حال تثبیت'
          : 'پایدار و آماده';

    const stageBench = benchmarkProfile.stages[q.nodeId];
    const deltaFromMedian = scorePct - stageBench.median;
    const deltaFromTopQuartile = scorePct - stageBench.topQuartile;
    const standing = resolveStanding(deltaFromMedian, isEn);

    const nodeCopy = getGrowthNodeCopy(q.nodeId, lang);
    const insight =
      rawScore <= 2
        ? q.bottleneckFinding
        : rawScore === 3
          ? isEn
            ? `${nodeCopy.label} is functional and ready for tighter system integration.`
            : `رکن «${nodeCopy.label}» فعال است و با هم‌راستایی دقیق‌تر، بازدهی بالاتری ایجاد می‌کند.`
          : isEn
            ? `${nodeCopy.label} operates as a reliable strength supporting downstream scale.`
            : `رکن «${nodeCopy.label}» به عنوان یک مزیت پایدار از مراحل بعدی پشتیبانی می‌کند.`;

    return {
      nodeId: q.nodeId,
      stageNumber: q.stageNumber,
      label: nodeCopy.label,
      score: rawScore,
      percentage: scorePct,
      statusLabel,
      statusKind,
      insight,
      peerMedian: stageBench.median,
      topQuartile: stageBench.topQuartile,
      deltaFromMedian,
      deltaFromTopQuartile,
      standingKind: standing.kind,
      standingLabel: standing.label,
    };
  });

  const totalPoints = stageScores.reduce((sum, s) => sum + s.score, 0);
  const overallReadiness = Math.round((totalPoints / (stageScores.length * 4)) * 100);
  const overallPeerMedian = benchmarkProfile.overallMedian;
  const overallTopQuartile = benchmarkProfile.overallTopQuartile;
  const overallDeltaFromMedian = overallReadiness - overallPeerMedian;
  const overallGapToTop = overallReadiness - overallTopQuartile;
  const overallStanding = resolveStanding(overallDeltaFromMedian, isEn);

  const aboveMedianCount = stageScores.filter((s) => s.deltaFromMedian >= 0).length;
  const belowMedianCount = stageScores.length - aboveMedianCount;

  let maturityBandLabel: string;
  let maturitySummary: string;

  if (overallReadiness < 45) {
    maturityBandLabel = isEn ? 'Early Stabilization Stage' : 'مرحلهٔ تثبیت و هم‌راستایی پایه';
    maturitySummary = isEn
      ? 'Your highest leverage lies in fixing upstream structural constraints before increasing acquisition spend.'
      : 'بیشترین بازگشت سرمایهٔ شما در رفع گلوگاه‌های زیرساختی و جایگاه‌یابی پیش از افزایش بودجهٔ جذب است.';
  } else if (overallReadiness < 70) {
    maturityBandLabel = isEn ? 'Connected Transition Stage' : 'مرحلهٔ اتصال و بهینه‌سازی سیستم';
    maturitySummary = isEn
      ? 'Core pieces are active, yet handoff gaps between pillars are capping conversion and operational velocity.'
      : 'اجزای کلیدی در سازمان شکل گرفته‌اند، اما گسست میان چند رکن مشخص سرعت تبدیل و رشد را محدود کرده است.';
  } else if (overallReadiness < 88) {
    maturityBandLabel = isEn ? 'Scalable Growth Stage' : 'مرحلهٔ مقیاس‌پذیری ساختارمند';
    maturitySummary = isEn
      ? 'Your architecture is largely aligned; targeted calibration on the remaining lower-scoring pillars will unlock compounding scale.'
      : 'معماری رشد شما انسجام مطلوبی دارد و تمرکز هدفمند بر دو رکن پایین‌تر، مقیاس‌پذیری پایدار را آزاد می‌کند.';
  } else {
    maturityBandLabel = isEn ? 'Integrated Growth Engine' : 'اکوسیستم یکپارچه و پیشرفته';
    maturitySummary = isEn
      ? 'All seven disciplines show strong maturity; executive focus should center on compounding efficiency and live intelligence.'
      : 'تمامی هفت رکن از بلوغ بالایی برخوردارند و اولویت اصلی، حفظ کارایی و توسعهٔ هوشمند بازارهای جدید است.';
  }

  // Sort by lowest score first, breaking ties by largest negative gap vs peer median, then upstream stage order
  const prioritized = [...stageScores].sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    if (a.deltaFromMedian !== b.deltaFromMedian) return a.deltaFromMedian - b.deltaFromMedian;
    return (
      GROWTH_NODE_MAP[a.nodeId].stageIndex - GROWTH_NODE_MAP[b.nodeId].stageIndex
    );
  });

  const primaryBottleneck = prioritized[0];
  const secondaryPriority = prioritized[1];
  const strongestPillar = [...stageScores].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.deltaFromMedian - a.deltaFromMedian;
  })[0];

  // Phase 3 focus: either Intelligence (if not already top 2) or the third lowest stage
  const thirdPriority =
    prioritized.find(
      (item) =>
        item.nodeId === 'intelligence' &&
        item.nodeId !== primaryBottleneck.nodeId &&
        item.nodeId !== secondaryPriority.nodeId,
    ) ?? prioritized[2];

  const qMap = new Map(questions.map((q) => [q.nodeId, q]));

  const buildPhase = (
    phaseIndex: string,
    horizon: string,
    title: string,
    entry: StageScoreEntry,
  ): RoadmapPhase => {
    const q = qMap.get(entry.nodeId)!;
    const detail = serviceDetails[entry.nodeId];
    return {
      phaseIndex,
      horizon,
      title,
      focusStageId: entry.nodeId,
      focusStageLabel: entry.label,
      focusStageNumber: entry.stageNumber,
      rationale: q.phaseAction,
      actions: detail.deliverables,
    };
  };

  const roadmapPhases: readonly [RoadmapPhase, RoadmapPhase, RoadmapPhase] = [
    buildPhase(
      '01',
      isEn ? 'Weeks 1–4' : 'هفتهٔ ۱ تا ۴',
      isEn ? 'Immediate Stabilization' : 'تثبیت فوری و رفع نشتی اصلی',
      primaryBottleneck,
    ),
    buildPhase(
      '02',
      isEn ? 'Weeks 5–10' : 'هفتهٔ ۵ تا ۱۰',
      isEn ? 'System Alignment' : 'اتصال جریان‌ها و تقویت تبدیل',
      secondaryPriority,
    ),
    buildPhase(
      '03',
      isEn ? 'Weeks 11–16' : 'هفتهٔ ۱۱ تا ۱۶',
      isEn ? 'Compounding Intelligence' : 'پایش یکپارچه و مقیاس‌پذیری',
      thirdPriority,
    ),
  ];

  const allStudies = getLocalizedCaseStudies(lang);
  const priorityIds = new Set<GrowthNodeId>([
    primaryBottleneck.nodeId,
    secondaryPriority.nodeId,
    thirdPriority.nodeId,
  ]);
  const scoredStudies = allStudies
    .map((study) => {
      const matchCount = study.linkedStages.filter((s) => priorityIds.has(s)).length;
      const primaryBonus = study.linkedStages.includes(primaryBottleneck.nodeId) ? 2 : 0;
      return { study, rank: matchCount + primaryBonus };
    })
    .sort((a, b) => b.rank - a.rank);

  const matchedCaseStudies = scoredStudies.slice(0, 2).map((item) => item.study);

  const executiveBriefDraft = isEn
    ? `NOORATEAM 7-Stage Diagnostic Summary (${overallReadiness}% Readiness · ${maturityBandLabel}):\n- Benchmark Profile: ${benchmarkProfile.label} (${formatSignedDelta(overallDeltaFromMedian)} vs Peer Median ${overallPeerMedian}%, ${formatSignedDelta(overallGapToTop)} vs Top 25% ${overallTopQuartile}%)\n- Primary Priority: ${primaryBottleneck.stageNumber} ${primaryBottleneck.label} (${primaryBottleneck.percentage}% · ${formatSignedDelta(primaryBottleneck.deltaFromMedian)} vs peer)\n- Secondary Focus: ${secondaryPriority.stageNumber} ${secondaryPriority.label} (${secondaryPriority.percentage}% · ${formatSignedDelta(secondaryPriority.deltaFromMedian)} vs peer)\n- Strongest Pillar: ${strongestPillar.stageNumber} ${strongestPillar.label} (${strongestPillar.percentage}%)\nGoal: Close the priority benchmark gap across Phase 1–2 and align our growth system.`
    : `خلاصهٔ ارزیابی هفت‌مرحله‌ای نوراتیم (آمادگی کل: ${overallReadiness}٪ · ${maturityBandLabel}):\n- پروفایل مقایسه: ${benchmarkProfile.label} (${formatSignedDelta(overallDeltaFromMedian)} نسبت به میانگین ${overallPeerMedian}٪ · ${formatSignedDelta(overallGapToTop)} نسبت به ۲۵٪ برتر ${overallTopQuartile}٪)\n- اولویت اول (گلوگاه اصلی): ${primaryBottleneck.stageNumber} ${primaryBottleneck.label} (${primaryBottleneck.percentage}٪ · ${formatSignedDelta(primaryBottleneck.deltaFromMedian)} نسبت به هم‌تایان)\n- اولویت دوم: ${secondaryPriority.stageNumber} ${secondaryPriority.label} (${secondaryPriority.percentage}٪ · ${formatSignedDelta(secondaryPriority.deltaFromMedian)} نسبت به هم‌تایان)\n- پایدارترین رکن: ${strongestPillar.stageNumber} ${strongestPillar.label} (${strongestPillar.percentage}٪)\nهدف: جبران شکاف اولویت اول نسبت به مرجع صنعت و یکپارچه‌سازی مسیر رشد در فازهای ۱ و ۲.`;

  return {
    overallReadiness,
    maturityBandLabel,
    maturitySummary,
    benchmarkProfile,
    overallPeerMedian,
    overallTopQuartile,
    overallDeltaFromMedian,
    overallGapToTop,
    overallStandingKind: overallStanding.kind,
    overallStandingLabel: overallStanding.label,
    aboveMedianCount,
    belowMedianCount,
    primaryBottleneck,
    secondaryPriority,
    strongestPillar,
    stageScores,
    roadmapPhases,
    matchedCaseStudies,
    executiveBriefDraft,
  };
}

export function saveDiagnosticHandoff(evaluation: DiagnosticEvaluation): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: DiagnosticBriefHandoff = {
      overallReadiness: evaluation.overallReadiness,
      maturityBandLabel: evaluation.maturityBandLabel,
      primaryStageId: evaluation.primaryBottleneck.nodeId,
      secondaryStageId: evaluation.secondaryPriority.nodeId,
      generatedSummary: evaluation.executiveBriefDraft,
      createdAt: new Date().toISOString(),
      benchmarkProfileId: evaluation.benchmarkProfile.id,
      benchmarkProfileLabel: evaluation.benchmarkProfile.label,
      overallDeltaFromMedian: evaluation.overallDeltaFromMedian,
      primaryGapFromMedian: evaluation.primaryBottleneck.deltaFromMedian,
    };
    window.sessionStorage.setItem(DIAGNOSTIC_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export function loadDiagnosticHandoff(): DiagnosticBriefHandoff | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DIAGNOSTIC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DiagnosticBriefHandoff>;
    if (
      !parsed ||
      typeof parsed.overallReadiness !== 'number' ||
      typeof parsed.generatedSummary !== 'string' ||
      !parsed.primaryStageId ||
      !(parsed.primaryStageId in GROWTH_NODE_MAP)
    ) {
      return null;
    }
    return {
      overallReadiness: parsed.overallReadiness,
      maturityBandLabel:
        typeof parsed.maturityBandLabel === 'string' ? parsed.maturityBandLabel : '',
      primaryStageId: parsed.primaryStageId,
      secondaryStageId:
        parsed.secondaryStageId && parsed.secondaryStageId in GROWTH_NODE_MAP
          ? parsed.secondaryStageId
          : parsed.primaryStageId,
      generatedSummary: parsed.generatedSummary,
      createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      benchmarkProfileId:
        parsed.benchmarkProfileId && VALID_BENCHMARK_IDS.has(parsed.benchmarkProfileId)
          ? parsed.benchmarkProfileId
          : undefined,
      benchmarkProfileLabel:
        typeof parsed.benchmarkProfileLabel === 'string'
          ? parsed.benchmarkProfileLabel
          : undefined,
      overallDeltaFromMedian:
        typeof parsed.overallDeltaFromMedian === 'number'
          ? parsed.overallDeltaFromMedian
          : undefined,
      primaryGapFromMedian:
        typeof parsed.primaryGapFromMedian === 'number'
          ? parsed.primaryGapFromMedian
          : undefined,
    };
  } catch {
    return null;
  }
}

export function clearDiagnosticHandoff(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(DIAGNOSTIC_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const DIAGNOSTIC_STAGE_ORDER = GROWTH_NODES;
