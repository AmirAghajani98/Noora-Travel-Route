import {
  Compass,
  Cpu,
  Layers,
  Share2,
  SlidersHorizontal,
  Sparkles,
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

export const ECOSYSTEM_ICON: LucideIcon = Sparkles;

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
    text: 'text-[#A78BFA]',
    border: 'border-[#8B5CF6]/30',
    activeBorder: 'border-[#A78BFA]/60',
    iconBg: 'bg-[#8B5CF6]/14 border-[#8B5CF6]/35 text-[#C4B5FD]',
    dotBg: 'bg-[#8B5CF6]',
    glowShadow:
      'shadow-[0_14px_34px_-14px_rgba(139,92,246,0.52),0_0_22px_-8px_rgba(139,92,246,0.42),inset_0_1px_0_rgba(255,255,255,0.1)]',
    hex: '#8B5CF6',
  },
  blue: {
    text: 'text-[#60A5FA]',
    border: 'border-[#3B82F6]/30',
    activeBorder: 'border-[#60A5FA]/60',
    iconBg: 'bg-[#3B82F6]/14 border-[#3B82F6]/35 text-[#93C5FD]',
    dotBg: 'bg-[#3B82F6]',
    glowShadow:
      'shadow-[0_14px_34px_-14px_rgba(59,130,246,0.52),0_0_22px_-8px_rgba(59,130,246,0.42),inset_0_1px_0_rgba(255,255,255,0.1)]',
    hex: '#3B82F6',
  },
  cyan: {
    text: 'text-[#22D3EE]',
    border: 'border-[#22D3EE]/30',
    activeBorder: 'border-[#67E8F9]/60',
    iconBg: 'bg-[#22D3EE]/14 border-[#22D3EE]/35 text-[#67E8F9]',
    dotBg: 'bg-[#22D3EE]',
    glowShadow:
      'shadow-[0_14px_34px_-14px_rgba(34,211,238,0.48),0_0_22px_-8px_rgba(34,211,238,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]',
    hex: '#22D3EE',
  },
};
