'use client';

import Link from 'next/link';
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { UI_COPY } from '@/lib/i18n';

interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

interface SubpageHeaderProps {
  kicker: string;
  kickerSub?: string;
  title: string;
  description: string;
  breadcrumbs?: readonly BreadcrumbItem[];
  aside?: React.ReactNode;
}

export default function SubpageHeader({
  kicker,
  kickerSub,
  title,
  description,
  breadcrumbs,
  aside,
}: SubpageHeaderProps) {
  const { lang } = useSitePreferences();

  return (
    <section
      id="top"
      className="relative border-b border-hairline bg-canvas pb-14 pt-28 transition-colors duration-200 sm:pb-18 sm:pt-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <MotionReveal immediate y={6} duration={0.28}>
            <nav
              aria-label={UI_COPY[lang].subpages.breadcrumbAria}
              className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-muted"
            >
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-2">
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-ink-secondary font-medium">{crumb.label}</span>
                  )}
                  {idx < breadcrumbs.length - 1 && (
                    <span className="text-ink-muted/75" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              ))}
            </nav>
          </MotionReveal>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <MotionStagger
            immediate
            stagger={0.045}
            delayChildren={0}
            className={aside ? 'lg:col-span-8' : 'lg:col-span-9'}
          >
            <MotionStaggerItem y={6} duration={0.3}>
              <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-secondary">
                <span>{kicker}</span>
                {kickerSub && (
                  <>
                    <span className="text-ink-muted/75" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-ink-muted">{kickerSub}</span>
                  </>
                )}
              </p>
            </MotionStaggerItem>

            <MotionStaggerItem y={8} duration={0.36}>
              <h1 className="mt-4 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-semibold leading-[1.2] tracking-tight text-ink [text-wrap:balance]">
                {title}
              </h1>
            </MotionStaggerItem>

            <MotionStaggerItem y={8} duration={0.34}>
              <p className="mt-5 max-w-2xl text-sm leading-8 text-ink-secondary sm:text-base">
                {description}
              </p>
            </MotionStaggerItem>
          </MotionStagger>

          {aside && (
            <MotionReveal immediate delay={0.08} y={8} duration={0.34} className="lg:col-span-4">
              {aside}
            </MotionReveal>
          )}
        </div>
      </div>
    </section>
  );
}
