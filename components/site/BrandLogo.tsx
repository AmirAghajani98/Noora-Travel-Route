'use client';

import Image from 'next/image';

const LOGO_MARK_SRC = '/assets/aistudio/Premium_Logo_Design_for_NOORATEAM_de8d9edc.jpg';
const LOGO_WORDMARK_SRC = '/assets/aistudio/4_02906cea.jpg';

interface BrandLogoProps {
  /**
   * - `wordmark`: Full horizontal N[T]OORATEAM lockup (default for desktop header & footer)
   * - `mark`: Compact NT geometric monogram (mobile header, hero kicker, badges)
   * - `responsive`: Compact NT monogram on narrow phones (<sm), full wordmark on sm+
   */
  variant?: 'wordmark' | 'mark' | 'responsive';
  /** Height class controlling rendered size (e.g. `h-6`, `h-[22px]`) */
  className?: string;
  /** Accessible alt text when rendered outside a labelled link */
  alt?: string;
  /** Preload for above-the-fold header logo */
  priority?: boolean;
}

/**
 * Dual-theme brand logo using the exact user-supplied monochrome attachments.
 * - Light mode: brightness/contrast clamps subtle JPEG noise to pure white, then
 *   `mix-blend-multiply` makes white invisible so pure black floats on light surfaces.
 * - Dark mode: same clamping runs before `dark:invert`, turning white to pure black,
 *   then `dark:mix-blend-screen` makes black invisible so crisp white floats on dark surfaces.
 */
function MarkLockup({
  sizeClass,
  alt,
  priority,
}: {
  sizeClass: string;
  alt: string;
  priority: boolean;
}) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden aspect-[884/746] ${sizeClass}`}
      aria-hidden={alt === '' ? true : undefined}
    >
      <Image
        src={LOGO_MARK_SRC}
        alt={alt}
        width={964}
        height={800}
        sizes="64px"
        priority={priority}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute -left-[4.525%] -top-[7.239%] h-[107.239%] w-[109.05%] max-w-none select-none object-fill transition-opacity duration-150 group-hover:opacity-80 brightness-[1.06] contrast-[1.2] mix-blend-multiply dark:invert dark:mix-blend-screen"
      />
    </span>
  );
}

function WordmarkLockup({
  sizeClass,
  alt,
  priority,
}: {
  sizeClass: string;
  alt: string;
  priority: boolean;
}) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden aspect-[1512/292] ${sizeClass}`}
      aria-hidden={alt === '' ? true : undefined}
    >
      <Image
        src={LOGO_WORDMARK_SRC}
        alt={alt}
        width={2000}
        height={2000}
        sizes="220px"
        priority={priority}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute -left-[16.931%] -top-[277.397%] h-[684.932%] w-[132.275%] max-w-none select-none object-fill transition-opacity duration-150 group-hover:opacity-80 brightness-[1.06] contrast-[1.25] mix-blend-multiply dark:invert dark:mix-blend-screen"
      />
    </span>
  );
}

export default function BrandLogo({
  variant = 'wordmark',
  className = 'h-6',
  alt = 'NOORATEAM',
  priority = false,
}: BrandLogoProps) {
  if (variant === 'mark') {
    return <MarkLockup sizeClass={className} alt={alt} priority={priority} />;
  }

  if (variant === 'responsive') {
    return (
      <span className="inline-flex items-center shrink-0">
        <span className="inline-flex min-[420px]:hidden">
          <MarkLockup sizeClass={className} alt="" priority={priority} />
        </span>
        <span className="hidden min-[420px]:inline-flex">
          <WordmarkLockup sizeClass={className} alt="" priority={priority} />
        </span>
        {alt && <span className="sr-only">{alt}</span>}
      </span>
    );
  }

  return <WordmarkLockup sizeClass={className} alt={alt} priority={priority} />;
}
