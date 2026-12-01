import Image from 'next/image';
import {
  GROWTH_NODE_MAP,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import { ACCENT_STYLES, STAGE_ICON_MAP, STAGE_IMAGE_MAP } from './stage-icons';

interface StageVisualIconProps {
  nodeId: GrowthNodeId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: {
    box: 'h-8 w-8 rounded-xl',
    icon: 'h-3.5 w-3.5',
    sizes: '36px',
  },
  md: {
    box: 'h-11 w-11 rounded-xl',
    icon: 'h-4 w-4',
    sizes: '48px',
  },
  lg: {
    box: 'h-14 w-14 rounded-2xl',
    icon: 'h-5 w-5',
    sizes: '64px',
  },
} as const;

/**
 * Renders a stage's custom uploaded 3D artwork when provided in STAGE_IMAGE_MAP,
 * or falls back cleanly to its matching lucide-react icon inside the unified
 * Soft Dark luminous bordered container.
 */
export default function StageVisualIcon({
  nodeId,
  size = 'md',
  className = '',
}: StageVisualIconProps) {
  const node = GROWTH_NODE_MAP[nodeId];
  const accent = ACCENT_STYLES[node.accent];
  const imageSrc = STAGE_IMAGE_MAP[nodeId];
  const FallbackIcon = STAGE_ICON_MAP[nodeId];
  const dim = SIZE_CLASSES[size];

  if (imageSrc) {
    return (
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border bg-[radial-gradient(circle_at_50%_45%,rgba(59,130,246,0.2),rgba(10,16,32,0.92)_76%)] p-1 shadow-[0_8px_22px_-8px_rgba(0,0,0,0.85),0_0_16px_-6px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] ${accent.activeBorder} ${dim.box} ${className}`}
      >
        <span className="relative h-full w-full">
          <Image
            src={imageSrc}
            alt={node.faName}
            fill
            sizes={dim.sizes}
            referrerPolicy="no-referrer"
            className="object-contain drop-shadow-[0_4px_10px_rgba(34,211,238,0.25)]"
          />
        </span>
      </span>
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center border transition-colors ${accent.iconBg} ${dim.box} ${className}`}
    >
      <FallbackIcon className={dim.icon} aria-hidden="true" />
    </span>
  );
}
