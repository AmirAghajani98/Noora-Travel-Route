'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { GROWTH_NODE_MAP } from '@/components/growth-network/config/growth-nodes';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import {
  CASE_STUDIES,
  PORTFOLIO_CATEGORIES,
  type PortfolioCategoryId,
} from '@/lib/site-data';

export default function PortfolioFilterGrid() {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategoryId>('all');

  const filteredStudies =
    activeCategory === 'all'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((study) => study.category === activeCategory);

  return (
    <div>
      {/* Category Filter Toolbar + Quiet Result Count */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="فیلتر دسته‌بندی نمونه‌کارها"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0A1022] p-1"
        >
          {PORTFOLIO_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(category.id)}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#172242] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#94A3B8] tabular-nums" aria-live="polite">
          نمایش <span className="font-medium text-[#F8FAFC]">{filteredStudies.length}</span> پروژه
        </p>
      </div>

      {/* Filtered 2-Column Case Study Grid */}
      <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2">
        {filteredStudies.map((study) => (
          <article
            key={study.slug}
            className="soft-dark-card group flex flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <Link
                href={`/portfolio/${study.slug}`}
                className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] rounded-2xl"
              >
                <CaseStudyMedia
                  src={study.image}
                  alt={study.imageAlt}
                  title={study.title}
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  hoverZoom
                />
              </Link>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span dir="ltr" className="font-mono font-medium tabular-nums text-[#CBD5E1]">
                  {study.index}
                </span>
                <span className="text-white/20" aria-hidden="true">
                  ·
                </span>
                <span>{study.categoryLabel}</span>
                <span className="text-white/20" aria-hidden="true">
                  ·
                </span>
                <span>{study.industry}</span>
                <span className="text-white/20" aria-hidden="true">
                  ·
                </span>
                <span>{study.year}</span>
              </div>

              <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-[#F8FAFC] [text-wrap:balance]">
                <Link
                  href={`/portfolio/${study.slug}`}
                  className="transition-colors duration-150 hover:text-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA]"
                >
                  {study.title}
                </Link>
              </h2>

              <p className="mt-2.5 text-sm leading-7 text-[#B8C4D8]">{study.summary}</p>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <p className="text-xs font-medium text-[#F8FAFC] tabular-nums">
                {study.headlineMetric}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5 text-[#94A3B8]">
                  <span>ایستگاه‌ها:</span>
                  {study.linkedStages.map((stageId, index) => (
                    <span key={stageId} className="inline-flex items-center gap-1.5">
                      <span className="text-[#CBD5E1]">{GROWTH_NODE_MAP[stageId].faName}</span>
                      {index < study.linkedStages.length - 1 && (
                        <span className="text-white/20" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/portfolio/${study.slug}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#F8FAFC] transition-colors duration-150 hover:text-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
                >
                  <span>مطالعهٔ موردی</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
