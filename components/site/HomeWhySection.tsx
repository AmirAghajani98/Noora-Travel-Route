'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { getWhyNoorateamPillars, UI_COPY } from '@/lib/i18n';

export default function HomeWhySection() {
  const { lang, isRtl } = useSitePreferences();
  const homeCopy = UI_COPY[lang].home;
  const pillars = getWhyNoorateamPillars(lang);
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      id="why-noorateam"
      aria-labelledby="why-noorateam-heading"
      className="relative overflow-hidden bg-canvas py-20 transition-colors duration-200 sm:py-28"
    >
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Thesis Column */}
          <div className="lg:col-span-5">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary sm:text-sm">
              <span>{homeCopy.whyKicker}</span>
              <span className="text-ink-muted/75" aria-hidden="true">
                ·
              </span>
              <span className="text-ink-muted">{homeCopy.whyKickerSub}</span>
            </p>

            <h2
              id="why-noorateam-heading"
              className="mt-3 font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-4xl [text-wrap:balance]"
            >
              {homeCopy.whyHeading}
            </h2>

            <p className="mt-4 text-sm leading-7 text-ink-secondary sm:text-base sm:leading-8">
              {homeCopy.whyIntro}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-hairline pt-6">
              <div>
                <dt className="text-xs text-ink-muted">{homeCopy.whyFrameworkLabel}</dt>
                <dd className="mt-1.5 text-sm font-medium text-ink">
                  {homeCopy.whyFrameworkValue}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{homeCopy.whyDecisionLabel}</dt>
                <dd className="mt-1.5 text-sm font-medium text-ink">
                  {homeCopy.whyDecisionValue}
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Link
                href="/diagnostic"
                className="btn-primary-noora inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap sm:text-sm"
              >
                <span>{homeCopy.whyDiagnosticLink}</span>
                <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap sm:text-sm"
              >
                <span>{homeCopy.whyAboutLink}</span>
                <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Hairline-Separated Numbered Principles */}
          <ol className="divide-y divide-hairline border-y border-hairline lg:col-span-7">
            {pillars.map((item) => (
              <li
                key={item.index}
                className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-6 sm:py-8"
              >
                <div className="sm:col-span-2">
                  <span
                    dir="ltr"
                    className="font-mono text-sm font-medium tabular-nums text-ink-muted"
                  >
                    {item.index}
                  </span>
                </div>

                <div className="sm:col-span-10">
                  <h3 className="font-display text-lg font-bold text-ink sm:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-ink-secondary sm:text-base sm:leading-8">
                    {item.description}
                  </p>
                  <p className="mt-3 text-xs leading-6 text-ink-muted sm:text-sm">
                    <span className="font-semibold text-ink-secondary">
                      {homeCopy.keyDeliverable}{' '}
                    </span>
                    {item.deliverable}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
