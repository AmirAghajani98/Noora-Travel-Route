import type { GrowthNodeId } from '@/components/growth-network/config/growth-nodes';

export type PortfolioCategoryId = 'all' | 'foundation' | 'brand' | 'growth' | 'intelligence';

export interface PortfolioCategory {
  readonly id: PortfolioCategoryId;
  readonly label: string;
}

export interface CaseStudyMetric {
  readonly value: string;
  readonly label: string;
  readonly context: string;
}

export interface CaseStudyBeforeAfterMetric {
  readonly label: string;
  readonly beforeValue: string;
  readonly afterValue: string;
  readonly beforePct: number;
  readonly afterPct: number;
  readonly deltaLabel: string;
  readonly lowerIsBetter?: boolean;
  readonly note: string;
}

export interface CaseStudy {
  readonly slug: string;
  readonly index: string;
  readonly title: string;
  readonly client: string;
  readonly industry: string;
  readonly year: string;
  readonly duration: string;
  readonly category: Exclude<PortfolioCategoryId, 'all'>;
  readonly categoryLabel: string;
  readonly summary: string;
  readonly headlineMetric: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly linkedStages: readonly GrowthNodeId[];
  readonly metrics: readonly CaseStudyMetric[];
  readonly beforeAfter: readonly CaseStudyBeforeAfterMetric[];
  readonly challenge: string;
  readonly architecture: string;
  readonly outcome: string;
  readonly deliverableSummary?: string;
  readonly url?: string;
  readonly urlLabel?: string;
  readonly deliverables: readonly string[];
  readonly quote?: {
    readonly text: string;
    readonly author: string;
    readonly role: string;
  };
}

export interface ServiceStageDetail {
  readonly timeline: string;
  readonly idealFor: string;
  readonly deliverables: readonly string[];
}

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const ABOUT_STUDIO_IMAGE = '/assets/editorial/about_studio_architecture.jpg';

