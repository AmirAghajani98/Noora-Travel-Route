export type ViewportTier = 'desktop' | 'tablet' | 'mobile';

export interface ResponsiveScenePreset {
  tier: ViewportTier;
  fov: number;
  cameraBaseZ: number;
  cameraBaseY: number;
  cameraFinalZ: number;
  cameraFinalY: number;
  nodeScale: number;
  initialSpreadX: number;
  initialSpreadY: number;
  initialSpreadZ: number;
  targetSpreadX: number;
  targetSpreadY: number;
  targetSpreadZ: number;
  particleCount: number;
  maxDpr: number;
  cameraOffsetX: number;
  cameraOffsetY: number;
}

export const GROWTH_COLORS = {
  bg: '#0B1120',
  bgHex: 0x0b1120,
  bgSecondary: '#131C31',
  atmosphere: '#1B2640',
  atmosphereHex: 0x1b2640,

  // Authoritative brand role tokens
  primaryIndigo: '#1D40B5',
  primaryIndigoHex: 0x1d40b5,
  primaryBlue: '#2550E5',
  primaryBlueHex: 0x2550e5,
  primaryBlueBright: '#6B8EFF',
  primaryBlueBrightHex: 0x6b8eff,
  secondaryCyan: '#008DA6',
  secondaryCyanHex: 0x008da6,
  secondaryCyanBright: '#22C7E5',
  secondaryCyanBrightHex: 0x22c7e5,
  sparkOrange: '#FF6B1A',
  sparkOrangeHex: 0xff6b1a,
  sparkOrangeLight: '#C84600',
  sparkOrangeLightHex: 0xc84600,
  aiViolet: '#A78BFA',
  aiVioletHex: 0xa78bfa,
  aiVioletLight: '#6D28D9',
  aiVioletLightHex: 0x6d28d9,

  // Legacy role keys mapped to new semantic system
  violet: '#A78BFA',
  violetHex: 0xa78bfa,
  purple: '#6D28D9',
  purpleHex: 0x6d28d9,
  blue: '#6B8EFF',
  blueHex: 0x6b8eff,
  cyan: '#22C7E5',
  cyanHex: 0x22c7e5,
  spark: '#FF6B1A',
  sparkHex: 0xff6b1a,

  metalDarkHex: 0x131c31,
  metalMidHex: 0x1b2640,
  metalRimHex: 0x64748b,
  glassTintHex: 0x0b1120,

  textPrimary: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export const NODE_BRAND_HEX = {
  foundation: 0x3d6bff, // Primary Indigo Blue (Dark visibility)
  presence: 0x6b8eff, // Primary Blue
  connection: 0x22c7e5, // Automation Cyan
  conversion: 0xff6b1a, // Spark Orange CTA
  optimization: 0x22c7e5, // Secondary Cyan
  expansion: 0x6b8eff, // Primary Blue
  intelligence: 0xa78bfa, // AI Violet (exclusive)
} as const;

export const NODE_BRAND_LIGHT_HEX = {
  foundation: 0x1d40b5, // Primary 700
  presence: 0x2550e5, // Primary 600
  connection: 0x008da6, // Secondary 600
  conversion: 0xc84600, // Spark 600
  optimization: 0x00667a, // Secondary 800
  expansion: 0x2550e5, // Primary 600
  intelligence: 0x6d28d9, // AI 600 (exclusive)
} as const;

export const RESPONSIVE_PRESETS: Record<ViewportTier, ResponsiveScenePreset> = {
  desktop: {
    tier: 'desktop',
    fov: 38,
    cameraBaseZ: 13.8,
    cameraBaseY: 0.35,
    cameraFinalZ: 12.6,
    cameraFinalY: 0.15,
    nodeScale: 1.0,
    initialSpreadX: 1.0,
    initialSpreadY: 1.0,
    initialSpreadZ: 1.0,
    targetSpreadX: 1.0,
    targetSpreadY: 1.0,
    targetSpreadZ: 1.0,
    particleCount: 110,
    maxDpr: 2,
    cameraOffsetX: 0.0,
    cameraOffsetY: 0.15,
  },
  tablet: {
    tier: 'tablet',
    fov: 42,
    cameraBaseZ: 15.2,
    cameraBaseY: 0.35,
    cameraFinalZ: 14.0,
    cameraFinalY: 0.1,
    nodeScale: 0.92,
    initialSpreadX: 0.84,
    initialSpreadY: 0.98,
    initialSpreadZ: 0.85,
    targetSpreadX: 0.84,
    targetSpreadY: 0.96,
    targetSpreadZ: 0.85,
    particleCount: 72,
    maxDpr: 1.75,
    cameraOffsetX: 0.0,
    cameraOffsetY: 0.2,
  },
  mobile: {
    tier: 'mobile',
    fov: 46,
    cameraBaseZ: 16.4,
    cameraBaseY: 0.25,
    cameraFinalZ: 15.4,
    cameraFinalY: 0.1,
    nodeScale: 0.84,
    initialSpreadX: 0.56,
    initialSpreadY: 1.24,
    initialSpreadZ: 0.65,
    targetSpreadX: 0.58,
    targetSpreadY: 1.22,
    targetSpreadZ: 0.68,
    particleCount: 28,
    maxDpr: 1.25,
    cameraOffsetX: 0.0,
    cameraOffsetY: 0.55,
  },
};

export function getViewportTier(width: number): ViewportTier {
  if (width < 768) return 'mobile';
  if (width < 1120) return 'tablet';
  return 'desktop';
}

export interface ScrollPhaseConfig {
  id: string;
  label: string;
  start: number;
  end: number;
  focusNodeIds: string[];
}

export const SCROLL_PHASES: readonly ScrollPhaseConfig[] = [
  {
    id: 'discovery',
    label: 'Discovery',
    start: 0.0,
    end: 0.12,
    focusNodeIds: [],
  },
  {
    id: 'foundation',
    label: 'Foundation',
    start: 0.12,
    end: 0.26,
    focusNodeIds: ['foundation'],
  },
  {
    id: 'presence-connection',
    label: 'Presence & Connection',
    start: 0.26,
    end: 0.44,
    focusNodeIds: ['presence', 'connection'],
  },
  {
    id: 'conversion',
    label: 'Conversion',
    start: 0.44,
    end: 0.60,
    focusNodeIds: ['conversion'],
  },
  {
    id: 'optimization-expansion',
    label: 'Optimization & Expansion',
    start: 0.60,
    end: 0.78,
    focusNodeIds: ['optimization', 'expansion'],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    start: 0.78,
    end: 0.91,
    focusNodeIds: ['intelligence'],
  },
  {
    id: 'ecosystem',
    label: 'Integrated Ecosystem',
    start: 0.91,
    end: 1.0,
    focusNodeIds: [
      'foundation',
      'presence',
      'connection',
      'conversion',
      'optimization',
      'expansion',
      'intelligence',
    ],
  },
] as const;

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
