'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { MotionReveal } from '@/components/site/MotionReveal';
import PortfolioFilterGrid from '@/components/site/PortfolioFilterGrid';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import SubpageHeader from '@/components/site/SubpageHeader';
import { UI_COPY } from '@/lib/i18n';
import { CASE_STUDIES } from '@/lib/site-data';

export default function PortfolioPageClient() {
  const { lang, isRtl } = useSitePreferences();
  const nav = UI_COPY[lang].nav;
  const pageCopy = UI_COPY[lang].subpages.portfolioPage;
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <main>
      <SubpageHeader
        kicker={pageCopy.kicker}
        kickerSub={pageCopy.kickerSub}
        title={pageCopy.title}
        description={pageCopy.description}
        breadcrumbs={[
          { label: nav.home, href: '/' },
          { label: nav.portfolio },
        ]}
        aside={
          <dl className="grid grid-cols-2 gap-6 border-t border-hairline pt-5 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
            <div>
              <dt className="text-xs text-ink-muted">{pageCopy.caseStudiesStat}</dt>
              <dd
                dir="ltr"
                className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-ink text-start"
              >
                0{CASE_STUDIES.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">{pageCopy.domainsStat}</dt>
              <dd
                dir="ltr"
                className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-ink text-start"
              >
                04
              </dd>
            </div>
          </dl>
        }
      />

      <section className="bg-canvas py-16 transition-colors duration-200 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <PortfolioFilterGrid />
        </div>
      </section>

      {/* Bottom Decision Call-to-Action */}
      <section className="border-t border-hairline bg-canvas-alt py-16 transition-colors duration-200 sm:py-20">
        <MotionReveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]">
              {pageCopy.ctaTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-secondary">
              {pageCopy.ctaDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/diagnostic"
              className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
            >
              <span>{pageCopy.diagnosticBtn}</span>
              <ActionArrow className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="btn-secondary-noora inline-flex min-h-11 items-center px-5 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
            >
              {pageCopy.ctaBtn}
            </Link>
          </div>
        </MotionReveal>
      </section>
    </main>
  );
}