export const PORTFOLIO_CATEGORIES: readonly PortfolioCategory[] = [
  { id: 'all', label: 'همه پروژه‌ها' },
  { id: 'foundation', label: 'زیرساخت و محصول' },
  { id: 'growth', label: 'تبدیل و رشد' },
  { id: 'brand', label: 'برند و حضور' },
] as const;

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: 'hafez-mobile',
    index: '01',
    title: 'فروشگاه اینترنتی موبایل حافظ',
    client: 'موبایل حافظ',
    industry: 'فروش موبایل، تبلت و لوازم جانبی',
    year: 'آنلاین',
    duration: 'پلتفرم فعال',
    category: 'foundation',
    categoryLabel: 'زیرساخت و محصول',
    summary:
      'ویترین و فروشگاه آنلاین موبایل، تبلت و لوازم جانبی در قزوین با تمرکز بر شفافیت مشخصات فنی، قیمت‌گذاری به‌روز و مسیر سادهٔ ثبت سفارش.',
    headlineMetric: 'فروشگاه فعال با مجوز اینماد · hafezmobil.com',
    image: '/assets/editorial/case_hafez_mobile_shot.jpg',
    imageAlt: 'اسکرین‌شات صفحهٔ اصلی وب‌سایت فروشگاه اینترنتی موبایل حافظ (hafezmobil.com)',
    linkedStages: ['foundation', 'conversion', 'connection'],
    url: 'https://hafezmobil.com/',
    urlLabel: 'hafezmobil.com',
    metrics: [
      {
        value: '۱۳۸۵',
        label: 'سابقه فعالیت در بازار',
        context: 'فروش حضوری و اینترنتی در قزوین',
      },
      {
        value: 'اینماد',
        label: 'نماد اعتماد الکترونیکی فعال',
        context: 'زیرساخت خرید آنلاین قابل اتکا و رسمی',
      },
      {
        value: 'آنلاین',
        label: 'کاتالوگ و ثبت سفارش اینترنتی',
        context: 'بررسی مشخصات فنی، مقایسه و اطلاع از قیمت روز',
      },
    ],
    beforeAfter: [],
    challenge:
      'بازار موبایل و لوازم جانبی با تنوع مدل‌ها و نوسان لحظه‌ای قیمت‌ها، نیازمند بستری شفاف و قابل اعتماد برای مشتریان حضوری و آنلاین است تا پیش از خرید بتوانند مشخصات فنی، اصالت کالا و قیمت را دقیق بررسی کنند.',
    architecture:
      'ساختار وب‌سایت بر پایهٔ دسته‌بندی روشن گوشی، تبلت و لوازم جانبی، نمایش مشخصات فنی خوانا، سازگاری کامل با موبایل و اتصال به بستر فروش معتبر با نماد اعتماد الکترونیکی طراحی شده است.',
    outcome:
      'موبایل حافظ در کنار فروشگاه حضوری خود در قزوین، اکنون از طریق وب‌سایت فعال hafezmobil.com تجربهٔ دسترسی سریع به کاتالوگ محصولات، اطلاع‌رسانی قیمت و ثبت سفارش آنلاین را در اختیار مشتریان قرار می‌دهد.',
    deliverables: [
      'طراحی و پیاده‌سازی فروشگاه اینترنتی موبایل و لوازم جانبی',
      'ساختار دسته‌بندی و صفحهٔ مشخصات فنی محصولات',
      'بهینه‌سازی تجربهٔ کاربری و نمایش در موبایل',
      'بستر خرید آنلاین معتبر دارای نماد اعتماد الکترونیکی',
    ],
  },
  {
    slug: 'rojhani-store',
    index: '02',
    title: 'فروشگاه آنلاین پوشاک روجحانی',
    client: 'فروشگاه لباس روجحانی',
    industry: 'پوشاک، مد و عطر',
    year: 'آنلاین',
    duration: 'پلتفرم فعال',
    category: 'growth',
    categoryLabel: 'تبدیل و رشد',
    summary:
      'پلتفرم فروشگاهی و محتوایی برند پوشاک روجحانی شامل فروشگاه آنلاین پوشاک و عطر، مجلهٔ مد و استایل (Rojhani Journal) و دستیار هوشمند خرید «روجی».',
    headlineMetric: 'فروشگاه آنلاین + دستیار هوشمند خرید · rojhani.me',
    image: '/assets/editorial/case_rojhani_apparel_shot.jpg',
    imageAlt: 'اسکرین‌شات صفحهٔ اصلی وب‌سایت فروشگاه لباس روجحانی (rojhani.me)',
    linkedStages: ['conversion', 'intelligence', 'presence'],
    url: 'https://rojhani.me/',
    urlLabel: 'rojhani.me',
    metrics: [
      {
        value: '۱۳۹۲',
        label: 'آغاز فعالیت برند',
        context: 'طراحی، تولید و عرضهٔ پوشاک زنانه، مردانه، بچه‌گانه و عطر',
      },
      {
        value: '۲ شهر',
        label: 'شعب حضوری فعال',
        context: 'حضور در قزوین و تهران در کنار فروش اینترنتی',
      },
      {
        value: 'روجی',
        label: 'دستیار هوشمند خرید',
        context: 'راهنمایی انتخاب سایز و قیمت در کنار مجلهٔ استایل',
      },
    ],
    beforeAfter: [],
    challenge:
      'فروش آنلاین پوشاک بدون راهنمای دقیق سایز و هماهنگی میان شعب حضوری و تجربهٔ دیجیتال، تصمیم‌گیری خریدار را دشوار می‌کند و نرخ تردید پیش از ثبت سفارش را بالا می‌برد.',
    architecture:
      'وب‌سایت rojhani.me تجربهٔ فروشگاهی پوشاک و عطر را با مجلهٔ مد و استایل (Rojhani Journal) و دستیار هوشمند خرید «روجی» ترکیب می‌کند تا کاربر از مرحلهٔ الهام و شناخت استایل تا انتخاب سایز و ثبت سفارش همراهی شود.',
    outcome:
      'برند روجحانی حضور حضوری خود در قزوین و تهران را به یک پلتفرم یکپارچهٔ آنلاین متصل کرده و تجربهٔ خرید مدرن و تعاملی را در اختیار مخاطبان خود می‌گذارد.',
    deliverables: [
      'فروشگاه اینترنتی پوشاک زنانه، مردانه، بچه‌گانه و عطر',
      'بخش مجلهٔ مد و استایل (Rojhani Journal)',
      'یکپارچه‌سازی دستیار هوشمند خرید برای راهنمای سایز و قیمت',
      'تجربهٔ خرید ریسپانسیو و هم‌راستا با هویت برند',
    ],
  },
  {
    slug: 'sara-photography',
    index: '03',
    title: 'وبسایت خدمات عکاسی (استرالیا)',
    client: 'Sara Photography',
    industry: 'خدمات تخصصی عکاسی پرتره و خانواده',
    year: 'آنلاین',
    duration: 'پلتفرم فعال',
    category: 'brand',
    categoryLabel: 'برند و حضور',
    summary:
      'وبسایت انگلیسی‌زبان معرفی خدمات و نمونه‌آثار استودیو Sara Photography در استرالیا (میدل پارک، بریزبن) با تمرکز بر عکاسی خانواده، بارداری، نوزاد و زوج.',
    headlineMetric: 'حضور دیجیتال بین‌المللی در استرالیا · saraphotography.com.au',
    image: '/assets/editorial/case_sara_photography_shot.jpg',
    imageAlt: 'اسکرین‌شات صفحهٔ اصلی وب‌سایت خدمات عکاسی Sara Photography در استرالیا (saraphotography.com.au)',
    linkedStages: ['presence', 'connection', 'conversion'],
    url: 'https://saraphotography.com.au/',
    urlLabel: 'saraphotography.com.au',
    metrics: [
      {
        value: 'استرالیا',
        label: 'موقعیت و بازار هدف',
        context: 'میدل پارک، بریزبن (کوئینزلند)',
      },
      {
        value: '۶+',
        label: 'شاخه تخصصی عکاسی',
        context: 'خانواده، بارداری، نوزاد، کودک، زوج و کیک‌اسمش',
      },
      {
        value: 'EN',
        label: 'وبسایت بین‌المللی انگلیسی',
        context: 'معرفی پورتفولیو و مسیر ارتباط مستقیم برای رزرو جلسه',
      },
    ],
    beforeAfter: [],
    challenge:
      'یک استودیوی تخصصی عکاسی پرتره در بازار رقابتی استرالیا به حضور دیجیتالی نیاز دارد که لطافت نور، اصالت فضا و کیفیت واقعی تصاویر را بدون شلوغی بصری منتقل کند و راه ارتباط با مشتری را ساده سازد.',
    architecture:
      'ساختار وبسایت با زبان بصری روشن و آرام، گالری‌های تفکیک‌شده بر اساس نوع جلسهٔ عکاسی (بارداری، نوزاد، خانواده، زوج و کودک) و دسترسی مستقیم به اطلاعات تماس و هماهنگی رزرو شکل گرفته است.',
    outcome:
      'Sara Photography از طریق دامنهٔ saraphotography.com.au تصویری حرفه‌ای، منسجم و متناسب با استاندارد بازار استرالیا برای معرفی خدمات و جذب مشتریان محلی دارد.',
    deliverables: [
      'طراحی وبسایت انگلیسی‌زبان معرفی خدمات عکاسی',
      'ساختار گالری و دسته‌بندی جلسات بارداری، نوزاد، خانواده و زوج',
      'مسیر ارتباط مستقیم و شفاف برای رزرو جلسه',
      'بهینه‌سازی سرعت بارگذاری و نمایش تصاویر در موبایل و دسکتاپ',
    ],
  },
] as const;

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

