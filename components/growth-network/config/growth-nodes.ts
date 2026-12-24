export type GrowthNodeId =
  | 'foundation'
  | 'presence'
  | 'connection'
  | 'conversion'
  | 'optimization'
  | 'expansion'
  | 'intelligence';

export type NodeAccentRole = 'violet' | 'blue' | 'cyan' | 'spark';

export interface Vec3Tuple {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface FloatingMotionConfig {
  readonly amplitudeX: number;
  readonly amplitudeY: number;
  readonly amplitudeZ: number;
  readonly frequencyX: number;
  readonly frequencyY: number;
  readonly frequencyZ: number;
  readonly phase: number;
  readonly rotationSpeedY: number;
  readonly tiltAmplitude: number;
}

export interface GrowthNodeConfig {
  readonly id: GrowthNodeId;
  readonly stageNumber: string;
  readonly stageIndex: number;
  readonly name: string;
  readonly faName: string;
  readonly headline: string;
  readonly concept: string;
  readonly capabilityDetail: string;
  readonly accent: NodeAccentRole;
  readonly initialPosition: Vec3Tuple;
  readonly targetPosition: Vec3Tuple;
  readonly activationStart: number;
  readonly activationEnd: number;
  readonly moveStart: number;
  readonly moveEnd: number;
  readonly focusProgress: number;
  readonly contentStart: number;
  readonly contentEnd: number;
  readonly floating: FloatingMotionConfig;
  readonly relatedNodes: readonly GrowthNodeId[];
}

export const GROWTH_NODES: readonly GrowthNodeConfig[] = [
  {
    id: 'foundation',
    stageNumber: '01',
    stageIndex: 0,
    name: 'FOUNDATION',
    faName: 'زیرساخت',
    headline: 'ساختار پایدار برای رشد بلندمدت بسازید.',
    concept: 'معماری کسب‌وکار، شفافیت پیشنهاد ارزش و آمادگی زیرساخت دیجیتال پیش از مقیاس‌پذیری.',
    capabilityDetail:
      'ساختار محصول، اولویت‌های تجاری و زیرساخت فنی را پیش از افزایش بودجهٔ بازاریابی هم‌راستا و مستحکم می‌کند.',
    accent: 'blue',
    initialPosition: { x: -5.25, y: -2.15, z: 1.65 },
    targetPosition: { x: -3.55, y: -1.35, z: 0.45 },
    activationStart: 0.11,
    activationEnd: 0.25,
    moveStart: 0.12,
    moveEnd: 0.42,
    focusProgress: 0.19,
    contentStart: 0.12,
    contentEnd: 0.26,
    floating: {
      amplitudeX: 0.14,
      amplitudeY: 0.22,
      amplitudeZ: 0.14,
      frequencyX: 0.42,
      frequencyY: 0.61,
      frequencyZ: 0.37,
      phase: 0.3,
      rotationSpeedY: 0.14,
      tiltAmplitude: 0.06,
    },
    relatedNodes: ['presence', 'optimization'],
  },
  {
    id: 'presence',
    stageNumber: '02',
    stageIndex: 1,
    name: 'PRESENCE',
    faName: 'حضور برند',
    headline: 'برند خود را در جایگاه درست بازار تثبیت کنید.',
    concept: 'جایگاه‌یابی متمایز، هویت دیجیتال منسجم و دیده‌شدن هدفمند در برابر مخاطبان کلیدی.',
    capabilityDetail:
      'هویت بصری، پیام برند و حضور در کانال‌های اصلی را حول تقاضای واقعی و جایگاه رقابتی متمایز هم‌جهت می‌کند.',
    accent: 'blue',
    initialPosition: { x: -4.15, y: 2.55, z: -1.95 },
    targetPosition: { x: -2.55, y: 1.55, z: -0.35 },
    activationStart: 0.24,
    activationEnd: 0.37,
    moveStart: 0.24,
    moveEnd: 0.54,
    focusProgress: 0.31,
    contentStart: 0.26,
    contentEnd: 0.35,
    floating: {
      amplitudeX: 0.16,
      amplitudeY: 0.2,
      amplitudeZ: 0.14,
      frequencyX: 0.48,
      frequencyY: 0.55,
      frequencyZ: 0.41,
      phase: 1.55,
      rotationSpeedY: 0.16,
      tiltAmplitude: 0.05,
    },
    relatedNodes: ['foundation', 'connection', 'expansion'],
  },
  {
    id: 'connection',
    stageNumber: '03',
    stageIndex: 2,
    name: 'CONNECTION',
    faName: 'ارتباط با مخاطب',
    headline: 'رابطه‌ای معنادار و پایدار با مخاطبان بسازید.',
    concept: 'معماری اعتماد، تعامل مستمر و نقاط تماس هدفمند در طول سفر مشتری.',
    capabilityDetail:
      'دیده‌شدن اولیه را از طریق محتوای دقیق، ارتباطات چرخهٔ عمر و تجربهٔ منسجم به اعتماد ماندگار تبدیل می‌کند.',
    accent: 'cyan',
    initialPosition: { x: 0.85, y: 2.85, z: -2.65 },
    targetPosition: { x: -0.15, y: 2.05, z: 0.65 },
    activationStart: 0.33,
    activationEnd: 0.46,
    moveStart: 0.32,
    moveEnd: 0.62,
    focusProgress: 0.4,
    contentStart: 0.35,
    contentEnd: 0.44,
    floating: {
      amplitudeX: 0.15,
      amplitudeY: 0.22,
      amplitudeZ: 0.16,
      frequencyX: 0.39,
      frequencyY: 0.58,
      frequencyZ: 0.44,
      phase: 2.65,
      rotationSpeedY: 0.13,
      tiltAmplitude: 0.07,
    },
    relatedNodes: ['presence', 'conversion', 'intelligence'],
  },
  {
    id: 'conversion',
    stageNumber: '04',
    stageIndex: 3,
    name: 'CONVERSION',
    faName: 'تبدیل',
    headline: 'تعامل مخاطبان را به نتایج تجاری ملموس تبدیل کنید.',
    concept: 'طراحی مسیرهای تصمیم‌گیری شفاف، کاهش اصطکاک و همگرایی به سمت اقدام تجاری.',
    capabilityDetail:
      'مسیر ورود مخاطب را با تجربهٔ کاربری دقیق و قیف‌های مهندسی‌شده به سرنخ کیفی و درآمد قابل سنجش متصل می‌کند.',
    accent: 'spark',
    initialPosition: { x: -1.05, y: 0.45, z: 2.55 },
    targetPosition: { x: 0.3, y: -0.05, z: 1.05 },
    activationStart: 0.44,
    activationEnd: 0.59,
    moveStart: 0.42,
    moveEnd: 0.72,
    focusProgress: 0.52,
    contentStart: 0.44,
    contentEnd: 0.6,
    floating: {
      amplitudeX: 0.14,
      amplitudeY: 0.18,
      amplitudeZ: 0.14,
      frequencyX: 0.44,
      frequencyY: 0.52,
      frequencyZ: 0.38,
      phase: 3.7,
      rotationSpeedY: 0.15,
      tiltAmplitude: 0.05,
    },
    relatedNodes: ['connection', 'optimization', 'expansion'],
  },
  {
    id: 'optimization',
    stageNumber: '05',
    stageIndex: 4,
    name: 'OPTIMIZATION',
    faName: 'بهینه‌سازی',
    headline: 'سیستم‌های پشت عملکرد کسب‌وکار را ارتقا دهید.',
    concept: 'بهره‌وری عملیاتی، کالیبراسیون مستمر فرآیندها و چرخه‌های بهبود دقیق.',
    capabilityDetail:
      'فرآیندها، جریان‌های کاری و تخصیص منابع را پیوسته تنظیم می‌کند تا هر چرخه به جای پیچیدگی، کارایی بیشتری بسازد.',
    accent: 'cyan',
    initialPosition: { x: 1.95, y: -2.75, z: -1.85 },
    targetPosition: { x: -0.85, y: -1.85, z: -0.65 },
    activationStart: 0.58,
    activationEnd: 0.71,
    moveStart: 0.56,
    moveEnd: 0.82,
    focusProgress: 0.65,
    contentStart: 0.6,
    contentEnd: 0.69,
    floating: {
      amplitudeX: 0.14,
      amplitudeY: 0.19,
      amplitudeZ: 0.15,
      frequencyX: 0.36,
      frequencyY: 0.54,
      frequencyZ: 0.43,
      phase: 4.5,
      rotationSpeedY: 0.12,
      tiltAmplitude: 0.06,
    },
    relatedNodes: ['foundation', 'conversion', 'expansion', 'intelligence'],
  },
  {
    id: 'expansion',
    stageNumber: '06',
    stageIndex: 5,
    name: 'EXPANSION',
    faName: 'توسعه و مقیاس',
    headline: 'دامنهٔ اثرگذاری و ظرفیت رشد خود را گسترش دهید.',
    concept: 'ورود ساختارمند به بازارهای جدید و مقیاس‌دهی کانال‌های اثبات‌شده.',
    capabilityDetail:
      'الگوهای موفق رشد را به بخش‌های تازهٔ بازار، کانال‌های مکمل و جریان‌های درآمدی جدید تعمیم می‌دهد.',
    accent: 'blue',
    initialPosition: { x: 5.15, y: -1.45, z: 1.55 },
    targetPosition: { x: 2.85, y: -1.0, z: 0.25 },
    activationStart: 0.68,
    activationEnd: 0.81,
    moveStart: 0.64,
    moveEnd: 0.88,
    focusProgress: 0.74,
    contentStart: 0.69,
    contentEnd: 0.78,
    floating: {
      amplitudeX: 0.16,
      amplitudeY: 0.21,
      amplitudeZ: 0.14,
      frequencyX: 0.45,
      frequencyY: 0.57,
      frequencyZ: 0.39,
      phase: 5.2,
      rotationSpeedY: 0.15,
      tiltAmplitude: 0.06,
    },
    relatedNodes: ['presence', 'conversion', 'optimization', 'intelligence'],
  },
  {
    id: 'intelligence',
    stageNumber: '07',
    stageIndex: 6,
    name: 'INTELLIGENCE',
    faName: 'هوشمندی',
    headline: 'داده‌ها، سیستم‌ها و تصمیم‌های استراتژیک را به هم متصل کنید.',
    concept: 'حکمرانی داده‌محور، حلقه‌های بازخورد زنده و یکپارچگی تصمیم‌گیری.',
    capabilityDetail:
      'داده‌های عملکردی سراسر هفت رکن را یکپارچه می‌کند تا تصمیم‌های مدیریتی بر پایهٔ تصویر واقعی سیستم گرفته شوند.',
    accent: 'violet',
    initialPosition: { x: 4.65, y: 2.35, z: -0.95 },
    targetPosition: { x: 3.15, y: 1.45, z: -0.45 },
    activationStart: 0.78,
    activationEnd: 0.91,
    moveStart: 0.74,
    moveEnd: 0.93,
    focusProgress: 0.85,
    contentStart: 0.78,
    contentEnd: 0.91,
    floating: {
      amplitudeX: 0.15,
      amplitudeY: 0.2,
      amplitudeZ: 0.15,
      frequencyX: 0.41,
      frequencyY: 0.59,
      frequencyZ: 0.36,
      phase: 0.95,
      rotationSpeedY: 0.14,
      tiltAmplitude: 0.05,
    },
    relatedNodes: ['connection', 'optimization', 'expansion'],
  },
] as const;

export const GROWTH_NODE_MAP: Readonly<Record<GrowthNodeId, GrowthNodeConfig>> =
  GROWTH_NODES.reduce(
    (acc, node) => {
      acc[node.id] = node;
      return acc;
    },
    {} as Record<GrowthNodeId, GrowthNodeConfig>,
  );

export function getActiveContentStage(progress: number): {
  mode: 'discovery' | 'node' | 'ecosystem';
  nodeIndex: number;
} {
  if (progress < 0.12) {
    return { mode: 'discovery', nodeIndex: -1 };
  }
  if (progress >= 0.91) {
    return { mode: 'ecosystem', nodeIndex: -1 };
  }
  for (let i = 0; i < GROWTH_NODES.length; i++) {
    const node = GROWTH_NODES[i];
    if (progress >= node.contentStart && progress < node.contentEnd) {
      return { mode: 'node', nodeIndex: i };
    }
  }
  return { mode: 'node', nodeIndex: GROWTH_NODES.length - 1 };
}
