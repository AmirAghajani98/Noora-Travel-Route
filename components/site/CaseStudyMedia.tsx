'use client';

import { Layers } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface CaseStudyMediaProps {
  src: string;
  alt: string;
  title: string;
  aspectClass?: string;
  sizes?: string;
  priority?: boolean;
  hoverZoom?: boolean;
}

/**
 * Resilient Next.js Image container with automatic architectural fallback if an asset fails to load.
 */
export default function CaseStudyMedia({
  src,
  alt,
  title,
  aspectClass = 'aspect-[4/3]',
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  hoverZoom = false,
}: CaseStudyMediaProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B1226] ${aspectClass}`}
    >
      {!hasError ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`object-cover ${
            hoverZoom
              ? 'transition-transform duration-300 ease-out group-hover:scale-[1.03]'
              : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#101A36] via-[#0B1226] to-[#070B18] p-6 text-center">
          <Layers className="h-6 w-6 text-[#94A3B8]" aria-hidden="true" />
          <span className="max-w-xs text-xs font-medium text-[#CBD5E1]">{title}</span>
        </div>
      )}
    </div>
  );
}
