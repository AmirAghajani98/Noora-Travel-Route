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
      className="flex h-full w-full items-center justify-center bg-[#F7F9FC] transition-colors duration-300 dark:bg-[#0B1120]"
      aria-busy="true"
    >
      <div className="h-12 w-12 animate-spin rounded-full border border-[#74849B]/35 border-t-accent dark:border-[#64748B]/45" />
    </div>
  ),
});

interface JourneyUiState {
  stage: JourneyStageDescriptor;
  progressPercent: number;
}

const LAST_STAGE_INDEX = JOURNEY_STAGES.length - 1;

// Crisp 450ms single-station timing calibrated for 60Hz–240Hz displays with strict lock until settle
const STEP_DURATION_MS = 450;
const JUMP_MAX_DURATION_MS = 680;
const STEP_COOLDOWN_MS = 450;
const POST_SETTLE_GRACE_MS = 90;
const NAVIGATION_BYPASS_MS = 950;
const WHEEL_IDLE_RESET_MS = 120;
const WHEEL_DELTA_THRESHOLD = 8;
const WHEEL_DECAY_FLOOR_RATIO = 0.42;
const WHEEL_FRESH_SURGE_RATIO = 1.45;
const TOUCH_DIRECTION_LOCK_PX = 10;
const TOUCH_SWIPE_DISTANCE_PX = 36;
const TOUCH_FLICK_MIN_DISTANCE_PX = 24;
const TOUCH_FLICK_VELOCITY_PX_PER_MS = 0.4;

// Analytical cubic-bezier(0.22, 1, 0.36, 1): snappy takeoff with smooth zero-overshoot settle
function easeScrollInertia(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const p1x = 0.22;
  const p1y = 1.0;
  const p2x = 0.36;
  const p2y = 1.0;

  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  let u = x;
  for (let i = 0; i < 6; i++) {
    const sampleX = ((ax * u + bx) * u + cx) * u - x;
    if (Math.abs(sampleX) < 1e-5) break;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(dx) < 1e-6) break;
    u -= sampleX / dx;
  }

  return ((ay * u + by) * u + cy) * u;
}

function findNearestStageIndex(progress: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < JOURNEY_STAGES.length; i++) {
    const dist = Math.abs(JOURNEY_STAGES[i].focusProgress - progress);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function findStageIndexById(stageId: string): number {
  const idx = JOURNEY_STAGES.findIndex((s) => s.id === stageId);
  return idx >= 0 ? idx : 0;
}

function isEditableElement(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.tagName === 'SELECT' ||
    el.isContentEditable
  );
}

// Strictly isolate interactive UI controls, dock, and stage pins from mobile swipe gestures
function isInteractiveJourneyTarget(target: EventTarget | null): boolean {
  const el = target as Element | null;
  if (!el || typeof el.closest !== 'function') return false;
  return Boolean(
    el.closest(
      'button, a, input, textarea, select, [role="button"], [contenteditable="true"], #noorateam-journey-dock',
    ),
  );
}

// Bypass CSS `html { scroll-behavior: smooth }` so rAF drives exact positions on every refresh rate
function scrollToInstant(top: number): void {
  window.scrollTo({
    top,
    behavior: 'instant' as ScrollBehavior,
  });
}

function findTouchById(touches: TouchList, id: number): Touch | null {
  for (let i = 0; i < touches.length; i++) {
    if (touches[i].identifier === id) return touches[i];
  }
  return null;
}

