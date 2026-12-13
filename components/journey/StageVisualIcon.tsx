'use client';

import Image from 'next/image';
import { useState } from 'react';
import { type GrowthNodeId } from '@/components/growth-network/config/growth-nodes';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { getGrowthNodeCopy } from '@/lib/i18n';
import { STAGE_ICON_MAP, STAGE_IMAGE_MAP } from './stage-icons';

interface StageVisualIconProps {
  nodeId: GrowthNodeId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: {
    box: 'h-7 w-7 rounded-lg',
    icon: 'h-3.5 w-3.5',
    sizes: '32px',
  },
  md: {
    box: 'h-10 w-10 rounded-xl',
    icon: 'h-4 w-4',
    sizes: '44px',
  },
  lg: {
    box: 'h-12 w-12 rounded-xl',
    icon: 'h-5 w-5',
    sizes: '52px',
  },
} as const;

/**
 * Renders a stage's custom artwork with automatic graceful fallback to its
 * matching vector icon if the image fails to load.
 */
export default function StageVisualIcon({
  nodeId,
  size = 'md',
  className = '',
}: StageVisualIconProps) {
  const [imageError, setImageError] = useState(false);
  const { lang } = useSitePreferences();

  const nodeCopy = getGrowthNodeCopy(nodeId, lang);
  const imageSrc = STAGE_IMAGE_MAP[nodeId];
  const FallbackIcon = STAGE_ICON_MAP[nodeId];
  const dim = SIZE_CLASSES[size];

  if (imageSrc && !imageError) {
    return (
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-900/15 bg-[#0C142B] p-1 dark:border-white/[0.12] ${dim.box} ${className}`}
      >
        <span className="relative h-full w-full">
          <Image
            src={imageSrc}
            alt={nodeCopy.label}
            fill
            sizes={dim.sizes}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="object-contain"
          />
        </span>
      </span>
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center border border-slate-900/15 bg-[#0C142B] text-[#CBD5E1] transition-colors dark:border-white/[0.12] ${dim.box} ${className}`}
    >
      <FallbackIcon className={dim.icon} aria-hidden="true" />
    </span>
  );
}
