import type { GrowthNodeId, NodeAccentRole, Vec3Tuple } from './growth-nodes';

export type EdgeTier = 'primary' | 'secondary' | 'long-range';

export type EdgeVisualState = 'HIDDEN' | 'EMERGING' | 'ESTABLISHED' | 'EMPHASIZED';

export interface NetworkEdgeConfig {
  readonly id: string;
  readonly from: GrowthNodeId;
  readonly to: GrowthNodeId;
  readonly tier: EdgeTier;
  readonly accent: NodeAccentRole;
  /** Scroll progress where the edge starts emerging */
  readonly startProgress: number;
  /** Scroll progress where the edge finishes extending */
  readonly endProgress: number;
  /** Deterministic control-point offset in world space to avoid visual crossings */
  readonly curveOffset: Vec3Tuple;
}

export const NETWORK_EDGES: readonly NetworkEdgeConfig[] = [
  {
    id: 'foundation-presence',
    from: 'foundation',
    to: 'presence',
    tier: 'primary',
    accent: 'violet',
    startProgress: 0.25,
    endProgress: 0.36,
    curveOffset: { x: -0.65, y: 0.25, z: 0.35 },
  },
  {
    id: 'foundation-optimization',
    from: 'foundation',
    to: 'optimization',
    tier: 'primary',
    accent: 'violet',
    startProgress: 0.56,
    endProgress: 0.68,
    curveOffset: { x: -0.25, y: -0.58, z: -0.45 },
  },
  {
    id: 'presence-connection',
    from: 'presence',
    to: 'connection',
    tier: 'primary',
    accent: 'blue',
    startProgress: 0.34,
    endProgress: 0.45,
    curveOffset: { x: -0.15, y: 0.52, z: 0.4 },
  },
  {
    id: 'presence-expansion',
    from: 'presence',
    to: 'expansion',
    tier: 'long-range',
    accent: 'blue',
    startProgress: 0.72,
    endProgress: 0.85,
    curveOffset: { x: 0.25, y: 0.68, z: -1.45 },
  },
  {
    id: 'connection-conversion',
    from: 'connection',
    to: 'conversion',
    tier: 'primary',
    accent: 'cyan',
    startProgress: 0.45,
    endProgress: 0.57,
    curveOffset: { x: 0.35, y: 0.22, z: 0.65 },
  },
  {
    id: 'connection-intelligence',
    from: 'connection',
    to: 'intelligence',
    tier: 'secondary',
    accent: 'violet',
    startProgress: 0.79,
    endProgress: 0.89,
    curveOffset: { x: 0.2, y: 0.62, z: 0.25 },
  },
  {
    id: 'conversion-optimization',
    from: 'conversion',
    to: 'optimization',
    tier: 'primary',
    accent: 'blue',
    startProgress: 0.59,
    endProgress: 0.71,
    curveOffset: { x: -0.45, y: -0.25, z: 0.35 },
  },
  {
    id: 'conversion-expansion',
    from: 'conversion',
    to: 'expansion',
    tier: 'primary',
    accent: 'cyan',
    startProgress: 0.68,
    endProgress: 0.79,
    curveOffset: { x: 0.2, y: 0.28, z: 0.55 },
  },
  {
    id: 'optimization-expansion',
    from: 'optimization',
    to: 'expansion',
    tier: 'secondary',
    accent: 'blue',
    startProgress: 0.71,
    endProgress: 0.82,
    curveOffset: { x: 0.15, y: -0.58, z: -0.25 },
  },
  {
    id: 'optimization-intelligence',
    from: 'optimization',
    to: 'intelligence',
    tier: 'long-range',
    accent: 'violet',
    startProgress: 0.81,
    endProgress: 0.92,
    curveOffset: { x: 0.65, y: -0.35, z: -1.35 },
  },
  {
    id: 'expansion-intelligence',
    from: 'expansion',
    to: 'intelligence',
    tier: 'primary',
    accent: 'cyan',
    startProgress: 0.8,
    endProgress: 0.91,
    curveOffset: { x: 0.62, y: 0.18, z: 0.35 },
  },
] as const;

export function getEdgeVisualState(
  edge: NetworkEdgeConfig,
  progress: number,
  activeNodeId: GrowthNodeId | null,
): EdgeVisualState {
  if (progress <= edge.startProgress) {
    return 'HIDDEN';
  }
  if (progress < edge.endProgress) {
    return 'EMERGING';
  }
  if (
    progress >= 0.91 ||
    (activeNodeId !== null && (edge.from === activeNodeId || edge.to === activeNodeId))
  ) {
    return 'EMPHASIZED';
  }
  return 'ESTABLISHED';
}
