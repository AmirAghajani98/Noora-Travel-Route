import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
  type Vec3Tuple,
} from '@/components/growth-network/config/growth-nodes';
import { GROWTH_COLORS, NODE_BRAND_HEX } from '@/components/growth-network/config/scene-settings';

export type JourneyStageKind = 'hero' | 'pathway' | 'growth-node' | 'ecosystem' | 'destination';

export interface JourneyCameraKeyframe {
  readonly progress: number;
  readonly position: Vec3Tuple;
  readonly target: Vec3Tuple;
  readonly fovOffset: number;
  readonly accentHex: number;
  readonly fogDensity: number;
  readonly stageId: string;
}

export interface JourneyLandmarkConfig {
  readonly nodeId: GrowthNodeId;
  readonly journeyPosition: Vec3Tuple;
  readonly ecosystemPosition: Vec3Tuple;
  readonly approachStart: number;
  readonly approachEnd: number;
  readonly stageStart: number;
  readonly stageEnd: number;
  readonly focusProgress: number;
  readonly accentHex: number;
}

export interface JourneyStageDescriptor {
  readonly id: string;
  readonly kind: JourneyStageKind;
  readonly nodeId?: GrowthNodeId;
  readonly indexLabel: string;
  readonly title: string;
  readonly headline: string;
  readonly description: string;
  readonly start: number;
  readonly end: number;
  readonly focusProgress: number;
  readonly accentHex: number;
}

/**
 * Summit anchor at the peak of the ascending 3D digital growth trajectory.
 */
export const ECOSYSTEM_CENTER: Vec3Tuple = { x: 0, y: 9.6, z: -108 };

/**
 * Ascending S-curve digital growth trajectory rising smoothly from y = -2.1 at the
 * Hero entrance up to y = +8.5 at the Integrated Ecosystem summit — visually embodying
 * a continuous, minimal technological growth curve in three-dimensional space.
 */
export const JOURNEY_PATH_POINTS: readonly Vec3Tuple[] = [
  { x: 0.0, y: -2.1, z: 26.0 },
  { x: 0.0, y: -1.75, z: 14.0 },
  { x: -1.0, y: -0.95, z: 2.0 },
  { x: -2.35, y: 0.1, z: -10.0 },
  { x: 2.1, y: 1.35, z: -24.0 },
  { x: -1.95, y: 2.65, z: -38.0 },
  { x: 0.45, y: 3.9, z: -52.0 },
  { x: 2.35, y: 5.15, z: -66.0 },
  { x: -1.85, y: 6.4, z: -80.0 },
  { x: 1.35, y: 7.65, z: -94.0 },
  { x: 0.0, y: 8.45, z: -108.0 },
];

function accentHexForNode(nodeId: GrowthNodeId): number {
  return NODE_BRAND_HEX[nodeId];
}

/**
 * Deterministic ascending spatial coordinates for the 7 primary business-growth
 * landmarks along the rising minimal digital trajectory.
 */
export const JOURNEY_LANDMARKS: readonly JourneyLandmarkConfig[] = [
  {
    nodeId: 'foundation',
    journeyPosition: { x: -3.15, y: 1.15, z: -10.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.foundation.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.foundation.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.foundation.targetPosition.z,
    },
    approachStart: 0.11,
    approachEnd: 0.23,
    stageStart: 0.16,
    stageEnd: 0.25,
    focusProgress: 0.205,
    accentHex: accentHexForNode('foundation'),
  },
  {
    nodeId: 'presence',
    journeyPosition: { x: 3.0, y: 2.45, z: -24.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.presence.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.presence.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.presence.targetPosition.z,
    },
    approachStart: 0.21,
    approachEnd: 0.32,
    stageStart: 0.25,
    stageEnd: 0.34,
    focusProgress: 0.295,
    accentHex: accentHexForNode('presence'),
  },
  {
    nodeId: 'connection',
    journeyPosition: { x: -2.85, y: 3.75, z: -38.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.connection.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.connection.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.connection.targetPosition.z,
    },
    approachStart: 0.3,
    approachEnd: 0.41,
    stageStart: 0.34,
    stageEnd: 0.43,
    focusProgress: 0.385,
    accentHex: accentHexForNode('connection'),
  },
  {
    nodeId: 'conversion',
    journeyPosition: { x: 0.95, y: 5.0, z: -52.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.conversion.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.conversion.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.conversion.targetPosition.z,
    },
    approachStart: 0.39,
    approachEnd: 0.5,
    stageStart: 0.43,
    stageEnd: 0.52,
    focusProgress: 0.475,
    accentHex: accentHexForNode('conversion'),
  },
  {
    nodeId: 'optimization',
    journeyPosition: { x: 3.15, y: 6.25, z: -66.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.optimization.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.optimization.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.optimization.targetPosition.z,
    },
    approachStart: 0.48,
    approachEnd: 0.59,
    stageStart: 0.52,
    stageEnd: 0.61,
    focusProgress: 0.565,
    accentHex: accentHexForNode('optimization'),
  },
  {
    nodeId: 'expansion',
    journeyPosition: { x: -2.65, y: 7.5, z: -80.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.expansion.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.expansion.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.expansion.targetPosition.z,
    },
    approachStart: 0.57,
    approachEnd: 0.68,
    stageStart: 0.61,
    stageEnd: 0.7,
    focusProgress: 0.655,
    accentHex: accentHexForNode('expansion'),
  },
  {
    nodeId: 'intelligence',
    journeyPosition: { x: 2.15, y: 8.75, z: -94.0 },
    ecosystemPosition: {
      x: ECOSYSTEM_CENTER.x + GROWTH_NODE_MAP.intelligence.targetPosition.x,
      y: ECOSYSTEM_CENTER.y + GROWTH_NODE_MAP.intelligence.targetPosition.y,
      z: ECOSYSTEM_CENTER.z + GROWTH_NODE_MAP.intelligence.targetPosition.z,
    },
    approachStart: 0.66,
    approachEnd: 0.77,
    stageStart: 0.7,
    stageEnd: 0.79,
    focusProgress: 0.745,
    accentHex: accentHexForNode('intelligence'),
  },
] as const;

