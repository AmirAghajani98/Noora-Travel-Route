'use client';

import { ArrowDown, ArrowLeft, ChevronLeft, ChevronRight, Flag, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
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
import { ACCENT_STYLES, ECOSYSTEM_ICON } from './stage-icons';

interface JourneyOverlayProps {
  activeStage: JourneyStageDescriptor;
  hoveredNodeId: GrowthNodeId | null;
  progressPercent: number;
  reducedMotion: boolean;
  onSelectProgress: (progress: number) => void;
  onBeginJourney: () => void;
}

export default function JourneyOverlay({
  activeStage,
  progressPercent,
  reducedMotion,
  onSelectProgress,
  onBeginJourney,
}: JourneyOverlayProps) {
  const [railCollapsed, setRailCollapsed] = useState(false);

  const EcosystemIcon = ECOSYSTEM_ICON;

  const transition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.34, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 px-4 pb-6 pt-24 sm:px-8 sm:pt-28 lg:px-12">
      {/* Main Top-Right Narrative Zone — Clean Hero & Summit Only (Stages 01–07 display inline beside their 3D markers) */}
      <div className="max-w-md sm:max-w-lg">
        <AnimatePresence mode="wait">
          {activeStage.kind === 'hero' && (
            <motion.div
              key="journey-hero"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={transition}
              className="pointer-events-auto"
            >
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[#A8B3C7]">
                <span className="font-mono tracking-wider text-[#A78BFA]" dir="ltr">
                  NOORATEAM
                </span>
                <span className="h-3 w-px bg-white/[0.16]" aria-hidden="true" />
                <span>معماری رشد دیجیتال</span>
              </p>

              <h1 className="mt-3.5 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-semibold leading-[1.26] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
                {activeStage.headline}
              </h1>

              <p className="mt-3.5 max-w-md text-sm leading-7 text-[#A8B3C7]">
                با اسکرول، در امتداد هفت ایستگاه کلیدی رشد از زیرساخت تا هوشمندی یکپارچه حرکت کنید.
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onBeginJourney}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#A78BFA]/50 bg-gradient-to-l from-[#7C3AED] to-[#4F46E5] px-5 py-2.5 text-sm font-medium text-[#F8FAFC] shadow-[0_12px_28px_-10px_rgba(124,58,237,0.7),0_0_22px_-6px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all hover:border-[#C4B5FD]/70 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap cursor-pointer"
                >
                  <span>آغاز مسیر رشد</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {activeStage.kind === 'ecosystem' && (
            <motion.div
              key="journey-ecosystem"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={transition}
              className="soft-dark-hud max-w-sm rounded-3xl border-[#22D3EE]/38 px-4 py-4 shadow-[0_18px_46px_-18px_rgba(2,6,20,0.88),0_0_26px_-10px_rgba(34,211,238,0.34),inset_0_1px_0_rgba(255,255,255,0.09)]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/14 text-[#67E8F9]">
                  <EcosystemIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold tabular-nums text-[#22D3EE]" dir="ltr">
                    07 / 07
                  </span>
                  <span className="font-semibold text-[#F8FAFC]">اکوسیستم یکپارچه</span>
                </p>
              </div>
              <h2 className="mt-2.5 font-display text-base font-semibold leading-snug text-[#F8FAFC] [text-wrap:balance]">
                {activeStage.headline}
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-[#A8B3C7]">
                {activeStage.description}
              </p>
            </motion.div>
          )}

          {activeStage.kind === 'destination' && (
            <motion.div
              key="journey-destination"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={transition}
              className="soft-dark-hud pointer-events-auto max-w-sm rounded-3xl border-[#22D3EE]/40 px-5 py-4 shadow-[0_20px_48px_-18px_rgba(2,6,20,0.9),0_0_28px_-10px_rgba(34,211,238,0.36),inset_0_1px_0_rgba(255,255,255,0.09)]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/14 text-[#67E8F9]">
                  <Flag className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-xs font-semibold text-[#22D3EE]">
                  قلهٔ مسیر · همکاری با نوراتیم
                </p>
              </div>
              <h2 className="mt-2.5 font-display text-base font-semibold leading-snug text-[#F8FAFC] [text-wrap:balance]">
                {activeStage.headline}
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-[#A8B3C7]">
                {activeStage.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href="#contact"
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#A78BFA]/50 bg-gradient-to-l from-[#7C3AED] to-[#4F46E5] px-4 py-1.5 text-xs font-medium text-[#F8FAFC] shadow-[0_10px_24px_-10px_rgba(124,58,237,0.7)] transition-all hover:brightness-110 whitespace-nowrap"
                >
                  <span>شروع گفت‌وگو</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="#services"
                  className="soft-dark-pill inline-flex min-h-9 items-center px-4 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] whitespace-nowrap"
                >
                  مشاهده خدمات
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Vertical Side Station Rail (Pinned cleanly on the left edge, zero bottom clutter) */}
      <aside
        aria-label="ناوبری عمودی ایستگاه‌های مسیر رشد"
        className="pointer-events-auto absolute left-3 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1.5 sm:left-5"
      >
        {!railCollapsed && (
          <div
            id="noorateam-vertical-rail"
            className="soft-dark-hud relative flex flex-col rounded-3xl px-2 py-3 sm:px-3 sm:py-3.5"
          >
            {/* Slim vertical luminous progress track */}
            <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
              <span className="hidden text-[10px] font-medium text-[#64748B] md:inline">
                ایستگاه‌ها
              </span>
              <span
                dir="ltr"
                className="font-mono text-[10px] tabular-nums text-[#A8B3C7]"
              >
                {String(progressPercent).padStart(2, '0')}%
              </span>
            </div>

            <div className="relative flex flex-col gap-0.5">
              {/* Vertical rail spine background + neon fill */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-[11px] top-3 w-[2px] overflow-hidden rounded-full bg-white/[0.08]"
              >
                <div
                  className="w-full rounded-full bg-gradient-to-b from-[#A78BFA] via-[#3B82F6] to-[#22D3EE] shadow-[0_0_10px_rgba(34,211,238,0.7)] transition-[height] duration-150"
                  style={{ height: `${progressPercent}%` }}
                />
              </div>

              <nav aria-label="ایستگاه‌های مسیر رشد" className="relative flex flex-col gap-0.5">
                {/* 00: Start */}
                <button
                  type="button"
                  onClick={() => onSelectProgress(0.0)}
                  aria-current={
                    activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                      ? 'step'
                      : undefined
                  }
                  aria-label="حرکت به نقطه آغاز"
                  className={`group flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer ${
                    activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                      ? 'bg-white/[0.06] text-[#F8FAFC]'
                      : 'text-[#64748B] hover:bg-white/[0.03] hover:text-[#CBD5E1]'
                  }`}
                >
                  <span className="hidden min-w-[78px] text-[11px] font-medium md:inline">
                    آغاز مسیر
                  </span>
                  <span
                    className={`relative z-10 flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full border transition-all ${
                      activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                        ? 'scale-125 border-white/80 bg-[#A78BFA] shadow-[0_0_10px_rgba(167,139,250,0.85)]'
                        : 'border-white/25 bg-[#0C142B] group-hover:border-[#A78BFA]/70'
                    }`}
                  />
                </button>

                {/* 01–07: Growth Stations */}
                {GROWTH_NODES.map((node) => {
                  const lm = JOURNEY_LANDMARK_MAP[node.id];
                  const accent = ACCENT_STYLES[node.accent];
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
                      aria-label={`حرکت به ایستگاه ${node.stageNumber}: ${node.faName}`}
                      className={`group flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer ${
                        isSelected
                          ? 'bg-white/[0.07] text-[#F8FAFC]'
                          : isPassed
                            ? 'text-[#A8B3C7] hover:bg-white/[0.03] hover:text-[#F8FAFC]'
                            : 'text-[#64748B] hover:bg-white/[0.03] hover:text-[#CBD5E1]'
                      }`}
                    >
                      <span className="hidden min-w-[78px] items-center justify-end gap-1.5 text-[11px] font-medium md:flex">
                        <span className="truncate">{node.faName}</span>
                        <span
                          dir="ltr"
                          className={`font-mono text-[9px] tabular-nums ${
                            isSelected ? accent.text : 'opacity-65'
                          }`}
                        >
                          {node.stageNumber}
                        </span>
                      </span>
                      <span
                        className={`relative z-10 h-2.5 w-2.5 shrink-0 rounded-full border transition-all ${
                          isSelected
                            ? `scale-125 border-white/85 ${accent.dotBg}`
                            : isPassed
                              ? `border-white/35 ${accent.dotBg} opacity-70`
                              : 'border-white/25 bg-[#0C142B] group-hover:border-white/60'
                        }`}
                        style={
                          isSelected
                            ? { boxShadow: `0 0 11px ${accent.hex}` }
                            : undefined
                        }
                      />
                    </button>
                  );
                })}

                {/* Summit: Integrated Ecosystem */}
                <button
                  type="button"
                  onClick={() => onSelectProgress(0.865)}
                  aria-current={
                    activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                      ? 'step'
                      : undefined
                  }
                  aria-label="حرکت به اکوسیستم یکپارچه"
                  className={`group flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer ${
                    activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                      ? 'bg-white/[0.07] text-[#22D3EE]'
                      : 'text-[#64748B] hover:bg-white/[0.03] hover:text-[#CBD5E1]'
                  }`}
                >
                  <span className="hidden min-w-[78px] items-center justify-end gap-1 text-[11px] font-medium md:flex">
                    <span>اکوسیستم</span>
                    <Sparkles className="h-2.5 w-2.5 opacity-75" aria-hidden="true" />
                  </span>
                  <span
                    className={`relative z-10 h-2.5 w-2.5 shrink-0 rounded-full border transition-all ${
                      activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                        ? 'scale-125 border-white/85 bg-[#22D3EE] shadow-[0_0_11px_rgba(34,211,238,0.9)]'
                        : 'border-white/25 bg-[#0C142B] group-hover:border-[#22D3EE]/70'
                    }`}
                  />
                </button>
              </nav>
            </div>
          </div>
        )}

        {/* Quiet Collapse/Expand Pill Toggle */}
        <button
          type="button"
          onClick={() => setRailCollapsed((prev) => !prev)}
          aria-expanded={!railCollapsed}
          aria-controls="noorateam-vertical-rail"
          aria-label={railCollapsed ? 'نمایش منوی ایستگاه‌ها' : 'جمع کردن منوی ایستگاه‌ها'}
          className="soft-dark-pill flex h-8 w-8 items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer"
        >
          {railCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </aside>

      {/* Whisper-quiet bottom scroll cue shown ONLY on the clean Hero opening frame */}
      {activeStage.kind === 'hero' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
          <span className="soft-dark-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] text-[#94A3B8]">
            <ArrowDown className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
            <span>برای شروع مسیر اسکرول کنید</span>
          </span>
        </div>
      )}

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
