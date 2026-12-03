'use client';

import {
  ArrowDown,
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Flag,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import {
  JOURNEY_LANDMARK_MAP,
  JOURNEY_STAGES,
  type JourneyStageDescriptor,
} from './config/journey-stages';
import { ECOSYSTEM_ICON } from './stage-icons';
import StageVisualIcon from './StageVisualIcon';

interface JourneyOverlayProps {
  activeStage: JourneyStageDescriptor;
  hoveredNodeId: GrowthNodeId | null;
  progressPercent: number;
  reducedMotion: boolean;
  canStepPrev: boolean;
  canStepNext: boolean;
  onSelectProgress: (progress: number) => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onBeginJourney: () => void;
  onSkipToServices: () => void;
  onConsultStage: (focusPillar: string) => void;
  onDockHeightChange: (heightPx: number) => void;
}

export default function JourneyOverlay({
  activeStage,
  progressPercent,
  reducedMotion,
  canStepPrev,
  canStepNext,
  onSelectProgress,
  onStepPrev,
  onStepNext,
  onBeginJourney,
  onSkipToServices,
  onConsultStage,
  onDockHeightChange,
}: JourneyOverlayProps) {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const dockWrapperRef = useRef<HTMLDivElement | null>(null);

  // Measure live bottom dock height so the 3D camera dynamically frames
  // above the panel with zero mobile occlusion.
  useEffect(() => {
    const el = dockWrapperRef.current;
    if (!el) return;

    const reportHeight = () => {
      const rect = el.getBoundingClientRect();
      const bottomPad = window.innerWidth < 640 ? 12 : 24;
      onDockHeightChange(dockCollapsed ? 0 : Math.ceil(rect.height + bottomPad));
    };

    reportHeight();
    const ro = new ResizeObserver(reportHeight);
    ro.observe(el);
    window.addEventListener('resize', reportHeight, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', reportHeight);
    };
  }, [dockCollapsed, activeStage.id, onDockHeightChange]);

  // Keyboard shortcut 'H' toggles Cinema / Zen Mode (collapsed HUD)
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key.toLowerCase() === 'h' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const EcosystemIcon = ECOSYSTEM_ICON;
  const activeNode = activeStage.nodeId ? GROWTH_NODE_MAP[activeStage.nodeId] : null;
  const compactStageLabel = activeNode
    ? `${activeNode.stageNumber} · ${activeNode.faName}`
    : activeStage.title;

  const transition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-3 pb-3 pt-18 sm:px-8 sm:pb-6 sm:pt-24 lg:px-12">
      {/* Top Opening Frame — Calm Architectural Hero ONLY on the Hero stage */}
      <div className="mx-auto w-full max-w-7xl">
        <AnimatePresence mode="wait">
          {activeStage.kind === 'hero' && (
            <motion.div
              key="journey-hero"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={transition}
              className="pointer-events-auto max-w-lg"
            >
              <p className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
                <span className="font-latin tracking-[0.14em] text-[#CBD5E1]" dir="ltr">
                  NOORATEAM
                </span>
                <span className="text-white/25" aria-hidden="true">
                  ·
                </span>
                <span>معماری رشد دیجیتال</span>
              </p>

              <h1 className="mt-2.5 font-display text-[clamp(1.65rem,3.6vw,3rem)] font-semibold leading-[1.24] tracking-tight text-[#F8FAFC] sm:mt-3 [text-wrap:balance]">
                {activeStage.headline}
              </h1>

              <p className="mt-2.5 max-w-md text-xs leading-6 text-[#B8C4D8] sm:mt-3.5 sm:text-[15px] sm:leading-7">
                با اسکرول یا کنترل‌های مسیر، هفت ایستگاه کلیدی رشد را از زیرساخت تا هوشمندی
                یکپارچه دنبال کنید.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6">
                <button
                  type="button"
                  onClick={onBeginJourney}
                  className="btn-primary-noora inline-flex min-h-10 items-center gap-2 px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC] whitespace-nowrap cursor-pointer sm:min-h-11 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <span>آغاز مسیر رشد</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onSkipToServices}
                  className="text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8FAFC] whitespace-nowrap cursor-pointer px-2 py-2"
                >
                  مشاهده مستقیم خدمات
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Single-Layer Unified Minimal Bottom Dock (Integrated collapse control, zero stacked pills) */}
      <div
        ref={dockWrapperRef}
        className="pointer-events-none mx-auto flex w-full max-w-3xl justify-center"
      >
        {dockCollapsed ? (
          <div
            id="noorateam-journey-dock"
            className="soft-dark-hud pointer-events-auto inline-flex items-center gap-2 rounded-full px-2.5 py-1.5"
          >
            <button
              type="button"
              onClick={onStepPrev}
              disabled={!canStepPrev}
              aria-label="ایستگاه قبلی"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#CBD5E1] transition-colors hover:bg-white/[0.06] hover:text-[#F8FAFC] disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="px-1.5 text-xs font-medium text-[#F8FAFC] whitespace-nowrap">
              {compactStageLabel}
            </span>

            <button
              type="button"
              onClick={onStepNext}
              disabled={!canStepNext}
              aria-label="ایستگاه بعدی"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#CBD5E1] transition-colors hover:bg-white/[0.06] hover:text-[#F8FAFC] disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="h-4 w-px bg-white/[0.12]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setDockCollapsed(false)}
              aria-expanded={false}
              aria-controls="noorateam-journey-dock"
              aria-label="نمایش جزئیات ایستگاه"
              className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium text-[#CBD5E1] transition-colors hover:bg-white/[0.06] hover:text-[#F8FAFC] whitespace-nowrap cursor-pointer"
            >
              <span>جزئیات</span>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <motion.section
            id="noorateam-journey-dock"
            aria-label="پنل کنترل و اطلاعات ایستگاه فعال مسیر رشد"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
            className="soft-dark-hud pointer-events-auto w-full rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3.5"
          >
            {/* Stationary Stage Narrative (Pathway, Stages 01–07, Ecosystem, Destination) */}
            {activeStage.kind !== 'hero' && (
              <div className="mb-2.5 border-b border-white/[0.08] pb-2.5 sm:mb-3 sm:pb-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -3 }}
                    transition={transition}
                  >
                    {/* Unified Top Row: Stage Identity + Subtle Consult Action + Integrated Collapse Button */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {activeNode ? (
                          <StageVisualIcon nodeId={activeNode.id} size="sm" />
                        ) : (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-[#CBD5E1]">
                            {activeStage.kind === 'pathway' ? (
                              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : activeStage.kind === 'ecosystem' ? (
                              <EcosystemIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 text-xs min-w-0">
                          {activeNode ? (
                            <>
                              <span
                                dir="ltr"
                                className="font-mono font-medium tabular-nums text-[#94A3B8]"
                              >
                                {activeNode.stageNumber}/07
                              </span>
                              <span className="text-white/25" aria-hidden="true">
                                ·
                              </span>
                              <span className="truncate font-semibold text-[#F8FAFC]">
                                {activeNode.faName}
                              </span>
                            </>
                          ) : (
                            <span className="truncate font-semibold text-[#F8FAFC]">
                              {activeStage.title}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {activeNode ? (
                          <button
                            type="button"
                            onClick={() =>
                              onConsultStage(`${activeNode.stageNumber} / ${activeNode.faName}`)
                            }
                            className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-white/[0.06] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC] whitespace-nowrap cursor-pointer"
                          >
                            <span>مشاوره</span>
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : activeStage.kind === 'destination' ||
                          activeStage.kind === 'ecosystem' ? (
                          <button
                            type="button"
                            onClick={() => onConsultStage('سیستم جامع و یکپارچه رشد')}
                            className="btn-primary-noora inline-flex min-h-8 items-center gap-1 px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer"
                          >
                            <span>شروع گفت‌وگو</span>
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => setDockCollapsed(true)}
                          aria-expanded={true}
                          aria-controls="noorateam-journey-dock"
                          aria-label="جمع کردن پنل مسیر"
                          title="نمایش کامل صحنه (H)"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-white/[0.06] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC] cursor-pointer"
                        >
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <h2 className="mt-1.5 font-display text-[13px] font-semibold leading-snug text-[#F8FAFC] sm:text-[15px] [text-wrap:balance]">
                      {activeStage.headline}
                    </h2>
                    <p className="mt-0.5 line-clamp-2 max-w-2xl text-[11px] leading-5 text-[#B8C4D8] sm:mt-1 sm:line-clamp-none sm:text-[13px] sm:leading-6">
                      {activeStage.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* Unified Control Bar: Prev/Next + Calm Single-Tone Scrubber + Skip (+ Collapse on Hero) */}
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onStepPrev}
                  disabled={!canStepPrev}
                  aria-label="ایستگاه قبلی"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.03] text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-[#F8FAFC] disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onStepNext}
                  disabled={!canStepNext}
                  aria-label="ایستگاه بعدی"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.03] text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-[#F8FAFC] disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Calm Monochrome Station Scrubber (Zero rainbow gradient or percentage noise) */}
              <nav
                aria-label="ایستگاه‌های مسیر رشد"
                className="relative flex flex-1 items-center justify-between gap-0.5 px-1 sm:px-3"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-1/2 h-px -translate-y-1/2 overflow-hidden bg-white/[0.14] sm:inset-x-5"
                >
                  <div
                    className="h-full bg-[#F8FAFC]/80 transition-[width] duration-150"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Start Node */}
                <button
                  type="button"
                  onClick={() => onSelectProgress(0.0)}
                  aria-current={
                    activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                      ? 'step'
                      : undefined
                  }
                  aria-label="نقطه آغاز"
                  title="آغاز مسیر"
                  className="group relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F8FAFC] cursor-pointer sm:h-8 sm:w-8"
                >
                  <span
                    className={`h-2 w-2 rounded-full border transition-transform duration-150 ${
                      activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                        ? 'scale-125 border-[#F8FAFC] bg-[#F8FAFC]'
                        : 'border-white/35 bg-[#0A1124] group-hover:border-white/75'
                    }`}
                  />
                </button>

                {/* 01–07 Nodes */}
                {GROWTH_NODES.map((node) => {
                  const lm = JOURNEY_LANDMARK_MAP[node.id];
                  const isSelected = activeStage.nodeId === node.id;
                  const isPassed =
                    activeStage.kind === 'ecosystem' ||
                    activeStage.kind === 'destination' ||
                    (activeStage.nodeId !== undefined &&
                      node.stageIndex < GROWTH_NODE_MAP[activeStage.nodeId].stageIndex);

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onSelectProgress(lm.focusProgress)}
                      aria-current={isSelected ? 'step' : undefined}
                      aria-label={`ایستگاه ${node.stageNumber}: ${node.faName}`}
                      title={`${node.stageNumber} · ${node.faName}`}
                      className="group relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F8FAFC] cursor-pointer sm:h-8 sm:w-8"
                    >
                      <span
                        className={`h-2 w-2 rounded-full border transition-transform duration-150 ${
                          isSelected
                            ? 'scale-130 border-[#F8FAFC] bg-[#8B5CF6]'
                            : isPassed
                              ? 'border-white/50 bg-[#CBD5E1]'
                              : 'border-white/30 bg-[#0A1124] group-hover:border-white/75'
                        }`}
                      />
                    </button>
                  );
                })}

                {/* Summit Node */}
                <button
                  type="button"
                  onClick={() => onSelectProgress(0.865)}
                  aria-current={
                    activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                      ? 'step'
                      : undefined
                  }
                  aria-label="اکوسیستم یکپارچه"
                  title="اکوسیستم یکپارچه"
                  className="group relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F8FAFC] cursor-pointer sm:h-8 sm:w-8"
                >
                  <span
                    className={`h-2 w-2 rounded-full border transition-transform duration-150 ${
                      activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                        ? 'scale-130 border-[#F8FAFC] bg-[#8B5CF6]'
                        : 'border-white/30 bg-[#0A1124] group-hover:border-white/75'
                    }`}
                  />
                </button>
              </nav>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onSkipToServices}
                  className="px-1.5 py-1 text-[11px] font-medium text-[#94A3B8] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC] whitespace-nowrap cursor-pointer sm:text-xs"
                >
                  <span className="sm:hidden">خدمات</span>
                  <span className="hidden sm:inline">پرش به خدمات</span>
                </button>

                {activeStage.kind === 'hero' && (
                  <button
                    type="button"
                    onClick={() => setDockCollapsed(true)}
                    aria-expanded={true}
                    aria-controls="noorateam-journey-dock"
                    aria-label="جمع کردن پنل مسیر"
                    title="نمایش کامل صحنه (H)"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-white/[0.06] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </motion.section>
        )}
      </div>

      {/* Complete Semantic HTML Narrative for Screen Readers & SEO */}
      <ol className="sr-only" aria-label="مراحل مسیر رشد سه‌بعدی نوراتیم">
        {JOURNEY_STAGES.map((stage) => (
          <li key={stage.id}>
            <h3>
              {stage.indexLabel} — {stage.title}
            </h3>
            <p>{stage.headline}</p>
            <p>{stage.description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