export const SERVICE_STAGE_DETAILS: Readonly<Record<GrowthNodeId, ServiceStageDetail>> = {
  foundation: {
    timeline: '۴ تا ۶ هفته',
    idealFor: 'کسب‌وکارهایی که پیش از افزایش بودجهٔ جذب نیاز به تثبیت ساختار محصول و پیام دارند.',
    deliverables: [
      'عارضه‌یابی معماری محصول و نقشهٔ اولویت‌بندی گلوگاه‌ها',
      'تدوین شفاف پیشنهاد ارزش و جایگاه‌یابی هستهٔ کسب‌وکار',
      'طراحی استاندارد زیرساخت دیجیتال و آمادگی فنی برای رشد',
    ],
  },
  presence: {
    timeline: '۵ تا ۸ هفته',
    idealFor: 'برندهایی که به دنبال تمایز جدی در بازار و هویت دیجیتال حرفه‌ای هستند.',
    deliverables: [
      'معماری هویت بصری و زبان ارتباطی یکپارچه در کانال‌ها',
      'طراحی وب‌سایت و نقاط تماس کلیدی متناسب با جایگاه بازار',
      'ساختار محتوایی و سئوی پایه برای دیده‌شدن هدفمند',
    ],
  },
  connection: {
    timeline: '۴ تا ۶ هفته',
    idealFor: 'سازمان‌هایی که می‌خواهند مخاطبان اولیه را به جامعهٔ وفادار و قابل اتکا تبدیل کنند.',
    deliverables: [
      'نقشهٔ کامل سفر مشتری و طراحی نقاط تماس کلیدی',
      'معماری محتوای تخصصی و ارتباطات چرخهٔ عمر مشتری',
      'سیستم پیگیری و پرورش سرنخ‌ها تا مرحلهٔ تصمیم‌گیری',
    ],
  },
  conversion: {
    timeline: '۴ تا ۶ هفته',
    idealFor: 'تیم‌هایی که ترافیک مناسب دارند اما نرخ تبدیل و فروش متناسب با ظرفیت نیست.',
    deliverables: [
      'تحلیل رفتاری قیف تبدیل و شناسایی دقیق نقاط اصطکاک',
      'بازطراحی صفحات فرود، ثبت‌نام و جریان خرید یا درخواست مشاوره',
      'راه‌اندازی آزمایش‌های کنترل‌شده (A/B) برای بهبود نرخ تبدیل',
    ],
  },
  optimization: {
    timeline: 'پایش مداوم (فصلی)',
    idealFor: 'کسب‌وکارهای در حال رشد که با پیچیدگی عملیاتی و افت بهره‌وری روبه‌رو هستند.',
    deliverables: [
      'بهینه‌سازی جریان‌های کاری میان تیم‌های فروش، محصول و پشتیبانی',
      'کاهش هزینهٔ جذب و افزایش نرخ نگهداشت مشتریان فعلی',
      'تنظیم چرخه‌های بهبود دوهفته‌ای با معیارهای شفاف',
    ],
  },
  expansion: {
    timeline: '۶ تا ۱۰ هفته',
    idealFor: 'برندهایی با مدل اثبات‌شده که قصد ورود به بخش‌ها یا بازارهای تازه را دارند.',
    deliverables: [
      'تدوین الگوی مقیاس‌پذیری کانال‌های اثبات‌شدهٔ رشد',
      'تحلیل فرصت‌های بازار جدید و معماری ورود ساختارمند',
      'طراحی مسیر توسعهٔ خطوط محصول یا جریان‌های درآمدی مکمل',
    ],
  },
  intelligence: {
    timeline: '۶ تا ۸ هفته',
    idealFor: 'مدیرانی که به دنبال یکپارچه‌سازی داده‌ها و تصمیم‌گیری شفاف در کل سیستم هستند.',
    deliverables: [
      'طراحی مدل یکپارچهٔ شاخص‌های کلیدی (KPI) در تمام ۷ رکن',
      'پیاده‌سازی داشبوردهای مدیریتی زنده و حلقهٔ بازخورد داده',
      'مستندسازی فرآیند تصمیم‌گیری داده‌محور برای تیم‌های داخلی',
    ],
  },
};