export default function JourneySection() {
  const trackRef = useRef<HTMLElement | null>(null);
  const controllerRef = useRef<JourneyController | null>(null);
  const stageMarkersRef = useRef<JourneyStageMarkersHandle | null>(null);
  const progressRef = useRef<number>(0);
  const dockHeightRef = useRef<number>(0);
  const currentStageIndexRef = useRef<number>(0);

  // Programmatic transition, grace window & direct-navigation bypass refs
  const animRafRef = useRef<number>(0);
  const isAnimatingRef = useRef<boolean>(false);
  const lastAppliedScrollYRef = useRef<number>(-1);
  const prevPassiveScrollYRef = useRef<number>(0);
  const cooldownUntilRef = useRef<number>(0);
  const ignorePassiveScrollUntilRef = useRef<number>(0);
  const navBypassUntilRef = useRef<number>(0);

  // Wheel & trackpad inertia envelope refs (tracks peak & decay cleanly)
  const gestureLockedRef = useRef<boolean>(false);
  const lastWheelTimeRef = useRef<number>(0);
  const lastWheelAbsDeltaRef = useRef<number>(0);
  const lastWheelDirRef = useRef<1 | -1 | 0>(0);
  const gesturePeakDeltaRef = useRef<number>(0);
  const gestureDecayedRef = useRef<boolean>(false);

  // Touch swipe tracking refs (by identifier for reliable multi-touch isolation)
  const touchIdRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number>(0);
  const touchStartXRef = useRef<number>(0);
  const touchStartTimeRef = useRef<number>(0);
  const touchLastYRef = useRef<number>(0);
  const touchAxisRef = useRef<'none' | 'vertical' | 'horizontal'>('none');
  const touchConsumedRef = useRef<boolean>(false);
  const touchStartedAtBottomExitRef = useRef<boolean>(false);
  const touchStartedAtTopHeroRef = useRef<boolean>(false);

  const { lang, theme, isRtl } = useSitePreferences();

  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<GrowthNodeId | null>(null);
  const [uiState, setUiState] = useState<JourneyUiState>({
    stage: JOURNEY_STAGES[0],
    progressPercent: 0,
  });

  const applyProgressImmediate = useCallback((nextProgress: number, explicitStageIndex?: number) => {
    const clamped = clamp01(nextProgress);
    progressRef.current = clamped;
    controllerRef.current?.setProgress(clamped);

    const nextStage =
      explicitStageIndex !== undefined
        ? JOURNEY_STAGES[Math.max(0, Math.min(LAST_STAGE_INDEX, explicitStageIndex))]
        : getActiveJourneyStage(clamped);
    const nextPercent = Math.round(clamped * 100);
    currentStageIndexRef.current =
      explicitStageIndex !== undefined
        ? Math.max(0, Math.min(LAST_STAGE_INDEX, explicitStageIndex))
        : findStageIndexById(nextStage.id);

    setUiState((prev) => {
      if (prev.stage.id === nextStage.id && prev.progressPercent === nextPercent) {
        return prev;
      }
      return {
        stage: nextStage,
        progressPercent: nextPercent,
      };
    });
  }, []);

  const cancelAnimation = useCallback(() => {
    if (animRafRef.current !== 0) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = 0;
    }
    isAnimatingRef.current = false;
  }, []);

  const animateToProgress = useCallback(
    (
      targetProgress: number,
      options?: { stageIndex?: number; durationMs?: number; lockCooldown?: boolean },
    ) => {
      const clamped = clamp01(targetProgress);
      const targetStageIdx = options?.stageIndex ?? findNearestStageIndex(clamped);

      cancelAnimation();

      if (reducedMotion) {
        applyProgressImmediate(clamped, targetStageIdx);
        return;
      }

      const track = trackRef.current;
      if (!track) return;

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight);
      const startProgress = progressRef.current;
      const progressDelta = Math.abs(clamped - startProgress);

      const durationMs =
        options?.durationMs ??
        Math.min(
          JUMP_MAX_DURATION_MS,
          Math.max(STEP_DURATION_MS, STEP_DURATION_MS + progressDelta * 190),
        );

      const callNow = performance.now();
      if (options?.lockCooldown !== false) {
        cooldownUntilRef.current = callNow + Math.max(durationMs, STEP_COOLDOWN_MS);
      }

      if (progressDelta < 0.001) {
        applyProgressImmediate(clamped, targetStageIdx);
        const exactTop = trackTop + clamped * scrollableDistance;
        scrollToInstant(exactTop);
        lastAppliedScrollYRef.current = exactTop;
        prevPassiveScrollYRef.current = exactTop;
        ignorePassiveScrollUntilRef.current = performance.now() + POST_SETTLE_GRACE_MS;
        return;
      }

      isAnimatingRef.current = true;
      currentStageIndexRef.current = targetStageIdx;

      // Update active stage UI right away so bottom dock responds with zero perceived latency
      const targetStage = JOURNEY_STAGES[targetStageIdx];
      setUiState((prev) =>
        prev.stage.id === targetStage.id
          ? prev
          : { stage: targetStage, progressPercent: prev.progressPercent },
      );

      // Anchor startTime on the FIRST rAF frame callback to prevent frame-1 jumps at 144Hz/240Hz
      let startTime: number | null = null;

      const tick = (now: number) => {
        if (startTime === null) {
          startTime = now;
        }
        const elapsed = Math.max(0, now - startTime);
        const t = Math.min(1, elapsed / durationMs);
        const eased = easeScrollInertia(t);
        const nextProgress = startProgress + (clamped - startProgress) * eased;

        progressRef.current = nextProgress;
        controllerRef.current?.setProgress(nextProgress);

        const nextScrollY = trackTop + nextProgress * scrollableDistance;
        if (Math.abs(nextScrollY - lastAppliedScrollYRef.current) >= 0.1 || t >= 1) {
          scrollToInstant(nextScrollY);
          lastAppliedScrollYRef.current = nextScrollY;
          prevPassiveScrollYRef.current = nextScrollY;
        }

        const nextPercent = Math.round(nextProgress * 100);
        setUiState((prev) =>
          prev.progressPercent === nextPercent && prev.stage.id === targetStage.id
            ? prev
            : { stage: targetStage, progressPercent: nextPercent },
        );

        if (t < 1) {
          animRafRef.current = window.requestAnimationFrame(tick);
        } else {
          animRafRef.current = 0;
          isAnimatingRef.current = false;
          // Ignore asynchronous stale scroll event emitted by the final instant scrollTo
          ignorePassiveScrollUntilRef.current = now + POST_SETTLE_GRACE_MS;
          const exactTop = trackTop + clamped * scrollableDistance;
          scrollToInstant(exactTop);
          lastAppliedScrollYRef.current = exactTop;
          prevPassiveScrollYRef.current = exactTop;
          applyProgressImmediate(clamped, targetStageIdx);
        }
      };

      animRafRef.current = window.requestAnimationFrame(tick);
    },
    [reducedMotion, cancelAnimation, applyProgressImmediate],
  );

  const stepToStageIndex = useCallback(
    (targetIdx: number) => {
      const clampedIdx = Math.max(0, Math.min(LAST_STAGE_INDEX, targetIdx));
      const targetStage = JOURNEY_STAGES[clampedIdx];
      animateToProgress(targetStage.focusProgress, {
        stageIndex: clampedIdx,
        durationMs: STEP_DURATION_MS,
        lockCooldown: true,
      });
    },
    [animateToProgress],
  );

  // Subscribe to prefers-reduced-motion
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      const prefersReduced = mql.matches;
      setReducedMotion(prefersReduced);
      if (prefersReduced) {
        cancelAnimation();
        applyProgressImmediate(0.865, findStageIndexById('ecosystem'));
      }
    };

    apply();
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, [cancelAnimation, applyProgressImmediate]);

  // Clean up any active animation frame on unmount
  useEffect(() => cancelAnimation, [cancelAnimation]);

  // Synchronize passive page scroll position & catch upward mobile inertia re-entering from Services
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;

    const computeAndApply = () => {
      rafId = 0;
      const now = performance.now();
      if (isAnimatingRef.current || now < ignorePassiveScrollUntilRef.current) {
        return;
      }
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollY = window.scrollY;
      const prevScrollY = prevPassiveScrollYRef.current;
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight);
      const trackTop = rect.top + scrollY;
      const trackBottomScrollY = trackTop + scrollableDistance;

      // Skip re-entry snap during deliberate direct jumps (e.g., Skip to Services / Consult CTA)
      if (
        now >= navBypassUntilRef.current &&
        prevScrollY > trackBottomScrollY + 28 &&
        scrollY <= trackBottomScrollY + 12 &&
        scrollY > trackTop
      ) {
        prevPassiveScrollYRef.current = scrollY;
        gestureLockedRef.current = true;
        stepToStageIndex(LAST_STAGE_INDEX);
        return;
      }

      prevPassiveScrollYRef.current = scrollY;
      const scrolled = -rect.top;
      const nextProgress = clamp01(scrolled / scrollableDistance);

      applyProgressImmediate(nextProgress);
    };

    const scheduleSync = () => {
      if (isAnimatingRef.current || performance.now() < ignorePassiveScrollUntilRef.current) {
        return;
      }
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(computeAndApply);
      }
    };

    prevPassiveScrollYRef.current = window.scrollY;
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
  }, [reducedMotion, applyProgressImmediate, stepToStageIndex]);

  // Single-station discrete wheel & trackpad controller (strict hard lock until current station settles)
  useEffect(() => {
    if (reducedMotion) return;

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      if (isEditableElement(event.target)) return;
      if (Math.abs(event.deltaY) < WHEEL_DELTA_THRESHOLD) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.25) return;

      const now = performance.now();
      if (now < navBypassUntilRef.current) return;

      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const dir: 1 | -1 = event.deltaY > 0 ? 1 : -1;
      const absDelta = Math.abs(event.deltaY);
      const gapMs = now - lastWheelTimeRef.current;
      const prevAbsDelta = lastWheelAbsDeltaRef.current;
      const prevDir = lastWheelDirRef.current;

      lastWheelTimeRef.current = now;
      lastWheelAbsDeltaRef.current = absDelta;
      lastWheelDirRef.current = dir;

      if (gestureLockedRef.current) {
        if (absDelta > gesturePeakDeltaRef.current) {
          gesturePeakDeltaRef.current = absDelta;
        }
        if (absDelta < gesturePeakDeltaRef.current * WHEEL_DECAY_FLOOR_RATIO) {
          gestureDecayedRef.current = true;
        }
      }

      const insideJourney = rect.top <= 32 && rect.bottom >= vh - 48;
      const reEnteringFromBelow =
        dir === -1 && rect.top < 0 && rect.bottom < vh - 48 && rect.bottom > vh * 0.35;

      if (!insideJourney && !reEnteringFromBelow) {
        return;
      }

      // Preserve effortless normal scrolling UP if already settled on Hero
      if (
        dir === -1 &&
        !isAnimatingRef.current &&
        !reEnteringFromBelow &&
        currentStageIndexRef.current === 0 &&
        rect.top >= -4
      ) {
        return;
      }

      // Release inertia lock only after animation cooldown has fully settled
      if (gestureLockedRef.current && !isAnimatingRef.current && now >= cooldownUntilRef.current) {
        const streamEnded = gapMs >= WHEEL_IDLE_RESET_MS;
        const directionReversed = dir !== prevDir;
        const freshSurgeAfterDecay =
          gestureDecayedRef.current &&
          absDelta > 28 &&
          absDelta > prevAbsDelta * WHEEL_FRESH_SURGE_RATIO;

        if (streamEnded || directionReversed || freshSurgeAfterDecay) {
          gestureLockedRef.current = false;
          gesturePeakDeltaRef.current = 0;
          gestureDecayedRef.current = false;
        }
      }

      // Allow effortless normal scrolling DOWN into Services on the very first fresh gesture at Stage 10
      if (
        dir === 1 &&
        !isAnimatingRef.current &&
        !gestureLockedRef.current &&
        currentStageIndexRef.current >= LAST_STAGE_INDEX
      ) {
        return;
      }

      // Strict hard lock: block native scrolling and drop queued impulses until settled
      event.preventDefault();

      if (gestureLockedRef.current || isAnimatingRef.current || now < cooldownUntilRef.current) {
        return;
      }

      const lockGesture = () => {
        gestureLockedRef.current = true;
        gesturePeakDeltaRef.current = absDelta;
        gestureDecayedRef.current = false;
      };

      if (reEnteringFromBelow) {
        lockGesture();
        stepToStageIndex(LAST_STAGE_INDEX);
        return;
      }

      const nextIndex = currentStageIndexRef.current + dir;
      if (nextIndex < 0 || nextIndex > LAST_STAGE_INDEX) {
        return;
      }

      lockGesture();
      stepToStageIndex(nextIndex);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [reducedMotion, stepToStageIndex]);

  // Mobile/tablet touch swipe controller isolated from interactive dock controls & stage markers
  useEffect(() => {
    if (reducedMotion) return;

    const resetTouchState = () => {
      touchIdRef.current = null;
      touchAxisRef.current = 'none';
      touchConsumedRef.current = false;
      touchStartedAtBottomExitRef.current = false;
      touchStartedAtTopHeroRef.current = false;
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || isInteractiveJourneyTarget(event.target)) {
        resetTouchState();
        return;
      }

      const now = performance.now();
      if (now < navBypassUntilRef.current) {
        resetTouchState();
        return;
      }

      const touch = event.touches[0];
      touchIdRef.current = touch.identifier;
      touchStartYRef.current = touch.clientY;
      touchStartXRef.current = touch.clientX;
      touchLastYRef.current = touch.clientY;
      touchStartTimeRef.current = now;
      touchAxisRef.current = 'none';
      touchConsumedRef.current = false;

      touchStartedAtTopHeroRef.current =
        currentStageIndexRef.current === 0 && !isAnimatingRef.current;
      touchStartedAtBottomExitRef.current =
        currentStageIndexRef.current >= LAST_STAGE_INDEX && !isAnimatingRef.current;
    };

    const triggerSwipeStep = (dir: 1 | -1, reEnteringFromBelow: boolean) => {
      const now = performance.now();
      if (isAnimatingRef.current || now < cooldownUntilRef.current) {
        touchConsumedRef.current = true;
        return;
      }

      touchConsumedRef.current = true;
      if (reEnteringFromBelow) {
        stepToStageIndex(LAST_STAGE_INDEX);
        return;
      }

      const nextIndex = currentStageIndexRef.current + dir;
      if (nextIndex >= 0 && nextIndex <= LAST_STAGE_INDEX) {
        stepToStageIndex(nextIndex);
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (touchIdRef.current === null) return;
      const touch = findTouchById(event.touches, touchIdRef.current);
      if (!touch) return;

      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;

      const deltaY = touchStartYRef.current - touch.clientY; // positive => swipe up (scroll down)
      const deltaX = touchStartXRef.current - touch.clientX;
      touchLastYRef.current = touch.clientY;

      if (touchAxisRef.current === 'none') {
        const absY = Math.abs(deltaY);
        const absX = Math.abs(deltaX);
        if (absY < TOUCH_DIRECTION_LOCK_PX && absX < TOUCH_DIRECTION_LOCK_PX) {
          return;
        }
        touchAxisRef.current = absX > absY * 1.15 ? 'horizontal' : 'vertical';
      }

      if (touchAxisRef.current === 'horizontal') return;

      const dir: 1 | -1 = deltaY > 0 ? 1 : -1;
      const insideJourney = rect.top <= 44 && rect.bottom >= vh - 64;
      const reEnteringFromBelow =
        dir === -1 && rect.top < 0 && rect.bottom < vh - 64 && rect.bottom > vh * 0.35;

      if (!insideJourney && !reEnteringFromBelow) return;

      // Preserve native mobile pull-to-refresh at Stage 0 (Hero)
      if (dir === -1 && touchStartedAtTopHeroRef.current && !reEnteringFromBelow && rect.top >= -8) {
        return;
      }

      // Preserve native swipe-down exit to Services on a fresh gesture starting at Stage 10
      if (dir === 1 && touchStartedAtBottomExitRef.current && !isAnimatingRef.current) {
        return;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      if (touchConsumedRef.current) return;
      if (Math.abs(deltaY) < TOUCH_SWIPE_DISTANCE_PX) return;

      triggerSwipeStep(dir, reEnteringFromBelow);
    };

    const handleTouchEnd = () => {
      if (
        touchIdRef.current !== null &&
        touchAxisRef.current === 'vertical' &&
        !touchConsumedRef.current
      ) {
        const track = trackRef.current;
        if (track) {
          const rect = track.getBoundingClientRect();
          const vh = window.innerHeight;
          const totalDeltaY = touchStartYRef.current - touchLastYRef.current;
          const elapsedMs = Math.max(1, performance.now() - touchStartTimeRef.current);
          const velocity = Math.abs(totalDeltaY) / elapsedMs;

          if (
            Math.abs(totalDeltaY) >= TOUCH_FLICK_MIN_DISTANCE_PX &&
            velocity >= TOUCH_FLICK_VELOCITY_PX_PER_MS
          ) {
            const dir: 1 | -1 = totalDeltaY > 0 ? 1 : -1;
            const insideJourney = rect.top <= 44 && rect.bottom >= vh - 64;
            const reEnteringFromBelow =
              dir === -1 && rect.top < 0 && rect.bottom < vh - 64 && rect.bottom > vh * 0.35;

            if (
              (insideJourney || reEnteringFromBelow) &&
              !(dir === 1 && touchStartedAtBottomExitRef.current && !isAnimatingRef.current) &&
              !(
                dir === -1 &&
                touchStartedAtTopHeroRef.current &&
                !reEnteringFromBelow &&
                rect.top >= -8
              )
            ) {
              triggerSwipeStep(dir, reEnteringFromBelow);
            }
          }
        }
      }

      resetTouchState();
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [reducedMotion, stepToStageIndex]);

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
      const nearestIdx = findNearestStageIndex(clamped);
      gestureLockedRef.current = false;
      animateToProgress(clamped, { stageIndex: nearestIdx });
    },
    [animateToProgress],
  );

  const currentStageIndex = useMemo(
    () => findStageIndexById(uiState.stage.id),
    [uiState.stage.id],
  );

  const canStepPrev = currentStageIndex > 0;
  const canStepNext = currentStageIndex < LAST_STAGE_INDEX;

  const handleStepPrev = useCallback(() => {
    if (currentStageIndex <= 0 || isAnimatingRef.current) return;
    gestureLockedRef.current = false;
    stepToStageIndex(currentStageIndex - 1);
  }, [currentStageIndex, stepToStageIndex]);

  const handleStepNext = useCallback(() => {
    if (currentStageIndex >= LAST_STAGE_INDEX || isAnimatingRef.current) return;
    gestureLockedRef.current = false;
    stepToStageIndex(currentStageIndex + 1);
  }, [currentStageIndex, stepToStageIndex]);

  // Keyboard step navigation adapted to RTL/LTR + Up/Down/Page keys (strict lock while animating)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableElement(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const inJourneyViewport = rect.top <= 40 && rect.bottom >= window.innerHeight * 0.65;
      if (!inJourneyViewport) return;

      const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const backKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

      if (
        (event.key === forwardKey || event.key === 'ArrowDown' || event.key === 'PageDown') &&
        canStepNext
      ) {
        event.preventDefault();
        handleStepNext();
      } else if (
        (event.key === backKey || event.key === 'ArrowUp' || event.key === 'PageUp') &&
        canStepPrev
      ) {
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

    const targetIdx = findNearestStageIndex(targetProgress);

    const rafId = window.requestAnimationFrame(() => {
      ignorePassiveScrollUntilRef.current = performance.now() + POST_SETTLE_GRACE_MS;
      applyProgressImmediate(targetProgress, targetIdx);

      if (reducedMotion) return;

      const track = trackRef.current;
      if (!track) return;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetScrollY = trackTop + targetProgress * scrollableDistance;

      scrollToInstant(targetScrollY);
      lastAppliedScrollYRef.current = targetScrollY;
      prevPassiveScrollYRef.current = targetScrollY;
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, applyProgressImmediate]);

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
    gestureLockedRef.current = false;
    stepToStageIndex(findStageIndexById('foundation'));
  }, [stepToStageIndex]);

  const handleSkipToServices = useCallback(() => {
    cancelAnimation();
    gestureLockedRef.current = false;
    navBypassUntilRef.current = performance.now() + NAVIGATION_BYPASS_MS;
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }, [cancelAnimation]);

  const handleConsultStage = useCallback(
    (focusPillar: string) => {
      cancelAnimation();
      gestureLockedRef.current = false;
      navBypassUntilRef.current = performance.now() + NAVIGATION_BYPASS_MS;
      window.dispatchEvent(
        new CustomEvent('noorateam:select-consultation', {
          detail: { focusPillar },
        }),
      );
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    },
    [cancelAnimation],
  );

  // Dynamic CSS touch-action: lock native fling on middle stations (1..9) before JS runs,
  // while preserving native pull-to-refresh at Hero (0) and seamless swipe-down exit at Destination (10).
  const isMiddleStationLocked =
    !reducedMotion && currentStageIndex > 0 && currentStageIndex < LAST_STAGE_INDEX;

  return (
    <section
      id="journey"
      ref={trackRef}
      aria-label={UI_COPY[lang].journey.sectionAria}
      className={
        reducedMotion
          ? 'relative h-[92vh] min-h-[640px] w-full bg-[#F7F9FC] transition-colors duration-300 dark:bg-[#0B1120]'
          : 'relative h-[520vh] w-full bg-[#F7F9FC] transition-colors duration-300 dark:bg-[#0B1120] md:h-[620vh]'
      }
    >
      <div
        className={`sticky top-0 h-[100svh] w-full overflow-hidden md:h-[100dvh] ${
          isMiddleStationLocked ? 'touch-none' : 'touch-pan-y'
        }`}
      >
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