export const JOURNEY_LANDMARK_MAP: Readonly<Record<GrowthNodeId, JourneyLandmarkConfig>> =
  JOURNEY_LANDMARKS.reduce(
    (acc, lm) => {
      acc[lm.nodeId] = lm;
      return acc;
    },
    {} as Record<GrowthNodeId, JourneyLandmarkConfig>,
  );

/**
 * Narrative stages surfaced in the subordinate Persian RTL HUD and accessible DOM outline.
 */
export const JOURNEY_STAGES: readonly JourneyStageDescriptor[] = [
  {
    id: 'hero',
    kind: 'hero',
    indexLabel: 'NOORATEAM · معماری رشد دیجیتال',
    title: 'نقطه آغاز',
    headline: 'مسیر صعودی رشد؛ مهندسی‌شده در فضایی دیجیتال و مینیمال.',
    description:
      'با اسکرول، در امتداد یک مسیر تکنولوژیک از هفت ایستگاه کلیدی رشد عبور کنید؛ جایی که زیرساخت، برند، ارتباط، تبدیل، بهینه‌سازی، مقیاس‌پذیری و هوشمندی به یک سیستم یکپارچه می‌رسند.',
    start: 0.0,
    end: 0.09,
    focusProgress: 0.0,
    accentHex: GROWTH_COLORS.primaryIndigoHex,
  },
  {
    id: 'pathway',
    kind: 'pathway',
    indexLabel: 'شروع مسیر رشد · GROWTH TRAJECTORY',
    title: 'مسیر آغاز می‌شود',
    headline: 'رشد یک اقدام پراکنده نیست؛ یک مسیر پیوسته و صعودی است.',
    description:
      'در طول این مسیر دیجیتال، هر رکن به ترتیب شکل می‌گیرد، تثبیت می‌شود و آمادهٔ اتصال به شبکهٔ یکپارچهٔ کسب‌وکار شما می‌شود.',
    start: 0.09,
    end: 0.16,
    focusProgress: 0.125,
    accentHex: GROWTH_COLORS.secondaryCyanHex,
  },
  ...GROWTH_NODES.map((node) => {
    const lm = JOURNEY_LANDMARK_MAP[node.id];
    return {
      id: node.id,
      kind: 'growth-node' as const,
      nodeId: node.id,
      indexLabel: `${node.stageNumber} / ${node.faName} · ${node.name}`,
      title: node.faName,
      headline: node.headline,
      description: node.concept,
      start: lm.stageStart,
      end: lm.stageEnd,
      focusProgress: lm.focusProgress,
      accentHex: lm.accentHex,
    };
  }),
  {
    id: 'ecosystem',
    kind: 'ecosystem',
    indexLabel: '07 / 07 · اکوسیستم یکپارچه',
    title: 'یک سیستم متصل',
    headline: 'یک سیستم متصل؛ ساخته‌شده برای رشد پایدار.',
    description:
      'تمامی هفت رکن رشد در قلهٔ مسیر همگرا می‌شوند و با ۱۱ پیوند ساختاری، موتور رشد یکپارچه و هوشمند کسب‌وکار شما را تشکیل می‌دهند.',
    start: 0.79,
    end: 0.92,
    focusProgress: 0.865,
    accentHex: GROWTH_COLORS.primaryBlueBrightHex,
  },
  {
    id: 'destination',
    kind: 'destination',
    indexLabel: 'مقصد نهایی · همکاری با NOORATEAM',
    title: 'گام بعدی رشد شما',
    headline: 'آمادهٔ طراحی مسیر رشد یکپارچهٔ کسب‌وکار خود هستید؟',
    description:
      'در ادامه خدمات تخصصی نوراتیم، رویکرد اجرایی ما و فرم گفت‌وگوی استراتژیک در دسترس شماست.',
    start: 0.92,
    end: 1.0,
    focusProgress: 0.97,
    accentHex: GROWTH_COLORS.aiVioletHex,
  },
];

