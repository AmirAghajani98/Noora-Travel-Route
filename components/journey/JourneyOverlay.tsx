'use client';

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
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
import BrandLogo from '@/components/site/BrandLogo';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import {
  getGrowthNodeCopy,
  getJourneyStageCopy,
  UI_COPY,
} from '@/lib/i18n';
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
  const { lang, isRtl } = useSitePreferences();

  const copy = UI_COPY[lang].journey;
  const stageCopy = getJourneyStageCopy(activeStage, lang);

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
  }, [dockCollapsed, activeStage.id, lang, onDockHeightChange]);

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
  const activeNodeCopy = activeNode ? getGrowthNodeCopy(activeNode.id, lang) : null;
  const compactStageLabel =
    activeNode && activeNodeCopy
      ? `${activeNode.stageNumber} · ${activeNodeCopy.label}`
      : stageCopy.title;

  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;
  const PrevChevron = isRtl ? ChevronRight : ChevronLeft;
  const NextChevron = isRtl ? ChevronLeft : ChevronRight;

  const transition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-3 pb-3 pt-18 sm:px-8 sm:pb-6 sm:pt-24 lg:px-12">
      {/* Subtle feathered matte blur & scrim ONLY on the Hero stage to keep headline crisply readable */}
      <AnimatePresence>
        {activeStage.kind === 'hero' && (
          <motion.div
            key="journey-hero-scrim"
            aria-hidden="true"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={transition}
            className="pointer-events-none absolute inset-0 -z-10"
          >
            {/* Feathered frosted blur over the upper / text side of the 3D tunnel */}
            <div
              className="absolute inset-0 bg-[#F4F7FB]/74 backdrop-blur-[9px] dark:bg-[#0B1120]/54"
              style={{
                maskImage: isRtl
                  ? 'radial-gradient(ellipse 76% 72% at 78% 24%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0) 100%)'
                  : 'radial-gradient(ellipse 76% 72% at 22% 24%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage: isRtl
                  ? 'radial-gradient(ellipse 76% 72% at 78% 24%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0) 100%)'
                  : 'radial-gradient(ellipse 76% 72% at 22% 24%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0) 100%)',
              }}
            />

            {/* Gentle full-width top wash so mobile and desktop headlines remain crisply legible */}
            <div className="absolute inset-x-0 top-0 h-[64%] bg-gradient-to-b from-[#F4F7FB]/90 via-[#F4F7FB]/58 to-transparent dark:from-[#0B1120]/78 dark:via-[#0B1120]/40 dark:to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Opening Frame — Calm Architectural Hero ONLY on the Hero stage */}
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <AnimatePresence mode="wait">
          {activeStage.kind === 'hero' && (
            <motion.div
              key={`journey-hero-${lang}`}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={transition}
              className="pointer-events-auto max-w-xl"
            >
              <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary sm:text-sm">
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <BrandLogo variant="mark" alt="" className="h-[14px] sm:h-[16px]" />
                  <span className="font-latin tracking-[0.14em] text-ink">
                    NOORATEAM
                  </span>
                </span>
                <span className="text-ink-muted/75" aria-hidden="true">
                  ·
                </span>
                <span>{copy.heroSub}</span>
              </p>

              <h1 className="mt-2.5 font-display text-[clamp(1.75rem,4.1vw,3.5rem)] font-bold leading-[1.22] tracking-tight text-ink sm:mt-3.5 [text-wrap:balance]">
                {stageCopy.headline}
              </h1>

              <p className="mt-3 max-w-lg text-sm font-medium leading-7 text-ink-secondary sm:mt-4 sm:text-base sm:leading-8 lg:text-[17px]">
                {copy.heroDesc}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
                <button
                  type="button"
                  onClick={onBeginJourney}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-5 py-2 text-xs font-semibold text-canvas transition-colors duration-150 hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink whitespace-nowrap cursor-pointer sm:min-h-12 sm:px-6 sm:py-2.5 sm:text-[15px]"
                >
                  <span>{copy.beginJourney}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onSkipToServices}
                  className="px-2.5 py-2 text-xs font-semibold text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink whitespace-nowrap cursor-pointer sm:text-sm"
                >
                  {copy.skipDirect}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Single-Layer Unified Minimal Bottom Dock (Dual-theme calibrated over 3D canvas) */}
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
              aria-label={copy.prevStage}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
            >
              <PrevChevron className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="px-1.5 text-xs font-semibold text-ink whitespace-nowrap sm:text-sm">
              {compactStageLabel}
            </span>

            <button
              type="button"
              onClick={onStepNext}
              disabled={!canStepNext}
              aria-label={copy.nextStage}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
            >
              <NextChevron className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="h-4 w-px bg-hairline-strong" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setDockCollapsed(false)}
              aria-expanded={false}
              aria-controls="noorateam-journey-dock"
              aria-label={copy.showDetailsAria}
              className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink whitespace-nowrap cursor-pointer"
            >
              <span>{copy.details}</span>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <motion.section
            id="noorateam-journey-dock"
            aria-label={copy.dockAria}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
            className="soft-dark-hud pointer-events-auto w-full rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3.5"
          >
            {/* Stationary Stage Narrative (Pathway, Stages 01–07, Ecosystem, Destination) */}
            {activeStage.kind !== 'hero' && (
              <div className="mb-2.5 border-b border-hairline pb-2.5 sm:mb-3 sm:pb-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeStage.id}-${lang}`}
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
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-hairline-strong bg-ink/[0.04] text-ink-secondary">
                            {activeStage.kind === 'pathway' ? (
                              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : activeStage.kind === 'ecosystem' ? (
                              <EcosystemIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 text-xs min-w-0 sm:text-sm">
                          {activeNode && activeNodeCopy ? (
                            <>
                              <span
                                dir="ltr"
                                className="font-mono font-semibold tabular-nums text-ink-muted"
                              >
                                {activeNode.stageNumber}/07
                              </span>
                              <span className="text-ink-muted/75" aria-hidden="true">
                                ·
                              </span>
                              <span className="truncate font-bold text-ink">
                                {activeNodeCopy.label}
                              </span>
                            </>
                          ) : (
                            <span className="truncate font-bold text-ink">
                              {stageCopy.title}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {activeNode ? (
                          <button
                            type="button"
                            onClick={() => onConsultStage(activeNode.id)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink whitespace-nowrap cursor-pointer"
                          >
                            <span>{copy.consult}</span>
                            <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : activeStage.kind === 'destination' ||
                          activeStage.kind === 'ecosystem' ? (
                          <button
                            type="button"
                            onClick={() => onConsultStage('full')}
                            className="inline-flex min-h-8 items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas transition-colors hover:bg-ink/90 whitespace-nowrap cursor-pointer"
                          >
                            <span>{copy.startTalk}</span>
                            <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => setDockCollapsed(true)}
                          aria-expanded={true}
                          aria-controls="noorateam-journey-dock"
                          aria-label={copy.collapseDockAria}
                          title={copy.zenTooltip}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer"
                        >
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <h2 className="mt-1.5 font-display text-[13px] font-bold leading-snug text-ink sm:text-base lg:text-[18px] [text-wrap:balance]">
                      {stageCopy.headline}
                    </h2>
                    <p className="mt-0.5 line-clamp-2 max-w-2xl text-[11px] leading-5 text-ink-secondary sm:mt-1.5 sm:line-clamp-none sm:text-sm sm:leading-6 lg:text-[15px] lg:leading-7">
                      {stageCopy.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* Unified Control Bar: Prev/Next + Calm Single-Tone Scrubber + Skip */}
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onStepPrev}
                  disabled={!canStepPrev}
                  aria-label={copy.prevStage}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline-strong bg-ink/[0.03] text-ink-secondary transition-colors hover:border-ink/30 hover:text-ink disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer"
                >
                  <PrevChevron className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onStepNext}
                  disabled={!canStepNext}
                  aria-label={copy.nextStage}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline-strong bg-ink/[0.03] text-ink-secondary transition-colors hover:border-ink/30 hover:text-ink disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink cursor-pointer"
                >
                  <NextChevron className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Calm Monochrome Station Scrubber */}
              <nav
                aria-label={copy.scrubberAria}
                className="relative flex flex-1 items-center justify-between gap-0.5 px-1 sm:px-3"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-ink/[0.18] sm:inset-x-5"
                >
                  <div
                    className="h-full bg-ink/85 transition-[width] duration-150"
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
                  aria-label={copy.startNodeLabel}
                  title={copy.startNodeTitle}
                  className="group relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink cursor-pointer sm:h-8 sm:w-8"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full border transition-transform duration-150 ${
                      activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                        ? 'scale-120 border-ink bg-ink'
                        : 'border-ink/55 bg-surface group-hover:border-ink'
                    }`}
                  />
                </button>

                {/* 01–07 Nodes */}
                {GROWTH_NODES.map((node) => {
                  const lm = JOURNEY_LANDMARK_MAP[node.id];
                  const nodeCopy = getGrowthNodeCopy(node.id, lang);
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
                      aria-label={`${copy.moveToStage} ${node.stageNumber}: ${nodeCopy.label}`}
                      title={`${node.stageNumber} · ${nodeCopy.label}`}
                      className="group relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink cursor-pointer sm:h-8 sm:w-8"
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full border transition-transform duration-150 ${
                          isSelected
                            ? 'scale-125 border-ink bg-accent'
                            : isPassed
                              ? 'border-ink/70 bg-ink-secondary'
                              : 'border-ink/55 bg-surface group-hover:border-ink'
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
                  aria-label={copy.summitLabel}
                  title={copy.summitLabel}
                  className="group relative z-10 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink cursor-pointer sm:h-8 sm:w-8"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full border transition-transform duration-150 ${
                      activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                        ? 'scale-125 border-ink bg-accent'
                        : 'border-ink/55 bg-surface group-hover:border-ink'
                    }`}
                  />
                </button>
              </nav>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onSkipToServices}
                  className="px-1.5 py-1 text-[11px] font-semibold text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink whitespace-nowrap cursor-pointer sm:text-sm"
                >
                  <span className="sm:hidden">{copy.servicesShort}</span>
                  <span className="hidden sm:inline">{copy.jumpToServices}</span>
                </button>

                {activeStage.kind === 'hero' && (
                  <button
                    type="button"
                    onClick={() => setDockCollapsed(true)}
                    aria-expanded={true}
                    aria-controls="noorateam-journey-dock"
                    aria-label={copy.collapseDockAria}
                    title={copy.zenTooltip}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/[0.06] hover:text-ink cursor-pointer"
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
      <ol className="sr-only" aria-label={copy.srStagesAria}>
        {JOURNEY_STAGES.map((stage) => {
          const localized = getJourneyStageCopy(stage, lang);
          return (
            <li key={stage.id}>
              <h3>
                {stage.indexLabel} — {localized.title}
              </h3>
              <p>{localized.headline}</p>
              <p>{localized.description}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
