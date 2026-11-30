'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getActiveContentStage,
  GROWTH_NODE_MAP,
  type GrowthNodeId,
} from './config/growth-nodes';
import { clamp01 } from './config/scene-settings';
import GrowthNetworkContent from './GrowthNetworkContent';
import type { GrowthNetworkController } from './GrowthNetworkController';

const GrowthNetworkCanvas = dynamic(() => import('./GrowthNetworkCanvas'), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-full w-full items-center justify-center bg-[#070B18]"
      aria-busy="true"
    >
      <div className="h-16 w-16 rounded-full border border-[#1E293B] border-t-[#8B5CF6]/70 animate-spin" />
    </div>
  ),
});

interface StageUiState {
  mode: 'discovery' | 'node' | 'ecosystem';
  nodeIndex: number;
  progressPercent: number;
}

export default function GrowthNetworkSection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const controllerRef = useRef<GrowthNetworkController | null>(null);
  const progressRef = useRef<number>(0);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<GrowthNodeId | null>(null);
  const [uiState, setUiState] = useState<StageUiState>({
    mode: 'discovery',
    nodeIndex: -1,
    progressPercent: 0,
  });

  // Detect and subscribe to prefers-reduced-motion
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      const prefersReduced = mql.matches;
      setReducedMotion(prefersReduced);
      if (prefersReduced) {
        // Preserve a clear representation of the assembled final network in reduced-motion mode
        progressRef.current = 0.96;
        controllerRef.current?.setProgress(0.96);
        setUiState({
          mode: 'ecosystem',
          nodeIndex: -1,
          progressPercent: 100,
        });
      }
    };

    apply();
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, []);

  // Sync normalized scroll progress [0..1] into WebGL controller without frame-by-frame React renders
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const computeAndApply = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = -rect.top;
      const nextProgress = clamp01(scrolled / scrollableDistance);

      progressRef.current = nextProgress;
      controllerRef.current?.setProgress(nextProgress);

      const stage = getActiveContentStage(nextProgress);
      const percent = Math.round(nextProgress * 100);

      setUiState((prev) => {
        if (
          prev.mode === stage.mode &&
          prev.nodeIndex === stage.nodeIndex &&
          prev.progressPercent === percent
        ) {
          return prev;
        }
        return {
          mode: stage.mode,
          nodeIndex: stage.nodeIndex,
          progressPercent: percent,
        };
      });
    };

    const scheduleSync = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(computeAndApply);
      }
    };

    computeAndApply();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion]);

  const handleControllerReady = useCallback((controller: GrowthNetworkController | null) => {
    controllerRef.current = controller;
    if (controller) {
      controller.setProgress(progressRef.current);
    }
  }, []);

  const scrollToProgress = useCallback(
    (targetProgress: number) => {
      const clamped = clamp01(targetProgress);

      if (reducedMotion) {
        progressRef.current = clamped;
        controllerRef.current?.setProgress(clamped);
        const stage = getActiveContentStage(clamped);
        setUiState({
          mode: stage.mode,
          nodeIndex: stage.nodeIndex,
          progressPercent: Math.round(clamped * 100),
        });
        return;
      }

      const track = trackRef.current;
      if (!track) return;

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetScrollY = trackTop + clamped * scrollableDistance;

      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth',
      });
    },
    [reducedMotion],
  );

  // Listen for custom stage jump events dispatched by the capabilities section below
  useEffect(() => {
    const handleJumpEvent = (event: Event) => {
      const custom = event as CustomEvent<{ nodeId?: GrowthNodeId; progress?: number }>;
      if (typeof custom.detail?.progress === 'number') {
        scrollToProgress(custom.detail.progress);
      } else if (custom.detail?.nodeId) {
        const node = GROWTH_NODE_MAP[custom.detail.nodeId];
        if (node) scrollToProgress(node.focusProgress);
      }
    };

    window.addEventListener('noorateam:jump-stage', handleJumpEvent);
    return () => window.removeEventListener('noorateam:jump-stage', handleJumpEvent);
  }, [scrollToProgress]);

  const handleNodeSelect = useCallback(
    (nodeId: GrowthNodeId) => {
      const node = GROWTH_NODE_MAP[nodeId];
      if (node) {
        scrollToProgress(node.focusProgress);
      }
    },
    [scrollToProgress],
  );

  const handleExploreStart = useCallback(() => {
    scrollToProgress(0.19);
  }, [scrollToProgress]);

  return (
    <section
      id="growth-system"
      ref={trackRef}
      aria-label="NOORATEAM Interactive 3D Business Growth Network"
      className={
        reducedMotion
          ? 'relative h-[92vh] min-h-[640px] w-full bg-[#070B18]'
          : 'relative h-[480vh] w-full bg-[#070B18] md:h-[580vh]'
      }
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <GrowthNetworkCanvas
          progressRef={progressRef}
          reducedMotion={reducedMotion}
          onControllerReady={handleControllerReady}
          onNodeSelect={handleNodeSelect}
          onNodeHover={setHoveredNodeId}
        />

        <GrowthNetworkContent
          mode={uiState.mode}
          activeNodeIndex={uiState.nodeIndex}
          hoveredNodeId={hoveredNodeId}
          progressPercent={uiState.progressPercent}
          reducedMotion={reducedMotion}
          onSelectStage={scrollToProgress}
          onExploreStart={handleExploreStart}
        />
      </div>
    </section>
  );
}
