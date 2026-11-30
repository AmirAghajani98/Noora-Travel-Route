'use client';

import { ArrowDown, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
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
  hoveredNodeId,
  progressPercent,
  reducedMotion,
  onSelectProgress,
  onBeginJourney,
}: JourneyOverlayProps) {
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const hoveredNode = hoveredNodeId ? GROWTH_NODE_MAP[hoveredNodeId] : null;

  const transition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.34, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-4 pb-5 pt-20 sm:px-8 sm:pb-6 sm:pt-24 lg:px-12">
      {/* Top Subordinate Narrative Zone (RTL start-aligned, keeps central 3D growth path unobstructed) */}
      <div className="flex items-start justify-between gap-6">
        <div className="max-w-lg">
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
                <p className="text-xs font-medium tracking-wide text-[#A8B3C7]">
                  <span className="font-mono tracking-wider text-[#8B5CF6]" dir="ltr">
                    NOORATEAM
                  </span>
                  <span className="mx-2 text-[#64748B]" aria-hidden="true">
                    ·
                  </span>
                  <span>معماری رشد دیجیتال</span>
                </p>
                <h1 className="mt-3.5 font-display text-[clamp(1.95rem,3.6vw,3.25rem)] font-semibold leading-[1.24] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
                  {activeStage.headline}
                </h1>
                <p className="mt-4 max-w-md text-sm leading-7 text-[#A8B3C7] sm:text-base">
                  {activeStage.description}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onBeginJourney}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>آغاز مسیر رشد</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="text-xs text-[#64748B]">
                    اسکرول کنید · ۷ ایستگاه تا سیستم یکپارچه
                  </span>
                </div>
              </motion.div>
            )}

            {activeStage.kind === 'pathway' && (
              <motion.div
                key="journey-pathway"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={transition}
                className="max-w-md rounded-xl border border-[#1E293B]/90 bg-[#070B18]/86 px-5 py-4"
              >
                <p className="text-xs font-medium text-[#3B82F6]">{activeStage.title}</p>
                <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl [text-wrap:balance]">
                  {activeStage.headline}
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#A8B3C7]">
                  {activeStage.description}
                </p>
              </motion.div>
            )}

            {activeStage.kind === 'growth-node' && activeStage.nodeId && (
              <motion.div
                key={`journey-node-${activeStage.nodeId}`}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={transition}
                className="max-w-sm rounded-xl border border-[#1E293B]/90 bg-[#070B18]/88 px-5 py-4 sm:max-w-md"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    dir="ltr"
                    className={`font-mono tabular-nums ${
                      GROWTH_NODE_MAP[activeStage.nodeId].accent === 'cyan'
                        ? 'text-[#22D3EE]'
                        : GROWTH_NODE_MAP[activeStage.nodeId].accent === 'blue'
                          ? 'text-[#3B82F6]'
                          : 'text-[#8B5CF6]'
                    }`}
                  >
                    {GROWTH_NODE_MAP[activeStage.nodeId].stageNumber}
                  </span>
                  <span className="text-[#64748B]" aria-hidden="true">
                    /
                  </span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {GROWTH_NODE_MAP[activeStage.nodeId].faName}
                  </span>
                  <span className="text-[#64748B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-[11px] tracking-wider text-[#64748B]" dir="ltr">
                    {GROWTH_NODE_MAP[activeStage.nodeId].name}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl [text-wrap:balance]">
                  {activeStage.headline}
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#A8B3C7]">
                  {activeStage.description}
                </p>
              </motion.div>
            )}

            {activeStage.kind === 'ecosystem' && (
              <motion.div
                key="journey-ecosystem"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={transition}
                className="max-w-md rounded-xl border border-[#22D3EE]/35 bg-[#070B18]/88 px-5 py-4"
              >
                <p className="flex items-center gap-2 text-xs">
                  <span className="font-mono tabular-nums text-[#22D3EE]" dir="ltr">
                    07 / 07
                  </span>
                  <span className="text-[#64748B]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-medium text-[#F8FAFC]">اکوسیستم یکپارچه</span>
                </p>
                <h2 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl [text-wrap:balance]">
                  {activeStage.headline}
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#A8B3C7]">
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
                className="pointer-events-auto max-w-md rounded-xl border border-[#22D3EE]/35 bg-[#070B18]/90 px-5 py-4"
              >
                <p className="text-xs font-medium text-[#22D3EE]">قلهٔ مسیر · همکاری با نوراتیم</p>
                <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl [text-wrap:balance]">
                  {activeStage.headline}
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#A8B3C7]">
                  {activeStage.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href="#contact"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:bg-[#7C3AED] whitespace-nowrap"
                  >
                    <span>شروع گفت‌وگو</span>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="#services"
                    className="inline-flex min-h-9 items-center rounded-lg border border-[#1E293B] bg-[#0B1024] px-3.5 py-2 text-xs font-medium text-[#A8B3C7] transition-colors hover:text-[#F8FAFC] whitespace-nowrap"
                  >
                    مشاهده خدمات
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Minimal Desktop Pointer Landmark Hint */}
        <div className="hidden lg:block">
          <AnimatePresence>
            {hoveredNode && hoveredNode.id !== activeStage.nodeId && (
              <motion.div
                key={`hover-${hoveredNode.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className="rounded-lg border border-[#1E293B] bg-[#070B18]/90 px-3.5 py-2 text-left"
              >
                <div className="flex items-center justify-end gap-1.5 text-xs text-[#F8FAFC]">
                  <span>{hoveredNode.faName}</span>
                  <span className="font-mono text-[11px] text-[#3B82F6]" dir="ltr">
                    {hoveredNode.stageNumber}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#64748B]">برای حرکت کلیک کنید</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapsible Bottom Journey Navigation Dock (No backdrop-filter over WebGL) */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-4xl flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          aria-controls="noorateam-journey-dock"
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-[#1E293B] bg-[#070B18]/92 px-3 py-1 text-[11px] font-medium text-[#A8B3C7] transition-colors hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>نمایش نقشه مسیر</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>پنهان کردن نقشه مسیر</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div
            id="noorateam-journey-dock"
            className="w-full rounded-xl border border-[#1E293B] bg-[#070B18]/92 px-3 py-2.5 sm:px-4"
          >
            {/* Linear ascending growth progress track */}
            <div className="mb-2.5 flex items-center gap-3">
              <div
                className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[#111B38]"
                role="progressbar"
                aria-label="پیشرفت مسیر رشد سه‌بعدی"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <div
                  className="h-full bg-gradient-to-l from-[#8B5CF6] via-[#3B82F6] to-[#22D3EE]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span
                dir="ltr"
                className="font-mono text-[11px] tabular-nums text-[#A8B3C7] whitespace-nowrap shrink-0"
              >
                {String(progressPercent).padStart(3, '0')}%
              </span>
            </div>

            {/* Interactive 9-stop journey jump rail */}
            <nav aria-label="ایستگاه‌های مسیر رشد" className="grid grid-cols-3 gap-1 sm:grid-cols-9">
              <button
                type="button"
                onClick={() => onSelectProgress(0.0)}
                aria-current={
                  activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                    ? 'step'
                    : undefined
                }
                className={`flex min-h-9 flex-col items-start justify-center rounded-lg px-2 py-1.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer ${
                  activeStage.kind === 'hero' || activeStage.kind === 'pathway'
                    ? 'bg-[#111B38] text-[#F8FAFC] ring-1 ring-[#8B5CF6]/60'
                    : 'text-[#64748B] hover:bg-[#0B1024] hover:text-[#A8B3C7]'
                }`}
              >
                <span className="font-mono text-[10px] leading-none" dir="ltr">
                  00
                </span>
                <span className="mt-1 w-full truncate text-[11px] font-medium leading-none">
                  آغاز
                </span>
              </button>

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
                    aria-label={`حرکت به ایستگاه ${node.stageNumber}: ${node.faName}`}
                    className={`flex min-h-9 flex-col items-start justify-center rounded-lg px-2 py-1.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer ${
                      isSelected
                        ? 'bg-[#111B38] text-[#F8FAFC] ring-1 ring-[#3B82F6]/60'
                        : isPassed
                          ? 'text-[#A8B3C7] hover:bg-[#0B1024] hover:text-[#F8FAFC]'
                          : 'text-[#64748B] hover:bg-[#0B1024] hover:text-[#A8B3C7]'
                    }`}
                  >
                    <span className="font-mono text-[10px] tabular-nums leading-none" dir="ltr">
                      {node.stageNumber}
                    </span>
                    <span className="mt-1 w-full truncate text-[11px] font-medium leading-none">
                      {node.faName}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => onSelectProgress(0.865)}
                aria-current={
                  activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                    ? 'step'
                    : undefined
                }
                className={`flex min-h-9 flex-col items-start justify-center rounded-lg px-2 py-1.5 text-right transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] cursor-pointer ${
                  activeStage.kind === 'ecosystem' || activeStage.kind === 'destination'
                    ? 'bg-[#111B38] text-[#22D3EE] ring-1 ring-[#22D3EE]/60'
                    : 'text-[#64748B] hover:bg-[#0B1024] hover:text-[#A8B3C7]'
                }`}
              >
                <span className="font-mono text-[10px] leading-none" dir="ltr">
                  ALL
                </span>
                <span className="mt-1 w-full truncate text-[11px] font-medium leading-none">
                  اکوسیستم
                </span>
              </button>
            </nav>
          </div>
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
