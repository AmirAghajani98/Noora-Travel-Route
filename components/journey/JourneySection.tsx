'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GrowthNodeId } from '@/components/growth-network/config/growth-nodes';
import { clamp01 } from '@/components/growth-network/config/scene-settings';
import {
  getActiveJourneyStage,
  JOURNEY_LANDMARK_MAP,
  JOURNEY_STAGES,
  type JourneyStageDescriptor,
} from './config/journey-stages';
import type { JourneyController, ProjectedStageMarker } from './JourneyController';
import JourneyOverlay from './JourneyOverlay';
import JourneyStageMarkers, {
  type JourneyStageMarkersHandle,
} from './JourneyStageMarkers';

const JourneyCanvas = dynamic(() => import('./JourneyCanvas'), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-full w-full items-center justify-center bg-[#070B18]"
      aria-busy="true"
    >
      <div className="h-14 w-14 rounded-full border border-white/[0.1] border-t-[#8B5CF6]/80 animate-spin" />
    </div>
  ),
});

interface JourneyUiState {
  stage: JourneyStageDescriptor;
  progressPercent: number;
}

export default function JourneySection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const controllerRef = useRef<JourneyController | null>(null);
  const stageMarkersRef = useRef<JourneyStageMarkersHandle | null>(null);
  const progressRef = useRef<number>(0);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<GrowthNodeId | null>(null);
  const [uiState, setUiState] = useState<JourneyUiState>({
    stage: JOURNEY_STAGES[0],
    progressPercent: 0,
  });

  // Subscribe to prefers-reduced-motion
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      const prefersReduced = mql.matches;
      setReducedMotion(prefersReduced);
      if (prefersReduced) {
        const ecoProgress = 0.865;
        progressRef.current = ecoProgress;
        controllerRef.current?.setProgress(ecoProgress);
        setUiState({
          stage: getActiveJourneyStage(ecoProgress),
          progressPercent: 87,
        });
      }
    };

    apply();
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, []);

  // Synchronize page scroll progress [0..1] into the 3D JourneyController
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

      const nextStage = getActiveJourneyStage(nextProgress);
      const nextPercent = Math.round(nextProgress * 100);

      setUiState((prev) => {
        if (
          prev.stage.id === nextStage.id &&
          prev.progressPercent === nextPercent
        ) {
          return prev;
        }
        return {
          stage: nextStage,
          progressPercent: nextPercent,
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

  const handleControllerReady = useCallback((controller: JourneyController | null) => {
    controllerRef.current = controller;
    if (controller) {
      controller.setProgress(progressRef.current);
    }
  }, []);

  const travelToProgress = useCallback(
    (targetProgress: number) => {
      const clamped = clamp01(targetProgress);

      if (reducedMotion) {
        progressRef.current = clamped;
        controllerRef.current?.setProgress(clamped);
        setUiState({
          stage: getActiveJourneyStage(clamped),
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

  // Listen for stage jump events dispatched by the Services section below
  useEffect(() => {
    const handleJumpEvent = (event: Event) => {
      const custom = event as CustomEvent<{ nodeId?: GrowthNodeId; progress?: number }>;
      if (typeof custom.detail?.progress === 'number') {
        travelToProgress(custom.detail.progress);
      } else if (custom.detail?.nodeId) {
        const lm = JOURNEY_LANDMARK_MAP[custom.detail.nodeId];
        if (lm) travelToProgress(lm.focusProgress);
      }
    };

    window.addEventListener('noorateam:jump-stage', handleJumpEvent);
    return () => window.removeEventListener('noorateam:jump-stage', handleJumpEvent);
  }, [travelToProgress]);

  const handleNodeSelect = useCallback(
    (nodeId: GrowthNodeId) => {
      const lm = JOURNEY_LANDMARK_MAP[nodeId];
      if (lm) {
        travelToProgress(lm.focusProgress);
      }
    },
    [travelToProgress],
  );

  const handleMarkerHover = useCallback((nodeId: GrowthNodeId | null) => {
    setHoveredNodeId(nodeId);
    controllerRef.current?.setExternalHoveredNode(nodeId);
  }, []);

  const handleMarkersProject = useCallback(
    (markers: readonly ProjectedStageMarker[], viewportWidth: number) => {
      stageMarkersRef.current?.updateMarkers(markers, viewportWidth);
    },
    [],
  );

  const handleBeginJourney = useCallback(() => {
    travelToProgress(0.205);
  }, [travelToProgress]);

  return (
    <section
      id="journey"
      ref={trackRef}
      aria-label="NOORATEAM Immersive 3D Business Growth Journey"
      className={
        reducedMotion
          ? 'relative h-[92vh] min-h-[640px] w-full bg-[#070B18]'
          : 'relative h-[700vh] w-full bg-[#070B18] md:h-[860vh]'
      }
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <JourneyCanvas
          progressRef={progressRef}
          reducedMotion={reducedMotion}
          onControllerReady={handleControllerReady}
          onNodeSelect={handleNodeSelect}
          onNodeHover={setHoveredNodeId}
          onMarkersProject={handleMarkersProject}
        />

        <JourneyStageMarkers
          markersRef={stageMarkersRef}
          activeNodeId={uiState.stage.nodeId ?? null}
          hoveredNodeId={hoveredNodeId}
          onSelectNode={handleNodeSelect}
          onHoverNode={handleMarkerHover}
        />

        <JourneyOverlay
          activeStage={uiState.stage}
          hoveredNodeId={hoveredNodeId}
          progressPercent={uiState.progressPercent}
          reducedMotion={reducedMotion}
          onSelectProgress={travelToProgress}
          onBeginJourney={handleBeginJourney}
        />
      </div>
    </section>
  );
}