export const ENGAGEMENT_STEPS = [
  {
    index: '01',
    title: 'ارزیابی و تشخیص ریشه‌ای',
    duration: 'هفتهٔ اول تا دوم',
    description:
      'بررسی وضعیت فعلی محصول، قیف فروش، پیام برند و داده‌ها برای شناسایی گلوگاه اصلی که بیشترین اثر را بر رشد دارد.',
  },
  {
    index: '02',
    title: 'طراحی معماری و نقشهٔ اجرا',
    duration: 'هفتهٔ سوم',
    description:
      'تعیین ایستگاه‌های اولویت‌دار، تعریف شاخص‌های سنجش‌پذیر موفقیت و تقسیم برنامه به فازهای کوتاه و قابل ارزیابی.',
  },
  {
    index: '03',
    title: 'اجرای هماهنگ میان تخصص‌ها',
    duration: 'فازهای دوهفته‌ای',
    description:
      'پیاده‌سازی هم‌زمان تغییرات طراحی، محصول، محتوا و زیرساخت همراه با تیم داخلی شما بدون ایجاد اختلال در عملیات روزمره.',
  },
  {
    index: '04',
    title: 'اندازه‌گیری و کالیبراسیون مستمر',
    duration: 'چرخهٔ ماهانه',
    description:
      'بازخوانی نتایج واقعی، انتقال دانش به تیم سازمان و تنظیم گام بعدی رشد بر اساس شواهد عددی به‌دست‌آمده.',
  },
] as const;

