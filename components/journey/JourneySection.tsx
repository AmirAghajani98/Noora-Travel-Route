'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GrowthNodeId } from '@/components/growth-network/config/growth-nodes';
import { clamp01 } from '@/components/growth-network/config/scene-settings';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { UI_COPY } from '@/lib/i18n';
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
      className="flex h-full w-full items-center justify-center bg-[#EEF2F8] transition-colors duration-300 dark:bg-[#070B18]"
      aria-busy="true"
    >
      <div className="h-12 w-12 animate-spin rounded-full border border-slate-900/10 border-t-accent dark:border-white/[0.1]" />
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
  const dockHeightRef = useRef<number>(0);

  const { lang, theme, isRtl } = useSitePreferences();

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
      controller.setViewportBottomInset(dockHeightRef.current);
    }
  }, []);

  const handleDockHeightChange = useCallback((heightPx: number) => {
    dockHeightRef.current = heightPx;
    controllerRef.current?.setViewportBottomInset(heightPx);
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

  // Compute current stage index for crisp Prev / Next stepping
  const currentStageIndex = useMemo(() => {
    const idx = JOURNEY_STAGES.findIndex((s) => s.id === uiState.stage.id);
    return idx >= 0 ? idx : 0;
  }, [uiState.stage.id]);

  const canStepPrev = currentStageIndex > 0;
  const canStepNext = currentStageIndex < JOURNEY_STAGES.length - 1;

  const handleStepPrev = useCallback(() => {
    if (currentStageIndex <= 0) return;
    travelToProgress(JOURNEY_STAGES[currentStageIndex - 1].focusProgress);
  }, [currentStageIndex, travelToProgress]);

  const handleStepNext = useCallback(() => {
    if (currentStageIndex >= JOURNEY_STAGES.length - 1) return;
    travelToProgress(JOURNEY_STAGES[currentStageIndex + 1].focusProgress);
  }, [currentStageIndex, travelToProgress]);

  // Keyboard step navigation adapted to RTL (Persian) and LTR (English)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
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
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const inJourneyViewport = rect.top <= 40 && rect.bottom >= window.innerHeight * 0.65;
      if (!inJourneyViewport) return;

      const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const backKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

      if (event.key === forwardKey && canStepNext) {
        event.preventDefault();
        handleStepNext();
      } else if (event.key === backKey && canStepPrev) {
        event.preventDefault();
        handleStepPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRtl, canStepNext, canStepPrev, handleStepNext, handleStepPrev]);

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

  // Deep-link to a specific 3D stage when arriving via /?stage=<nodeId>#journey
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stageParam = params.get('stage');
    if (!stageParam) return;

    const targetProgress =
      stageParam === 'ecosystem'
        ? 0.865
        : stageParam in JOURNEY_LANDMARK_MAP
          ? JOURNEY_LANDMARK_MAP[stageParam as GrowthNodeId].focusProgress
          : null;

    if (targetProgress === null) return;

    const rafId = window.requestAnimationFrame(() => {
      progressRef.current = targetProgress;
      controllerRef.current?.setProgress(targetProgress);

      if (reducedMotion) {
        setUiState({
          stage: getActiveJourneyStage(targetProgress),
          progressPercent: Math.round(targetProgress * 100),
        });
        return;
      }

      const track = trackRef.current;
      if (!track) return;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetScrollY = trackTop + targetProgress * scrollableDistance;

      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth',
      });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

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

  const handleSkipToServices = useCallback(() => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleConsultStage = useCallback((focusPillar: string) => {
    window.dispatchEvent(
      new CustomEvent('noorateam:select-consultation', {
        detail: { focusPillar },
      }),
    );
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <section
      id="journey"
      ref={trackRef}
      aria-label={UI_COPY[lang].journey.sectionAria}
      className={
        reducedMotion
          ? 'relative h-[92vh] min-h-[640px] w-full bg-[#EEF2F8] transition-colors duration-300 dark:bg-[#070B18]'
          : 'relative h-[520vh] w-full bg-[#EEF2F8] transition-colors duration-300 dark:bg-[#070B18] md:h-[620vh]'
      }
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <JourneyCanvas
          progressRef={progressRef}
          reducedMotion={reducedMotion}
          theme={theme}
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
          canStepPrev={canStepPrev}
          canStepNext={canStepNext}
          onSelectProgress={travelToProgress}
          onStepPrev={handleStepPrev}
          onStepNext={handleStepNext}
          onBeginJourney={handleBeginJourney}
          onSkipToServices={handleSkipToServices}
          onConsultStage={handleConsultStage}
          onDockHeightChange={handleDockHeightChange}
        />
      </div>
    </section>
  );
}
