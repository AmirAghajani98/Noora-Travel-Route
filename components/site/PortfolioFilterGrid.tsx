'use client';

import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import { EDITORIAL_EASE } from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import {
  getGrowthNodeCopy,
  getLocalizedCaseStudies,
  getLocalizedCategories,
  UI_COPY,
} from '@/lib/i18n';
import type { PortfolioCategoryId } from '@/lib/site-data';

export default function PortfolioFilterGrid() {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategoryId>('all');
  const [direction, setDirection] = useState<number>(1);
  const prefersReduced = useReducedMotion();
  const { lang, isRtl } = useSitePreferences();

  const copy = UI_COPY[lang].subpages;
  const categories = getLocalizedCategories(lang);
  const allStudies = getLocalizedCaseStudies(lang);
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  const filteredStudies =
    activeCategory === 'all'
      ? allStudies
      : allStudies.filter((study) => study.category === activeCategory);

  const handleCategorySelect = (nextCategory: PortfolioCategoryId) => {
    if (nextCategory === activeCategory) return;
    const prevIdx = categories.findIndex((c) => c.id === activeCategory);
    const nextIdx = categories.findIndex((c) => c.id === nextCategory);
    setDirection(nextIdx > prevIdx ? 1 : -1);
    setActiveCategory(nextCategory);
  };

  // Direction-aware horizontal slide axis for RTL vs LTR
  const dirSign = isRtl ? -1 : 1;
  const enterX = prefersReduced ? 0 : direction * dirSign * 14;
  const exitX = prefersReduced ? 0 : direction * dirSign * -10;

  return (
    <div>
      {/* Category Filter Toolbar + Quiet Result Count */}
      <m.div
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={prefersReduced ? { duration: 0 } : { duration: 0.3, ease: EDITORIAL_EASE }}
        className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div
          role="group"
          aria-label={copy.filterAria}
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-hairline-strong/50 bg-canvas-alt p-1"
        >
          {categories.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <m.button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={() => handleCategorySelect(category.id)}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 touch-manipulation cursor-pointer ${
                  isSelected
                    ? 'border border-hairline-strong/60 bg-surface font-semibold text-ink shadow-xs dark:border-[#64748B]/70 dark:bg-[#1B2640] dark:shadow-none'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {category.label}
              </m.button>
            );
          })}
        </div>

        <p
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted tabular-nums"
          aria-live="polite"
        >
          <span>{copy.showing}</span>
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={filteredStudies.length}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.16, ease: EDITORIAL_EASE }}
              className="inline-block font-medium text-ink"
            >
              {filteredStudies.length}
            </m.span>
          </AnimatePresence>
          <span>{copy.projectsUnit}</span>
        </p>
      </m.div>

      {/* Filtered 2-Column Case Study Grid */}
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={`${activeCategory}-${lang}`}
          initial={prefersReduced ? { opacity: 1, x: 0 } : { opacity: 0, x: enterX }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: exitX }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.2, ease: EDITORIAL_EASE }
          }
          className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredStudies.map((study, index) => (
            <m.article
              key={study.slug}
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : {
                      duration: 0.28,
                      delay: Math.min(index * 0.04, 0.12),
                      ease: EDITORIAL_EASE,
                    }
              }
              className="soft-dark-card group flex flex-col justify-between p-5 sm:p-6"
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
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    priority={activeCategory === 'all' && index === 0}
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
                  <span>{study.industry}</span>
                  <span className="text-ink-muted/75" aria-hidden="true">
                    ·
                  </span>
                  <span>{study.year}</span>
                </div>

                <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-ink [text-wrap:balance]">
                  <Link
                    href={`/portfolio/${study.slug}`}
                    className="transition-colors duration-150 hover:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                  >
                    {study.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-7 text-ink-secondary">{study.summary}</p>
              </div>

              <div className="mt-6 border-t border-hairline pt-5">
                {study.url && study.urlLabel ? (
                  <a
                    href={study.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink transition-colors duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                  >
                    <span>{study.urlLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="text-xs font-medium text-ink tabular-nums">
                    {study.headlineMetric}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 text-ink-muted">
                    <span>{copy.stationsLabel}</span>
                    {study.linkedStages.map((stageId, idx) => (
                      <span key={stageId} className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/?stage=${encodeURIComponent(stageId)}#journey`}
                          className="text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                        >
                          {getGrowthNodeCopy(stageId, lang).label}
                        </Link>
                        {idx < study.linkedStages.length - 1 && (
                          <span className="text-ink-muted/75" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/portfolio/${study.slug}`}
                    className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors duration-150 hover:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
                  >
                    <span>{copy.readCaseStudy}</span>
                    <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </m.article>
          ))}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
