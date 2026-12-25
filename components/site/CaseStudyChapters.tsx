'use client';

import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { EDITORIAL_EASE } from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { UI_COPY } from '@/lib/i18n';

type ChapterTabId = 'challenge' | 'architecture' | 'outcome' | 'all';

interface CaseStudyChaptersProps {
  challenge: string;
  architecture: string;
  outcome: string;
}

const TAB_ORDER: readonly ChapterTabId[] = ['challenge', 'architecture', 'outcome', 'all'];

export default function CaseStudyChapters({
  challenge,
  architecture,
  outcome,
}: CaseStudyChaptersProps) {
  const [activeTab, setActiveTab] = useState<ChapterTabId>('all');
  const [direction, setDirection] = useState<number>(1);
  const prefersReduced = useReducedMotion();
  const { lang, isRtl } = useSitePreferences();

  const copy = UI_COPY[lang].subpages;
  const chapters = [
    {
      id: 'challenge' as const,
      index: '01',
      kicker: copy.chapterLabels.challenge.kicker,
      title: copy.chapterLabels.challenge.title,
      shortLabel: copy.chapterLabels.challenge.short,
    },
    {
      id: 'architecture' as const,
      index: '02',
      kicker: copy.chapterLabels.architecture.kicker,
      title: copy.chapterLabels.architecture.title,
      shortLabel: copy.chapterLabels.architecture.short,
    },
    {
      id: 'outcome' as const,
      index: '03',
      kicker: copy.chapterLabels.outcome.kicker,
      title: copy.chapterLabels.outcome.title,
      shortLabel: copy.chapterLabels.outcome.short,
    },
  ] as const;

  const contentMap: Record<Exclude<ChapterTabId, 'all'>, string> = {
    challenge,
    architecture,
    outcome,
  };

  const handleSelectTab = (nextTab: ChapterTabId) => {
    if (nextTab === activeTab) return;
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setDirection(nextIdx > prevIdx ? 1 : -1);
    setActiveTab(nextTab);
  };

  const activeChapter =
    activeTab === 'all' ? null : chapters.find((chapter) => chapter.id === activeTab) ?? null;

  const dirSign = isRtl ? -1 : 1;
  const enterX = prefersReduced ? 0 : direction * dirSign * 12;
  const exitX = prefersReduced ? 0 : direction * dirSign * -10;

  return (
    <div>
      {/* Segmented Chapter Navigation Bar */}
      <div
        role="tablist"
        aria-label={copy.chaptersAria}
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-hairline-strong/50 bg-canvas-alt p-1"
      >
        <button
          id="chapter-tab-all"
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          aria-controls="chapter-panel"
          onClick={() => handleSelectTab('all')}
          className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 touch-manipulation cursor-pointer ${
            activeTab === 'all'
              ? 'border border-hairline-strong/60 bg-surface font-semibold text-ink shadow-xs dark:border-[#64748B]/70 dark:bg-[#1B2640] dark:shadow-none'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          {copy.fullView}
        </button>

        {chapters.map((chapter) => {
          const isSelected = activeTab === chapter.id;
          return (
            <button
              key={chapter.id}
              id={`chapter-tab-${chapter.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="chapter-panel"
              onClick={() => handleSelectTab(chapter.id)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 touch-manipulation cursor-pointer ${
                isSelected
                  ? 'border border-hairline-strong/60 bg-surface font-semibold text-ink shadow-xs dark:border-[#64748B]/70 dark:bg-[#1B2640] dark:shadow-none'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <span dir="ltr" className="font-mono text-[11px] tabular-nums text-ink-muted">
                {chapter.index}
              </span>
              <span>{chapter.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Compositor-Only Directional Content Swap Panel */}
      <div
        id="chapter-panel"
        role="tabpanel"
        aria-labelledby={`chapter-tab-${activeTab}`}
        className="mt-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === 'all' ? (
            <m.div
              key={`all-${lang}`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: enterX }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: exitX }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.2, ease: EDITORIAL_EASE }
              }
              className="space-y-10"
            >
              {chapters.map((chapter, idx) => (
                <div
                  key={chapter.id}
                  className={idx > 0 ? 'border-t border-hairline pt-10' : ''}
                >
                  <p className="font-mono text-xs font-medium tabular-nums text-ink-muted">
                    {chapter.kicker}
                  </p>
                  <h2 className="mt-2 font-display text-xl font-semibold text-ink sm:text-2xl">
                    {chapter.title}
                  </h2>
                  <p className="mt-4 text-sm leading-8 text-ink-secondary sm:text-[15px]">
                    {contentMap[chapter.id]}
                  </p>
                </div>
              ))}
            </m.div>
          ) : (
            activeChapter && (
              <m.div
                key={`${activeChapter.id}-${lang}`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: enterX }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: exitX }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.2, ease: EDITORIAL_EASE }
                }
                className="min-h-[180px]"
              >
                <p className="font-mono text-xs font-medium tabular-nums text-ink-muted">
                  {activeChapter.kicker}
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold text-ink sm:text-2xl">
                  {activeChapter.title}
                </h2>
                <p className="mt-4 text-sm leading-8 text-ink-secondary sm:text-[15px]">
                  {contentMap[activeChapter.id]}
                </p>

                {/* Quick Sequential Chapter Stepper */}
                <div className="mt-8 flex items-center justify-between border-t border-hairline pt-5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = chapters.findIndex((c) => c.id === activeChapter.id);
                      const prev = chapters[(idx - 1 + chapters.length) % chapters.length];
                      handleSelectTab(prev.id);
                    }}
                    className="text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap touch-manipulation cursor-pointer"
                  >
                    {copy.prevChapter}
                  </button>
                  <span dir="ltr" className="font-mono tabular-nums text-ink-muted">
                    {activeChapter.index} / 03
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = chapters.findIndex((c) => c.id === activeChapter.id);
                      const next = chapters[(idx + 1) % chapters.length];
                      handleSelectTab(next.id);
                    }}
                    className="font-medium text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap touch-manipulation cursor-pointer"
                  >
                    {copy.nextChapter}
                  </button>
                </div>
              </m.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