export const TEAM_MEMBERS = [
  {
    index: '01',
    name: 'امیر آقاجانی',
    role: 'Tech',
    focus: 'معماری فنی، توسعهٔ محصول، زیرساخت‌های دیجیتال و یکپارچه‌سازی سیستم‌های هوشمند و داده.',
    avatar: '/assets/team/amir-aghajani.jpg',
    initials: 'ا.آ',
  },
  {
    index: '02',
    name: 'آیناز نوری',
    role: 'Sales',
    focus: 'توسعهٔ فروش، طراحی قیف تبدیل، مذاکرات تجاری و مدیریت ارتباط و رشد مشتریان.',
    avatar: '/assets/team/aynaz-nouri.jpg',
    initials: 'آ.ن',
  },
  {
    index: '03',
    name: 'آرین نوری',
    role: 'Marketing',
    focus: 'استراتژی بازاریابی، جایگاه‌یابی برند، جذب مخاطب هدفمند و مدیریت کمپین‌های رشد.',
    avatar: '/assets/team/arian-nouri.jpg',
    initials: 'آ.ن',
  },
] as const;

export const ABOUT_STANDARDS = [
  {
    title: 'ساختار پیش از شتاب',
    detail: 'هیچ کمپین یا هزینهٔ مقیاس‌دهی را پیش از اطمینان از آمادگی زیرساخت و قیف تبدیل آغاز نمی‌کنیم.',
  },
  {
    title: 'معیارهای شفاف و قابل سنجش',
    detail: 'هر پروژه با شاخص‌های عددی روشن و بازهٔ زمانی مشخص تعریف می‌شود، نه وعده‌های کلی.',
  },
  {
    title: 'انتقال دانش به تیم داخلی',
    detail: 'خروجی همکاری صرفاً یک فایل یا وب‌سایت نیست؛ سیستمی مستند است که تیم شما مالک آن می‌شود.',
  },
  {
    title: 'تمرکز روی پروژه‌های منتخب',
    detail: 'در هر فصل با تعداد محدودی سازمان همکاری می‌کنیم تا تیم ارشد مستقیماً در اجرا حضور داشته باشد.',
  },
] as const;