/**
 * Ascending camera keyframes climbing steadily along the minimal digital growth path
 * so every scroll step communicates upward momentum, precision, and architectural clarity.
 */
export const CAMERA_KEYFRAMES: readonly JourneyCameraKeyframe[] = [
  // 0.00 — Hero entrance looking slightly upward along the ascending digital growth trajectory
  {
    progress: 0.0,
    position: { x: 0.0, y: 0.95, z: 27.6 },
    target: { x: 0.0, y: 0.65, z: 4.0 },
    fovOffset: 0,
    accentHex: GROWTH_COLORS.primaryIndigoHex,
    fogDensity: 0.0155,
    stageId: 'hero',
  },
  // 0.12 — Gliding onto the ascending pathway through the minimal geometric gateway
  {
    progress: 0.12,
    position: { x: -0.3, y: 1.2, z: 10.6 },
    target: { x: -1.35, y: 1.05, z: -8.0 },
    fovOffset: 2.0,
    accentHex: GROWTH_COLORS.secondaryCyanHex,
    fogDensity: 0.0165,
    stageId: 'pathway',
  },
  // 0.205 — Stage 01: Foundation (Primary Indigo)
  {
    progress: 0.205,
    position: { x: -0.15, y: 1.95, z: -2.3 },
    target: { x: -2.55, y: 1.15, z: -10.4 },
    fovOffset: 0.5,
    accentHex: NODE_BRAND_HEX.foundation,
    fogDensity: 0.017,
    stageId: 'foundation',
  },
  // 0.295 — Stage 02: Presence (Primary Blue)
  {
    progress: 0.295,
    position: { x: 0.3, y: 3.15, z: -16.3 },
    target: { x: 2.45, y: 2.45, z: -24.4 },
    fovOffset: 1.0,
    accentHex: NODE_BRAND_HEX.presence,
    fogDensity: 0.017,
    stageId: 'presence',
  },
  // 0.385 — Stage 03: Connection (Automation Cyan)
  {
    progress: 0.385,
    position: { x: -0.15, y: 4.45, z: -30.4 },
    target: { x: -2.25, y: 3.75, z: -38.4 },
    fovOffset: 0.5,
    accentHex: NODE_BRAND_HEX.connection,
    fogDensity: 0.017,
    stageId: 'connection',
  },
  // 0.475 — Stage 04: Conversion (Spark Orange)
  {
    progress: 0.475,
    position: { x: -0.75, y: 5.7, z: -44.6 },
    target: { x: 0.7, y: 5.0, z: -52.3 },
    fovOffset: -0.5,
    accentHex: NODE_BRAND_HEX.conversion,
    fogDensity: 0.016,
    stageId: 'conversion',
  },
  // 0.565 — Stage 05: Optimization (Secondary Cyan)
  {
    progress: 0.565,
    position: { x: 0.4, y: 6.95, z: -58.5 },
    target: { x: 2.55, y: 6.25, z: -66.3 },
    fovOffset: 0.5,
    accentHex: NODE_BRAND_HEX.optimization,
    fogDensity: 0.0165,
    stageId: 'optimization',
  },
  // 0.655 — Stage 06: Expansion (Primary Blue)
  {
    progress: 0.655,
    position: { x: 0.1, y: 8.2, z: -72.5 },
    target: { x: -2.1, y: 7.5, z: -80.3 },
    fovOffset: 1.2,
    accentHex: NODE_BRAND_HEX.expansion,
    fogDensity: 0.016,
    stageId: 'expansion',
  },
  // 0.745 — Stage 07: Intelligence (AI Violet)
  {
    progress: 0.745,
    position: { x: -0.45, y: 9.45, z: -86.5 },
    target: { x: 1.65, y: 8.75, z: -94.4 },
    fovOffset: 0.5,
    accentHex: NODE_BRAND_HEX.intelligence,
    fogDensity: 0.014,
    stageId: 'intelligence',
  },
  // 0.865 — Integrated Ecosystem Summit
  {
    progress: 0.865,
    position: { x: 0.0, y: 10.1, z: -94.6 },
    target: { x: 0.0, y: 9.6, z: -108.0 },
    fovOffset: 0.0,
    accentHex: GROWTH_COLORS.primaryBlueBrightHex,
    fogDensity: 0.0105,
    stageId: 'ecosystem',
  },
  // 1.00 — Final Destination Summit Horizon
  {
    progress: 1.0,
    position: { x: 0.0, y: 10.7, z: -92.8 },
    target: { x: 0.0, y: 9.55, z: -108.0 },
    fovOffset: -1.0,
    accentHex: GROWTH_COLORS.aiVioletHex,
    fogDensity: 0.0095,
    stageId: 'destination',
  },
];

export function getActiveJourneyStage(progress: number): JourneyStageDescriptor {
  for (let i = 0; i < JOURNEY_STAGES.length; i++) {
    const stage = JOURNEY_STAGES[i];
    if (progress >= stage.start && progress < stage.end) {
      return stage;
    }
  }
  return JOURNEY_STAGES[JOURNEY_STAGES.length - 1];
}
