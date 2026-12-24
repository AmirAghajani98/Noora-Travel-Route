'use client';

import { ArrowDown, ChevronDown, ChevronUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
} from './config/growth-nodes';

interface GrowthNetworkContentProps {
  mode: 'discovery' | 'node' | 'ecosystem';
  activeNodeIndex: number;
  hoveredNodeId: GrowthNodeId | null;
  progressPercent: number;
  reducedMotion: boolean;
  onSelectStage: (progress: number) => void;
  onExploreStart: () => void;
}

export default function GrowthNetworkContent({
  mode,
  activeNodeIndex,
  hoveredNodeId,
  progressPercent,
  reducedMotion,
  onSelectStage,
  onExploreStart,
}: GrowthNetworkContentProps) {
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const activeNode =
    mode === 'node' && activeNodeIndex >= 0 ? GROWTH_NODES[activeNodeIndex] : null;
  const hoveredNode = hoveredNodeId ? GROWTH_NODE_MAP[hoveredNodeId] : null;

  // Subordinate typography transition settings
  const transitionConfig = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-4 pb-5 pt-20 sm:px-8 sm:pb-6 sm:pt-24 lg:px-12">
      {/* Top-Left Subordinate Editorial Context — never covers center 3D composition */}
      <div className="flex items-start justify-between gap-6">
        <div className="max-w-md sm:max-w-lg">
          <AnimatePresence mode="wait">
            {mode === 'discovery' && (
              <motion.div
                key="stage-discovery"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={transitionConfig}
                className="pointer-events-auto"
              >
                <p className="font-mono text-xs tracking-wider text-[#CBD5E1]">
                  NOORATEAM · BUSINESS GROWTH NETWORK
                </p>
                <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#F1F5F9] [text-wrap:balance]">
                  Growth, architected as a connected system.
                </h1>
                <p className="mt-3.5 max-w-md text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  Seven distinct business disciplines—initially independent—brought into spatial
                  and operational alignment as you scroll.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onExploreStart}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#FF6B1A] px-4 py-2 text-sm font-medium text-[#0B1120] transition-colors hover:bg-[#FF8C4A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore the System</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs text-[#94A3B8]">
                    Scroll to assemble · 07 Stages
                  </span>
                </div>
              </motion.div>
            )}

            {mode === 'node' && activeNode && (
              <motion.div
                key={`stage-${activeNode.id}`}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={transitionConfig}
                className="max-w-sm rounded-xl border border-[#2A3856] bg-[#0B1120]/86 px-5 py-4 sm:max-w-md"
              >
                <div className="flex items-center gap-2 font-mono text-xs tracking-wider">
                  <span
                    className={
                      activeNode.accent === 'cyan'
                        ? 'text-[#22C7E5]'
                        : activeNode.accent === 'spark'
                          ? 'text-[#FF8C4A]'
                          : activeNode.accent === 'violet'
                            ? 'text-[#A78BFA]'
                            : 'text-[#6B8EFF]'
                    }
                  >
                    {activeNode.stageNumber}
                  </span>
                  <span className="text-[#94A3B8]" aria-hidden="true">
                    /
                  </span>
                  <span className="text-[#F1F5F9]">{activeNode.name}</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold leading-snug tracking-tight text-[#F1F5F9] sm:text-2xl [text-wrap:balance]">
                  {activeNode.headline}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                  {activeNode.concept}
                </p>
              </motion.div>
            )}

            {mode === 'ecosystem' && (
              <motion.div
                key="stage-ecosystem"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={transitionConfig}
                className="pointer-events-auto max-w-md rounded-xl border border-[#22C7E5]/40 bg-[#0B1120]/88 px-5 py-4"
              >
                <div className="flex items-center gap-2 font-mono text-xs tracking-wider">
                  <span className="text-[#22C7E5]">07 / 07</span>
                  <span className="text-[#94A3B8]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#F1F5F9]">INTEGRATED ECOSYSTEM</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold leading-snug tracking-tight text-[#F1F5F9] sm:text-2xl [text-wrap:balance]">
                  Every discipline reinforcing the next.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                  Foundation, presence, audience connection, conversion, optimization, expansion,
                  and intelligence operating as one coherent growth engine.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Minimal Hover Inspection Caption (desktop pointer feedback, never obstructive) */}
        <div className="hidden lg:block">
          <AnimatePresence>
            {hoveredNode && hoveredNode.id !== activeNode?.id && (
              <motion.div
                key={`hover-${hoveredNode.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className="rounded-lg border border-[#2A3856] bg-[#131C31]/92 px-3.5 py-2 text-right"
              >
                <div className="font-mono text-[11px] tracking-wider text-[#CBD5E1]">
                  {hoveredNode.stageNumber} / {hoveredNode.name}
                </div>
                <div className="mt-0.5 text-xs text-[#94A3B8]">Click node to focus stage</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter over WebGL) */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-4xl flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          aria-controls="growth-network-stage-dock"
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-[#64748B] bg-[#131C31]/92 px-3 py-1 font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#6B8EFF] hover:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8EFF] whitespace-nowrap cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Stages</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Stages</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div
            id="growth-network-stage-dock"
            className="w-full rounded-xl border border-[#2A3856] bg-[#0B1120]/94 px-3 py-2.5 sm:px-4"
          >
            {/* Continuous linear network formation bar */}
            <div className="mb-2.5 flex items-center gap-3">
              <div
                className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[#1B2640]"
                role="progressbar"
                aria-label="Growth network formation progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <div
                  className="h-full bg-gradient-to-r from-[#2550E5] via-[#22C7E5] to-[#A78BFA]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#CBD5E1] whitespace-nowrap shrink-0">
                {String(progressPercent).padStart(3, '0')}%
              </span>
            </div>

            {/* Interactive 7-stage jump controls (accessible keyboard & touch targets) */}
            <nav
              aria-label="Business growth network stages"
              className="grid grid-cols-4 gap-1 sm:grid-cols-8"
            >
              {GROWTH_NODES.map((node, index) => {
                const isSelected = mode === 'node' && activeNodeIndex === index;
                const isPassed =
                  mode === 'ecosystem' ||
                  (mode === 'node' && index < activeNodeIndex);

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectStage(node.focusProgress)}
                    aria-current={isSelected ? 'step' : undefined}
                    aria-label={`Jump to stage ${node.stageNumber}: ${node.name}`}
                    className={`flex min-h-9 flex-col items-start justify-center rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8EFF] cursor-pointer ${
                      isSelected
                        ? 'bg-[#1B2640] text-[#F1F5F9] ring-1 ring-[#6B8EFF]'
                        : isPassed
                          ? 'text-[#CBD5E1] hover:bg-[#131C31] hover:text-[#F1F5F9]'
                          : 'text-[#94A3B8] hover:bg-[#131C31] hover:text-[#CBD5E1]'
                    }`}
                  >
                    <span className="font-mono text-[10px] tabular-nums leading-none">
                      {node.stageNumber}
                    </span>
                    <span className="mt-1 w-full truncate text-[11px] font-medium leading-none">
                      {node.name.charAt(0) + node.name.slice(1).toLowerCase()}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => onSelectStage(0.97)}
                aria-current={mode === 'ecosystem' ? 'step' : undefined}
                aria-label="Jump to complete integrated ecosystem view"
                className={`flex min-h-9 flex-col items-start justify-center rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B8EFF] cursor-pointer ${
                  mode === 'ecosystem'
                    ? 'bg-[#1B2640] text-[#22C7E5] ring-1 ring-[#22C7E5]'
                    : 'text-[#94A3B8] hover:bg-[#131C31] hover:text-[#CBD5E1]'
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums leading-none">ALL</span>
                <span className="mt-1 w-full truncate text-[11px] font-medium leading-none">
                  System
                </span>
              </button>
            </nav>
          </div>
        )}
      </div>

      {/* Complete accessible HTML representation of all seven stages for assistive technology */}
      <ol className="sr-only" aria-label="NOORATEAM Seven Growth Stages">
        {GROWTH_NODES.map((node) => (
          <li key={node.id}>
            <h3>
              {node.stageNumber} / {node.name}
            </h3>
            <p>{node.headline}</p>
            <p>{node.concept}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
