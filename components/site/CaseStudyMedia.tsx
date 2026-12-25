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
  objectPosition?: 'center' | 'top';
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
  objectPosition = 'center',
}: CaseStudyMediaProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(priority);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-hairline bg-canvas-alt ${aspectClass}`}
    >
      {!hasError ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          quality={82}
          sizes={sizes}
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`object-cover ${
            objectPosition === 'top' ? 'object-top' : 'object-center'
          } transition-[opacity,transform] duration-300 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${hoverZoom ? '[@media(hover:hover)]:group-hover:scale-[1.03]' : ''}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-canvas-alt p-6 text-center">
          <Layers className="h-6 w-6 text-ink-muted" aria-hidden="true" />
          <span className="max-w-xs text-xs font-medium text-ink-secondary">{title}</span>
        </div>
      )}
    </div>
  );
}
