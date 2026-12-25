'use client';

import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { getLocalizedCaseStudies, UI_COPY } from '@/lib/i18n';

export default function PortfolioPreviewSection() {
  const { lang, isRtl } = useSitePreferences();
  const homeCopy = UI_COPY[lang].home;
  const featured = getLocalizedCaseStudies(lang).slice(0, 3);
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      id="portfolio-preview"
      aria-labelledby="portfolio-preview-heading"
      className="relative overflow-hidden bg-canvas-alt py-20 transition-colors duration-200 sm:py-28"
    >
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary sm:text-sm">
              <span>{homeCopy.portfolioKicker}</span>
              <span className="text-ink-muted/75" aria-hidden="true">
                ·
              </span>
              <span className="text-ink-muted">{homeCopy.portfolioKickerSub}</span>
            </p>
            <h2
              id="portfolio-preview-heading"
              className="mt-3 font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-4xl [text-wrap:balance]"
            >
              {homeCopy.portfolioHeading}
            </h2>
          </div>

          <Link
            href="/portfolio"
            className="btn-secondary-noora inline-flex min-h-10 items-center gap-2 self-start px-5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap sm:text-sm lg:self-auto"
          >
            <span>{homeCopy.portfolioAllBtn}</span>
            <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((study) => (
            <article
              key={study.slug}
              className="soft-dark-card group flex flex-col justify-between p-5"
            >
              <div>
                <Link
                  href={`/portfolio/${study.slug}`}
                  className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                >
                  <CaseStudyMedia
                    src={study.image}
                    alt={study.imageAlt}
                    title={study.title}
                    aspectClass="aspect-[16/10]"
                    objectPosition="top"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    hoverZoom
                  />
                </Link>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span dir="ltr" className="font-mono font-medium tabular-nums text-ink-secondary">
                    {study.index}
                  </span>
                  <span className="text-ink-muted/75" aria-hidden="true">
                    ·
                  </span>
                  <span>{study.categoryLabel}</span>
                  <span className="text-ink-muted/75" aria-hidden="true">
                    ·
                  </span>
                  <span>{study.year}</span>
                </div>

                <h3 className="mt-2.5 font-display text-lg font-bold leading-snug text-ink sm:text-xl [text-wrap:balance]">
                  <Link
                    href={`/portfolio/${study.slug}`}
                    className="transition-colors duration-150 hover:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                  >
                    {study.title}
                  </Link>
                </h3>

                <p className="mt-2 text-sm leading-7 text-ink-secondary sm:text-[15px]">{study.summary}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-hairline pt-4 text-xs sm:text-sm">
                {study.url && study.urlLabel ? (
                  <a
                    href={study.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex min-w-0 items-center gap-1.5 font-mono font-semibold text-ink transition-colors duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                  >
                    <span className="truncate">{study.urlLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="truncate font-semibold text-ink tabular-nums">
                    {study.metrics[0].value} {study.metrics[0].label}
                  </span>
                )}

                <Link
                  href={`/portfolio/${study.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0"
                >
                  <span>{homeCopy.details}</span>
                  <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
