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
  bg: '#070B18',
  bgHex: 0x070b18,
  bgSecondary: '#0B1024',
  atmosphere: '#111B38',
  atmosphereHex: 0x111b38,

  violet: '#8B5CF6',
  violetHex: 0x8b5cf6,
  purple: '#6D28D9',
  purpleHex: 0x6d28d9,
  blue: '#3B82F6',
  blueHex: 0x3b82f6,
  cyan: '#22D3EE',
  cyanHex: 0x22d3ee,

  metalDarkHex: 0x141c31,
  metalMidHex: 0x1e2945,
  metalRimHex: 0x33446b,
  glassTintHex: 0x1b2748,

  textPrimary: '#F8FAFC',
  textSecondary: '#A8B3C7',
  textMuted: '#64748B',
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
    particleCount: 44,
    maxDpr: 1.5,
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
