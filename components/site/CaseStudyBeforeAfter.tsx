'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { EDITORIAL_EASE } from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import type { CaseStudyBeforeAfterMetric } from '@/lib/site-data';

type ViewMode = 'compare' | 'before' | 'after';

interface CaseStudyBeforeAfterProps {
  items: readonly CaseStudyBeforeAfterMetric[];
  client: string;
}

const MODE_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
};

export default function CaseStudyBeforeAfter({
  items,
  client,
}: CaseStudyBeforeAfterProps) {
  const { lang } = useSitePreferences();
  const prefersReduced = useReducedMotion();
  const isEn = lang === 'en';
  const [mode, setMode] = useState<ViewMode>('compare');

  if (!items || items.length === 0) return null;

  const modes: { id: ViewMode; label: string }[] = isEn
    ? [
        { id: 'compare', label: 'Compare' },
        { id: 'before', label: 'Before' },
        { id: 'after', label: 'After' },
      ]
    : [
        { id: 'compare', label: 'مقایسه' },
        { id: 'before', label: 'پیش از پروژه' },
        { id: 'after', label: 'پس از اجرا' },
      ];

  return (
    <section
      aria-labelledby="case-before-after-heading"
      className="mt-10 rounded-2xl border border-hairline bg-canvas-alt p-6 sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-ink-muted">
            {isEn ? 'Before & After Impact' : 'مقایسهٔ پیش و پس از اجرا'}
          </p>
          <h2
            id="case-before-after-heading"
            className="mt-1.5 font-display text-lg font-semibold text-ink sm:text-xl"
          >
            {isEn
              ? `Measured shift for ${client}`
              : `تغییر سنجیده‌شده در ${client}`}
          </h2>
        </div>

        {/* Segmented Mode Switcher */}
        <div
          role="tablist"
          aria-label={isEn ? 'Comparison view mode' : 'حالت نمایش مقایسه'}
          className="inline-flex w-fit items-center rounded-xl border border-hairline-strong/50 bg-canvas p-1"
        >
          {modes.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  active ? 'font-semibold text-ink' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {active && (
                  <m.span
                    layoutId="case-study-ba-mode"
                    transition={prefersReduced ? { duration: 0 } : MODE_SPRING}
                    className="absolute inset-0 rounded-lg border border-hairline-strong/70 bg-surface shadow-xs dark:bg-[#1B2640]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <span
            className="h-2 w-3.5 rounded-full bg-[#64748B]/75 dark:bg-white/30"
            aria-hidden="true"
          />
          <span>{isEn ? 'Before engagement' : 'وضعیت پیشین'}</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="h-2 w-3.5 rounded-full bg-[#1F9D61] dark:bg-[#4ADE80]"
            aria-hidden="true"
          />
          <span>{isEn ? 'After execution' : 'نتیجهٔ پس از اجرا'}</span>
        </span>
      </div>

      {/* Metric Rows */}
      <div className="mt-6 divide-y divide-hairline border-y border-hairline">
        {items.map((item, idx) => {
          const showBefore = mode === 'compare' || mode === 'before';
          const showAfter = mode === 'compare' || mode === 'after';
          const DeltaIcon = item.lowerIsBetter ? ArrowDownRight : ArrowUpRight;

          return (
            <div key={item.label} className="py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{item.label}</p>
                  <p className="mt-1 text-xs leading-6 text-ink-muted">{item.note}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div
                    dir="ltr"
                    className="flex items-center gap-2 font-mono text-xs tabular-nums"
                  >
                    {showBefore && (
                      <span
                        className={
                          mode === 'before' ? 'font-semibold text-ink' : 'text-ink-muted'
                        }
                      >
                        {item.beforeValue}
                      </span>
                    )}
                    {mode === 'compare' && (
                      <span className="text-ink-muted/80" aria-hidden="true">
                        →
                      </span>
                    )}
                    {showAfter && (
                      <span className="font-semibold text-ink">{item.afterValue}</span>
                    )}
                  </div>

                  {showAfter && (
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums text-[#166D43] dark:text-[#4ADE80]"
                    >
                      <DeltaIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.deltaLabel}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* GPU-composited scaleX bars */}
              <div dir="ltr" className="mt-3.5 space-y-2">
                {showBefore && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-ink/[0.12] dark:bg-white/[0.09]">
                    <m.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      animate={{ scaleX: Math.max(0.02, Math.min(1, item.beforePct / 100)) }}
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.45, delay: idx * 0.04, ease: EDITORIAL_EASE }
                      }
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full rounded-full bg-[#64748B]/75 dark:bg-white/35"
                    />
                  </div>
                )}

                {showAfter && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-ink/[0.12] dark:bg-white/[0.09]">
                    <m.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      animate={{ scaleX: Math.max(0.02, Math.min(1, item.afterPct / 100)) }}
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.55, delay: idx * 0.04 + 0.06, ease: EDITORIAL_EASE }
                      }
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full rounded-full bg-[#1F9D61] dark:bg-[#4ADE80]"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] leading-6 text-ink-muted">
        {isEn
          ? 'Bar lengths are normalized per metric. Indexed indicators use 100 as the pre-engagement baseline.'
          : 'طول هر نوار به‌صورت مستقل برای همان شاخص مقیاس‌بندی شده است. شاخص‌های نسبی با پایهٔ ۱۰۰ پیش از شروع پروژه نمایش داده می‌شوند.'}
      </p>
    </section>
  );
}