export const SERVICES_FAQ: readonly FaqItem[] = [
  {
    id: 'faq-single-stage',
    question: 'آیا لازم است تمام هفت ایستگاه رشد را هم‌زمان اجرا کنیم؟',
    answer:
      'خیر. مدل هفت ایستگاهی نقشهٔ کلان تشخیص است تا ارتباط اجزا گم نشود. در عمل، پس از جلسهٔ ارزیابی، دقیقاً از همان ۱ یا ۲ ایستگاهی شروع می‌کنیم که امروز بیشترین گلوگاه رشد کسب‌وکار شما هستند.',
  },
  {
    id: 'faq-team-collaboration',
    question: 'نحوهٔ همکاری نوراتیم با تیم فنی یا بازاریابی داخلی ما چگونه است؟',
    answer:
      'نوراتیم در کنار تیم داخلی شما کار می‌کند، نه به‌جای آن. ما معماری، استانداردها و بخش‌های تخصصی اجرا را پیش می‌بریم و در تمام مراحل، مستندسازی و همگام‌سازی هفتگی با تیم شما انجام می‌شود.',
  },
  {
    id: 'faq-timeline',
    question: 'معمولاً چه زمانی اولین نتایج ملموس پروژه دیده می‌شود؟',
    answer:
      'نخستین خروجی‌های ساختاری و نقشهٔ اولویت‌ها در ۲ هفتهٔ اول آماده می‌شود. بسته به نوع پروژه، اثرگذاری مستقیم روی نرخ تبدیل، کیفیت سرنخ یا بهره‌وری فرآیندها معمولاً بین ۶ تا ۱۲ هفته پس از شروع اجرا قابل اندازه‌گیری است.',
  },
  {
    id: 'faq-pricing',
    question: 'مدل برآورد هزینه و قرارداد همکاری به چه صورت است؟',
    answer:
      'بر اساس دامنهٔ پروژه، همکاری به‌صورت فازبندی‌شده (پروژه‌ای با خروجی مشخص) یا همراهی فصلی (پایش و بهینه‌سازی مستمر) تعریف می‌شود. برآورد دقیق پس از جلسهٔ ارزیابی اولیه و بررسی وضعیت فعلی ارائه می‌گردد.',
  },
] as const;

export const CONTACT_FAQ: readonly FaqItem[] = [
  {
    id: 'contact-faq-session',
    question: 'در جلسهٔ ارزیابی اولیه دقیقاً چه مواردی بررسی می‌شود؟',
    answer:
      'این جلسه ۳۰ تا ۴۵ دقیقه است و بدون ارائهٔ تبلیغاتی برگزار می‌شود. وضعیت فعلی محصول، کانال‌های جذب و گلوگاه اصلی شما را مرور می‌کنیم و پیشنهاد روشن خود را برای اولویت‌های سه‌ماههٔ آینده در میان می‌گذاریم.',
  },
  {
    id: 'contact-faq-nda',
    question: 'آیا امکان امضای توافق‌نامهٔ محرمانگی (NDA) پیش از اشتراک داده‌ها وجود دارد؟',
    answer:
      'بله. تمامی اطلاعات، آمارها و مستندات سازمان شما به‌صورت محرمانه نگهداری می‌شوند و در صورت نیاز، پیش از جلسهٔ اول توافق‌نامهٔ محرمانگی رسمی امضا می‌شود.',
  },
  {
    id: 'contact-faq-prep',
    question: 'پیش از ارسال فرم چه اطلاعاتی بهتر است بنویسیم؟',
    answer:
      'کافی است در چند خط کوتاه، حوزهٔ فعالیت سازمان، مهم‌ترین چالش فعلی (مثلاً افت نرخ تبدیل، بازطراحی برند یا یکپارچه‌سازی داده) و بازهٔ زمانی مدنظرتان را بنویسید.',
  },
] as const;
