import {
  Compass,
  Cpu,
  Layers,
  Orbit,
  Share2,
  SlidersHorizontal,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { GrowthNodeId, NodeAccentRole } from '@/components/growth-network/config/growth-nodes';

export const STAGE_ICON_MAP: Readonly<Record<GrowthNodeId, LucideIcon>> = {
  foundation: Layers,
  presence: Compass,
  connection: Share2,
  conversion: Target,
  optimization: SlidersHorizontal,
  expansion: TrendingUp,
  intelligence: Cpu,
};

export const STAGE_IMAGE_MAP: Readonly<Record<GrowthNodeId, string>> = {
  foundation: '/assets/stages/foundation.png',
  presence: '/assets/stages/presence.png',
  connection: '/assets/stages/connection.png',
  conversion: '/assets/stages/conversion.png',
  optimization: '/assets/stages/optimization.png',
  expansion: '/assets/stages/expansion.png',
  intelligence: '/assets/stages/intelligence.png',
};

export const ECOSYSTEM_ICON: LucideIcon = Orbit;

export interface AccentStyleTokens {
  readonly text: string;
  readonly border: string;
  readonly activeBorder: string;
  readonly iconBg: string;
  readonly dotBg: string;
  readonly glowShadow: string;
  readonly hex: string;
}

export const ACCENT_STYLES: Readonly<Record<NodeAccentRole, AccentStyleTokens>> = {
  violet: {
    text: 'text-[#5B21B6] dark:text-[#A78BFA]',
    border: 'border-[#5B21B6]/40 dark:border-[#A78BFA]/35',
    activeBorder: 'border-[#5B21B6] dark:border-[#A78BFA]',
    iconBg: 'bg-[#EDE9FE] border-[#5B21B6]/35 text-[#5B21B6] dark:bg-[#131C31] dark:border-[#A78BFA]/45 dark:text-[#A78BFA]',
    dotBg: 'bg-[#5B21B6] dark:bg-[#A78BFA]',
    glowShadow:
      'shadow-[0_12px_28px_-14px_rgba(109,40,217,0.45),inset_0_1px_0_rgba(241,245,249,0.08)]',
    hex: '#6D28D9',
  },
  blue: {
    text: 'text-[#1D40B5] dark:text-[#6B8EFF]',
    border: 'border-[#1D40B5]/38 dark:border-[#6B8EFF]/35',
    activeBorder: 'border-[#1D40B5] dark:border-[#6B8EFF]',
    iconBg: 'bg-[#E4EBFF] border-[#1D40B5]/35 text-[#1D40B5] dark:bg-[#131C31] dark:border-[#6B8EFF]/45 dark:text-[#6B8EFF]',
    dotBg: 'bg-[#1D40B5] dark:bg-[#6B8EFF]',
    glowShadow:
      'shadow-[0_12px_28px_-14px_rgba(37,80,229,0.45),inset_0_1px_0_rgba(241,245,249,0.08)]',
    hex: '#2550E5',
  },
  cyan: {
    text: 'text-[#005768] dark:text-[#22C7E5]',
    border: 'border-[#00667A]/40 dark:border-[#22C7E5]/35',
    activeBorder: 'border-[#005768] dark:border-[#22C7E5]',
    iconBg: 'bg-[#DCF7FC] border-[#00667A]/35 text-[#005768] dark:bg-[#131C31] dark:border-[#22C7E5]/45 dark:text-[#22C7E5]',
    dotBg: 'bg-[#007790] dark:bg-[#22C7E5]',
    glowShadow:
      'shadow-[0_12px_28px_-14px_rgba(0,141,166,0.42),inset_0_1px_0_rgba(241,245,249,0.08)]',
    hex: '#008DA6',
  },
  spark: {
    text: 'text-[#B83D00] dark:text-[#FF8C4A]',
    border: 'border-[#B83D00]/40 dark:border-[#FF6B1A]/35',
    activeBorder: 'border-[#B83D00] dark:border-[#FF6B1A]',
    iconBg: 'bg-[#FFE9DC] border-[#B83D00]/35 text-[#B83D00] dark:bg-[#131C31] dark:border-[#FF6B1A]/45 dark:text-[#FF8C4A]',
    dotBg: 'bg-[#B83D00] dark:bg-[#FF6B1A]',
    glowShadow:
      'shadow-[0_12px_28px_-14px_rgba(200,70,0,0.45),inset_0_1px_0_rgba(241,245,249,0.08)]',
    hex: '#C84600',
  },
};
