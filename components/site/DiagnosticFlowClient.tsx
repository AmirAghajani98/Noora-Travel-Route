'use client';

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GrowthNodeId } from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import { EDITORIAL_EASE, MotionReveal } from '@/components/site/MotionReveal';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import SubpageHeader from '@/components/site/SubpageHeader';
import {
  clearDiagnosticHandoff,
  evaluateDiagnostic,
  formatSignedDelta,
  getDiagnosticQuestions,
  getIndustryBenchmarks,
  saveDiagnosticHandoff,
  type BenchmarkStandingKind,
  type DiagnosticScore,
  type IndustryBenchmarkId,
} from '@/lib/diagnostic-data';
import { getGrowthNodeCopy, UI_COPY } from '@/lib/i18n';

const STEP_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 34,
  mass: 0.9,
};

const TRACK_SPRING = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 30,
  mass: 0.85,
};

const INDICATOR_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
};

const OPTION_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
};

const NODE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 28,
};

const CHECK_SPRING = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 26,
};

const CELEBRATION_RAYS = [
  { angle: -90, distance: 34, dotClass: 'h-1.5 w-1.5 bg-[#1F9D61] dark:bg-[#4ADE80]', delay: 0.04 },
  { angle: -52, distance: 30, dotClass: 'h-1 w-1 bg-accent', delay: 0.07 },
  { angle: -18, distance: 36, dotClass: 'h-1.5 w-1.5 bg-[#008DA6] dark:bg-[#22C7E5]', delay: 0.05 },
  { angle: 18, distance: 29, dotClass: 'h-1 w-1 bg-ink/40 dark:bg-white/50', delay: 0.09 },
  { angle: 54, distance: 35, dotClass: 'h-1.5 w-1.5 bg-accent', delay: 0.06 },
  { angle: 90, distance: 31, dotClass: 'h-1 w-1 bg-[#C84600] dark:bg-[#FF6B1A]', delay: 0.08 },
  { angle: 126, distance: 36, dotClass: 'h-1.5 w-1.5 bg-[#6D28D9] dark:bg-[#A78BFA]', delay: 0.05 },
  { angle: 162, distance: 29, dotClass: 'h-1 w-1 bg-accent', delay: 0.09 },
  { angle: 198, distance: 34, dotClass: 'h-1.5 w-1.5 bg-[#1F9D61] dark:bg-[#4ADE80]', delay: 0.04 },
  { angle: 234, distance: 30, dotClass: 'h-1 w-1 bg-ink/40 dark:bg-white/50', delay: 0.07 },
] as const;

const RAIL_DIVIDERS = [1, 2, 3, 4, 5, 6] as const;

function AnimatedReadinessScore({
  target,
  reduced,
}: {
  target: number;
  reduced: boolean | null;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const previousTargetRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      previousTargetRef.current = target;
      return;
    }

    const from = previousTargetRef.current;
    const start = performance.now();
    const duration = from === 0 ? 820 : 420;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(Math.round(from + (target - from) * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        previousTargetRef.current = target;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, reduced]);

  return (
    <span
      dir="ltr"
      className="font-mono text-4xl font-semibold tabular-nums text-ink sm:text-5xl"
    >
      {reduced ? target : displayValue}%
    </span>
  );
}

function getDeltaToneClass(kind: BenchmarkStandingKind): string {
  if (kind === 'above') return 'text-[#166D43] dark:text-[#4ADE80]';
  if (kind === 'below') return 'text-[#C01212] dark:text-[#F87171]';
  return 'text-ink-secondary';
}

export default function DiagnosticFlowClient() {
  const { lang, isRtl } = useSitePreferences();
  const prefersReduced = useReducedMotion();
  const router = useRouter();
  const nav = UI_COPY[lang].nav;
  const isEn = lang === 'en';

  const questions = useMemo(() => getDiagnosticQuestions(lang), [lang]);
  const benchmarkProfiles = useMemo(() => getIndustryBenchmarks(lang), [lang]);

  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Partial<Record<GrowthNodeId, DiagnosticScore>>>({});
  const [showResults, setShowResults] = useState(false);
  const [benchmarkProfileId, setBenchmarkProfileId] = useState<IndustryBenchmarkId>('all');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [sharedBrief, setSharedBrief] = useState(false);
  const [pulsingNodeId, setPulsingNodeId] = useState<GrowthNodeId | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  const currentQuestion = questions[stepIndex];
  const currentAnswer = answers[currentQuestion.nodeId];
  const answeredCount = questions.filter((q) => answers[q.nodeId] !== undefined).length;
  const allAnswered = answeredCount === questions.length;
  const progressRatio = answeredCount / questions.length;
  const progressPercent = Math.round(progressRatio * 100);
  const needlePercent = ((stepIndex + 0.5) / questions.length) * 100;

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const evaluation = useMemo(() => {
    if (!showResults) return null;
    return evaluateDiagnostic(answers, lang, benchmarkProfileId);
  }, [showResults, answers, lang, benchmarkProfileId]);

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const InspectArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const copy = useMemo(
    () =>
      isEn
        ? {
            kicker: 'Growth Diagnostic',
            kickerSub: '7-Stage Maturity & Benchmark Engine',
            title: 'Pinpoint your primary growth constraint in two minutes.',
            description:
              'Evaluate all seven NOORATEAM pillars—from foundation and brand presence to conversion and intelligence—then benchmark your scores against industry peer profiles.',
            breadcrumb: 'Growth Diagnostic',
            stepIndicator: 'Station',
            ofTotal: 'of 07',
            answeredSummary: 'completed',
            keyboardHint: 'Keys 1–4 select · ← → move',
            prevStep: 'Previous Station',
            nextStep: 'Continue to Next Station',
            generateRoadmap: 'Generate Benchmark Roadmap',
            selectHint: 'Select the description that best reflects your organization today.',
            overallReadiness: 'Overall System Readiness',
            benchmarkSwitcherLabel: 'Industry Peer Benchmark',
            vsPeerMedian: 'vs Peer Median',
            peerMedianShort: 'Peer Median',
            topQuartileShort: 'Top 25%',
            gapToTop: 'Gap to Top 25%',
            pillarsAtOrAbove: 'At or Above Peer',
            primaryConstraintLabel: 'Primary Bottleneck',
            secondaryFocusLabel: 'Secondary Priority',
            strongestPillarLabel: 'Strongest Pillar',
            breakdownHeading: 'Comparative Seven-Pillar Breakdown',
            breakdownSub:
              'Each bar compares your current readiness against the selected industry peer median and top-quartile baseline. Switch profiles above to test different cohorts.',
            legendScore: 'Your Score',
            legendMedian: 'Peer Median',
            legendTop: 'Top 25% Baseline',
            colScore: 'Score',
            colDelta: 'vs Peer',
            colTop: 'Top 25%',
            benchmarkDisclaimer:
              'Note: Industry peer medians and top-quartile targets are illustrative NOORATEAM reference baselines calibrated on the 25–100% maturity scale, not live external survey feeds.',
            inspectIn3D: 'Inspect in 3D',
            roadmapHeading: 'Prioritized Execution Roadmap',
            roadmapSub:
              'Sequenced across three horizons so upstream structural leaks are resolved before scaling acquisition.',
            targetPillar: 'Focus Station:',
            matchedProofHeading: 'Relevant Case Studies for Your Constraint',
            matchedProofSub:
              'Real engagements addressing the same bottleneck stations surfaced in your assessment.',
            readCaseStudy: 'Read Case Study',
            bookWithRoadmap: 'Book Strategy Session with This Roadmap',
            inspectPriority3D: 'Inspect Priority Stage in 3D',
            copyBrief: 'Copy Diagnostic Summary',
            copiedBrief: 'Summary Copied',
            shareBrief: 'Share Results',
            sharedBrief: 'Shared / Copied',
            retake: 'Retake Assessment',
            handoffNote:
              'Continuing transfers your readiness score, industry benchmark gaps, and bottleneck summary directly into the consultation brief.',
            tooltipNotStarted: 'Locked until prior step',
            tooltipCurrent: 'Current station',
            tooltipReady: 'Ready to answer',
            allCompleteBadge: 'All 7 stations complete',
            resultsSealTitle: 'Diagnostic Complete',
            resultsSealSub: '7 of 7 stations assessed and benchmarked',
          }
        : {
            kicker: 'عیب‌یابی رشد کسب‌وکار',
            kickerSub: 'ارزیابی بلوغ هفت‌مرحله‌ای و مقایسه با صنعت',
            title: 'گلوگاه اصلی مسیر رشد سازمان خود را در دو دقیقه مشخص کنید.',
            description:
              'وضعیت فعلی سازمان را در هر هفت رکن نوراتیم ارزیابی کنید، امتیاز خود را با الگوی مرجع هم‌تایان صنعت مقایسه کنید و نقشهٔ راه اجرایی اختصاصی دریافت کنید.',
            breadcrumb: 'عیب‌یابی رشد',
            stepIndicator: 'ایستگاه',
            ofTotal: 'از ۰۷',
            answeredSummary: 'ایستگاه پاسخ‌داده‌شده',
            keyboardHint: 'کلیدهای ۱ تا ۴ انتخاب · فلش‌ها جابه‌جایی',
            prevStep: 'ایستگاه قبلی',
            nextStep: 'ادامه به ایستگاه بعدی',
            generateRoadmap: 'دریافت گزارش مقایسه‌ای و نقشهٔ راه',
            selectHint: 'گزینه‌ای را انتخاب کنید که وضعیت واقعی امروز سازمان شما را دقیق‌تر توصیف می‌کند.',
            overallReadiness: 'آمادگی کل سیستم رشد',
            benchmarkSwitcherLabel: 'مقایسه با پروفایل هم‌تایان صنعت',
            vsPeerMedian: 'نسبت به میانگین صنعت',
            peerMedianShort: 'میانگین صنعت',
            topQuartileShort: '۲۵٪ برتر',
            gapToTop: 'فاصله تا ۲۵٪ برتر',
            pillarsAtOrAbove: 'ارکان هم‌سطح یا برتر',
            primaryConstraintLabel: 'اولویت اول (گلوگاه اصلی)',
            secondaryFocusLabel: 'اولویت دوم',
            strongestPillarLabel: 'پایدارترین رکن فعلی',
            breakdownHeading: 'مقایسهٔ وضعیت هفت ایستگاه با مرجع صنعت',
            breakdownSub:
              'هر نوار امتیاز فعلی شما را در برابر میانگین هم‌تایان و خط مرجع ۲۵٪ برتر نشان می‌دهد. با تغییر صنعت در بالا، مقایسه زنده به‌روزرسانی می‌شود.',
            legendScore: 'امتیاز شما',
            legendMedian: 'میانگین صنعت',
            legendTop: 'مرجع ۲۵٪ برتر',
            colScore: 'امتیاز',
            colDelta: 'تفاوت با میانگین',
            colTop: '۲۵٪ برتر',
            benchmarkDisclaimer:
              'یادداشت: مقادیر میانگین صنعت و خط ۲۵٪ برتر، الگوهای مرجع نمایشی نوراتیم در مقیاس ۲۵ تا ۱۰۰ درصد هستند و دادهٔ زندهٔ نظرسنجی خارجی محسوب نمی‌شوند.',
            inspectIn3D: 'مشاهده در مسیر سه‌بعدی',
            roadmapHeading: 'نقشهٔ راه اجرایی اولویت‌بندی‌شده',
            roadmapSub:
              'چیدمان‌شده در سه بازهٔ اجرایی تا ابتدا نشتی‌های بالادستی برطرف شوند و سپس مقیاس‌پذیری انجام شود.',
            targetPillar: 'ایستگاه تمرکز:',
            matchedProofHeading: 'نمونه‌کارهای مرتبط با گلوگاه شما',
            matchedProofSub:
              'پروژه‌های واقعی که دقیقاً ایستگاه‌های اولویت‌دار ارزیابی شما را برطرف کرده‌اند.',
            readCaseStudy: 'مطالعهٔ کامل پروژه',
            bookWithRoadmap: 'رزرو جلسهٔ مشاوره با این نقشهٔ راه',
            inspectPriority3D: 'مشاهدهٔ گلوگاه اصلی در ۳ بعدی',
            copyBrief: 'کپی خلاصهٔ ارزیابی',
            copiedBrief: 'خلاصه کپی شد',
            shareBrief: 'هم‌رسانی نتیجه',
            sharedBrief: 'هم‌رسانی شد',
            retake: 'ارزیابی مجدد',
            handoffNote:
              'با ادامه، امتیاز آمادگی، شکاف نسبت به مرجع صنعت و خلاصهٔ گلوگاه‌ها به‌صورت خودکار وارد فرم مشاوره می‌شود.',
            tooltipNotStarted: 'پس از تکمیل مرحلهٔ قبل',
            tooltipCurrent: 'ایستگاه فعلی',
            tooltipReady: 'آمادهٔ پاسخ‌گویی',
            allCompleteBadge: 'هر ۷ ایستگاه تکمیل شد',
            resultsSealTitle: 'ارزیابی تکمیل شد',
            resultsSealSub: 'هر ۷ ایستگاه بررسی و با مرجع صنعت مقایسه شد',
          },
    [isEn],
  );

  const handleSelectOption = useCallback(
    (score: DiagnosticScore) => {
      const nodeId = currentQuestion.nodeId;
      const wasUnanswered = answers[nodeId] === undefined;
      setAnswers((prev) => ({
        ...prev,
        [nodeId]: score,
      }));
      if (wasUnanswered) {
        setPulsingNodeId(nodeId);
        if (pulseTimerRef.current !== null) {
          window.clearTimeout(pulseTimerRef.current);
        }
        pulseTimerRef.current = window.setTimeout(() => {
          setPulsingNodeId((prev) => (prev === nodeId ? null : prev));
        }, 700);
      }
    },
    [currentQuestion.nodeId, answers],
  );

  const handleStepSelect = useCallback(
    (targetIndex: number) => {
      if (targetIndex === stepIndex || targetIndex < 0 || targetIndex >= questions.length) {
        return;
      }
      setDirection(targetIndex > stepIndex ? 1 : -1);
      setStepIndex(targetIndex);
    },
    [stepIndex, questions.length],
  );

  const handleNext = useCallback(() => {
    if (stepIndex < questions.length - 1) {
      if (currentAnswer === undefined) return;
      setDirection(1);
      setStepIndex((prev) => prev + 1);
      return;
    }
    if (allAnswered) {
      const result = evaluateDiagnostic(answers, lang, benchmarkProfileId);
      saveDiagnosticHandoff(result);
      setShowResults(true);
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }, [
    stepIndex,
    questions.length,
    currentAnswer,
    allAnswered,
    answers,
    lang,
    benchmarkProfileId,
    prefersReduced,
  ]);

  const handlePrev = useCallback(() => {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex((prev) => prev - 1);
    }
  }, [stepIndex]);

  // Keyboard shortcuts while actively taking the quiz
  useEffect(() => {
    if (showResults) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (event.key === '1' || event.key === '2' || event.key === '3' || event.key === '4') {
        handleSelectOption(Number(event.key) as DiagnosticScore);
        return;
      }

      const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const backKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

      if (event.key === forwardKey) {
        if (stepIndex < questions.length - 1) {
          const nextIdx = stepIndex + 1;
          const canAdvance =
            answers[questions[nextIdx].nodeId] !== undefined ||
            currentAnswer !== undefined ||
            nextIdx === answeredCount;
          if (canAdvance) {
            event.preventDefault();
            handleStepSelect(nextIdx);
          }
        }
        return;
      }

      if (event.key === backKey && stepIndex > 0) {
        event.preventDefault();
        handlePrev();
        return;
      }

      if (
        event.key === 'Enter' &&
        tag !== 'BUTTON' &&
        tag !== 'A'
      ) {
        if (stepIndex < questions.length - 1 ? currentAnswer !== undefined : allAnswered) {
          event.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showResults,
    isRtl,
    stepIndex,
    questions,
    answers,
    answeredCount,
    currentAnswer,
    allAnswered,
    handleSelectOption,
    handleStepSelect,
    handlePrev,
    handleNext,
  ]);

  const handleSelectBenchmark = (nextId: IndustryBenchmarkId) => {
    setBenchmarkProfileId(nextId);
    if (showResults) {
      const updated = evaluateDiagnostic(answers, lang, nextId);
      saveDiagnosticHandoff(updated);
    }
  };

  const handleProceedToConsult = () => {
    if (!evaluation) return;
    saveDiagnosticHandoff(evaluation);
    router.push(
      `/contact?topic=${encodeURIComponent(evaluation.primaryBottleneck.nodeId)}&from=diagnostic`,
    );
  };

  const handleCopyBrief = async () => {
    if (!evaluation) return;
    try {
      await navigator.clipboard.writeText(evaluation.executiveBriefDraft);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleShareBrief = async () => {
    if (!evaluation) return;
    const shareTitle = isEn
      ? `NOORATEAM Growth Diagnostic (${evaluation.overallReadiness}%)`
      : `نتیجه عارضه‌یابی رشد نوراتیم (${evaluation.overallReadiness}%)`;
    const shareText = evaluation.executiveBriefDraft;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareText });
        setSharedBrief(true);
        window.setTimeout(() => setSharedBrief(false), 2200);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Fall through to clipboard copy when share is unavailable/blocked
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setSharedBrief(true);
      window.setTimeout(() => setSharedBrief(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleRetake = () => {
    clearDiagnosticHandoff();
    setAnswers({});
    setStepIndex(0);
    setDirection(-1);
    setHoveredStep(null);
    setCopiedBrief(false);
    setSharedBrief(false);
    setShowResults(false);
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const dirSign = isRtl ? -1 : 1;
  const slideOffset = prefersReduced ? 0 : 32;
  const slideVariants = {
    enter: (dir: 1 | -1) => ({
      opacity: prefersReduced ? 1 : 0,
      x: dir * dirSign * slideOffset,
      scale: prefersReduced ? 1 : 0.99,
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    exit: (dir: 1 | -1) => ({
      opacity: 0,
      x: dir * dirSign * -slideOffset * 0.75,
      scale: prefersReduced ? 1 : 0.99,
      transition: prefersReduced
        ? { duration: 0 }
        : { duration: 0.18, ease: EDITORIAL_EASE },
    }),
  };

  const stepItemVariants = {
    enter: (dir: 1 | -1) => ({
      opacity: prefersReduced ? 1 : 0,
      y: prefersReduced ? 0 : 12,
      x: prefersReduced ? 0 : dir * dirSign * 10,
    }),
    center: (delayIndex: number) => ({
      opacity: 1,
      y: 0,
      x: 0,
      transition: prefersReduced
        ? { duration: 0 }
        : {
            duration: 0.34,
            delay: 0.03 + delayIndex * 0.045,
            ease: EDITORIAL_EASE,
          },
    }),
    exit: {
      opacity: 0,
      transition: { duration: prefersReduced ? 0 : 0.12 },
    },
  };

  const counterVariants = {
    enter: (dir: 1 | -1) => ({
      opacity: prefersReduced ? 1 : 0,
      y: prefersReduced ? 0 : dir * 8,
    }),
    center: {
      opacity: 1,
      y: 0,
    },
    exit: (dir: 1 | -1) => ({
      opacity: 0,
      y: prefersReduced ? 0 : dir * -8,
    }),
  };

  const currentStageCopy = getGrowthNodeCopy(currentQuestion.nodeId, lang);

  return (
    <div className="min-h-screen bg-canvas text-ink transition-colors duration-200">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker={copy.kicker}
          kickerSub={copy.kickerSub}
          title={copy.title}
          description={copy.description}
          breadcrumbs={[
            { label: nav.home, href: '/' },
            { label: copy.breadcrumb },
          ]}
          aside={
            <dl className="grid grid-cols-2 gap-6 border-t border-hairline pt-5 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
              <div>
                <dt className="text-xs text-ink-muted">
                  {isEn ? 'Stations Covered' : 'تعداد ایستگاه‌ها'}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-ink text-start"
                >
                  07
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">
                  {isEn ? 'Peer Profiles' : 'پروفایل‌های صنعت'}
                </dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-ink text-start"
                >
                  0{benchmarkProfiles.length}
                </dd>
              </div>
            </dl>
          }
        />

        <section className="bg-canvas py-12 transition-colors duration-200 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <AnimatePresence mode="wait">
              {!showResults ? (
                <m.div
                  key="diagnostic-quiz"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { duration: 0.36, ease: EDITORIAL_EASE }
                  }
                  className="mx-auto max-w-4xl"
                >
                  {/* Interactive 7-Stage Stepper & Spring Progress Rail */}
                  <div className="space-y-5 border-b border-hairline pb-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                        <span className="inline-flex items-center gap-1 font-semibold text-ink">
                          <span>{copy.stepIndicator}</span>
                          <span className="relative inline-flex h-4 min-w-[1.25rem] items-center justify-center overflow-hidden">
                            <AnimatePresence mode="wait" custom={direction} initial={false}>
                              <m.span
                                key={currentQuestion.stageNumber}
                                custom={direction}
                                variants={counterVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={
                                  prefersReduced
                                    ? { duration: 0 }
                                    : { duration: 0.2, ease: EDITORIAL_EASE }
                                }
                                dir="ltr"
                                className="inline-block font-mono"
                              >
                                {currentQuestion.stageNumber}
                              </m.span>
                            </AnimatePresence>
                          </span>
                        </span>
                        <span>{copy.ofTotal}</span>
                        <span className="text-ink-muted/75" aria-hidden="true">
                          ·
                        </span>
                        <span>
                          {answeredCount} / 07 {copy.answeredSummary}
                        </span>
                        <span className="text-ink-muted/75" aria-hidden="true">
                          ·
                        </span>
                        <m.span
                          key={progressPercent}
                          initial={prefersReduced ? false : { scale: 0.88, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={prefersReduced ? { duration: 0 } : CHECK_SPRING}
                          dir="ltr"
                          className={`font-mono font-semibold tabular-nums transition-colors duration-300 ${
                            allAnswered
                              ? 'text-[#166D43] dark:text-[#4ADE80]'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {progressPercent}%
                        </m.span>

                        <AnimatePresence>
                          {allAnswered && (
                            <m.span
                              initial={
                                prefersReduced
                                  ? { opacity: 1, scale: 1 }
                                  : { opacity: 0, scale: 0.9, x: isRtl ? 6 : -6 }
                              }
                              animate={{ opacity: 1, scale: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={prefersReduced ? { duration: 0 } : CHECK_SPRING}
                              className="inline-flex items-center gap-1 rounded-full bg-[#E7F6EE] px-2.5 py-0.5 text-[11px] font-medium text-[#166D43] dark:bg-[#131C31] dark:border dark:border-[#4ADE80]/40 dark:text-[#4ADE80]"
                            >
                              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{copy.allCompleteBadge}</span>
                            </m.span>
                          )}
                        </AnimatePresence>
                      </div>

                      <span className="hidden text-[11px] text-ink-muted sm:inline">
                        {copy.keyboardHint}
                      </span>
                    </div>

                    {/* Continuous GPU-Composited Progress Fill Rail with Segment Milestones */}
                    <div
                      dir="ltr"
                      className="relative h-2 w-full overflow-hidden rounded-full bg-ink/[0.14] dark:bg-white/[0.1]"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={7}
                      aria-valuenow={answeredCount}
                      aria-label={isEn ? 'Diagnostic completion progress' : 'پیشرفت ارزیابی'}
                    >
                      <m.div
                        className={`absolute inset-0 origin-left rounded-full transition-colors duration-500 ${
                          allAnswered ? 'bg-[#1F9D61] dark:bg-[#4ADE80]' : 'bg-accent'
                        }`}
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: progressRatio }}
                        transition={prefersReduced ? { duration: 0 } : TRACK_SPRING}
                        style={{
                          transformOrigin: isRtl ? 'right center' : 'left center',
                        }}
                      />

                      {/* Single celebration light sweep when reaching 7/7 */}
                      <AnimatePresence>
                        {allAnswered && !prefersReduced && (
                          <m.span
                            key="rail-complete-sheen"
                            aria-hidden="true"
                            initial={{ x: isRtl ? '120%' : '-120%', opacity: 0 }}
                            animate={{ x: isRtl ? '-120%' : '120%', opacity: [0, 0.9, 0] }}
                            transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
                            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/65 to-transparent"
                          />
                        )}
                      </AnimatePresence>

                      {/* 6 Hairline station milestone dividers */}
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                        {RAIL_DIVIDERS.map((dividerIdx) => (
                          <span
                            key={dividerIdx}
                            style={{ left: `${(dividerIdx / 7) * 100}%` }}
                            className="absolute inset-y-0 w-px bg-canvas/80"
                          />
                        ))}
                      </div>

                      {/* Active station position tick */}
                      <m.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-full"
                        initial={prefersReduced ? false : { opacity: 0 }}
                        animate={{
                          opacity: 1,
                          x: `${isRtl ? 100 - needlePercent : needlePercent}%`,
                        }}
                        transition={prefersReduced ? { duration: 0 } : INDICATOR_SPRING}
                      >
                        <span className="absolute left-0 top-1/2 h-3.5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-canvas" />
                      </m.div>
                    </div>

                    {/* Numbered Station Nodes with Sliding layoutId Highlight & Hover Previews */}
                    <nav
                      aria-label={isEn ? 'Diagnostic stages' : 'مراحل ارزیابی'}
                      className="grid grid-cols-7 gap-1.5 sm:gap-2"
                    >
                      {questions.map((q, idx) => {
                        const isCurrent = idx === stepIndex;
                        const recordedScore = answers[q.nodeId];
                        const isCompleted = recordedScore !== undefined;
                        const label = getGrowthNodeCopy(q.nodeId, lang).label;
                        const canJump = isCompleted || idx <= stepIndex || idx === answeredCount;
                        const isHovered = hoveredStep === idx;
                        const recordedOption = isCompleted
                          ? q.options.find((opt) => opt.score === recordedScore)
                          : undefined;

                        const tooltipAlignClass =
                          idx === 0
                            ? 'start-0'
                            : idx === questions.length - 1
                              ? 'end-0'
                              : 'start-1/2 -translate-x-1/2 rtl:translate-x-1/2';

                        return (
                          <m.div
                            key={q.nodeId}
                            initial={
                              prefersReduced
                                ? { opacity: 1, y: 0 }
                                : { opacity: 0, y: 10, scale: 0.96 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { ...NODE_SPRING, delay: 0.04 + idx * 0.03 }
                            }
                            className="relative"
                            onMouseEnter={() => setHoveredStep(idx)}
                            onMouseLeave={() =>
                              setHoveredStep((prev) => (prev === idx ? null : prev))
                            }
                          >
                            <m.button
                              type="button"
                              disabled={!canJump}
                              onClick={() => handleStepSelect(idx)}
                              onFocus={() => setHoveredStep(idx)}
                              onBlur={() =>
                                setHoveredStep((prev) => (prev === idx ? null : prev))
                              }
                              whileTap={
                                canJump && !prefersReduced ? { scale: 0.95 } : undefined
                              }
                              aria-current={isCurrent ? 'step' : undefined}
                              aria-label={`${q.stageNumber} · ${label}`}
                              className={`relative flex h-10 w-full items-center justify-center rounded-xl border font-mono text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] touch-manipulation ${
                                isCurrent
                                  ? 'border-accent/40 text-white dark:text-[#0B1120] cursor-pointer'
                                  : isCompleted
                                    ? 'border-hairline-strong bg-surface text-ink hover:border-ink/60 cursor-pointer'
                                    : canJump
                                      ? 'border-hairline-strong/55 bg-canvas-alt text-ink-secondary hover:text-ink cursor-pointer'
                                      : 'border-hairline bg-canvas-alt/65 text-ink-muted/75 cursor-not-allowed'
                              }`}
                            >
                              {isCurrent && (
                                <m.span
                                  layoutId="diagnostic-active-station"
                                  transition={prefersReduced ? { duration: 0 } : INDICATOR_SPRING}
                                  className="absolute inset-0 rounded-[11px] bg-accent"
                                  aria-hidden="true"
                                />
                              )}
                              <AnimatePresence>
                                {pulsingNodeId === q.nodeId && !prefersReduced && (
                                  <m.span
                                    key={`pulse-${q.nodeId}`}
                                    aria-hidden="true"
                                    initial={{ scale: 0.96, opacity: 0.7 }}
                                    animate={{ scale: 1.24, opacity: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                                    className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#1F9D61] dark:border-[#4ADE80]"
                                  />
                                )}
                              </AnimatePresence>
                              <span className="relative z-10 inline-flex items-center gap-1">
                                <span>{q.stageNumber}</span>
                                <AnimatePresence initial={false}>
                                  {isCompleted && !isCurrent && (
                                    <m.span
                                      key="step-done-check"
                                      initial={
                                        prefersReduced
                                          ? { scale: 1, opacity: 1 }
                                          : { scale: 0.3, opacity: 0 }
                                      }
                                      animate={{ scale: 1, opacity: 1 }}
                                      exit={{ scale: 0.4, opacity: 0 }}
                                      transition={prefersReduced ? { duration: 0 } : CHECK_SPRING}
                                      className="hidden sm:inline-flex"
                                    >
                                      <Check
                                        className="h-3 w-3 text-[#166D43] dark:text-[#4ADE80]"
                                        aria-hidden="true"
                                      />
                                    </m.span>
                                  )}
                                </AnimatePresence>
                              </span>
                            </m.button>

                            {/* Interactive Hover/Focus Stage Preview Tooltip */}
                            <AnimatePresence>
                              {isHovered && (
                                <m.div
                                  role="tooltip"
                                  initial={
                                    prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.96 }
                                  }
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={
                                    prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }
                                  }
                                  transition={
                                    prefersReduced ? { duration: 0 } : { duration: 0.16 }
                                  }
                                  className={`pointer-events-none absolute bottom-full z-20 mb-2 hidden w-max max-w-[190px] rounded-xl border border-hairline-strong bg-surface px-3 py-2 text-start shadow-md sm:block ${tooltipAlignClass}`}
                                >
                                  <p className="text-[11px] font-semibold text-ink">
                                    <span dir="ltr" className="font-mono text-ink-muted">
                                      {q.stageNumber}
                                    </span>{' '}
                                    <span className="text-ink-muted/75" aria-hidden="true">
                                      ·
                                    </span>{' '}
                                    {label}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                                    {recordedOption
                                      ? `${recordedOption.tierLabel} · ${recordedOption.score * 25}%`
                                      : isCurrent
                                        ? copy.tooltipCurrent
                                        : canJump
                                          ? copy.tooltipReady
                                          : copy.tooltipNotStarted}
                                  </p>
                                </m.div>
                              )}
                            </AnimatePresence>
                          </m.div>
                        );
                      })}
                    </nav>
                  </div>

                  {/* Single Calm Question Panel with Fluid Spring Transitions */}
                  <m.div
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.4, delay: 0.08, ease: EDITORIAL_EASE }
                    }
                    className="soft-dark-panel mt-8 overflow-x-clip p-6 sm:p-10"
                  >
                    <AnimatePresence mode="wait" custom={direction}>
                      <m.div
                        key={`${currentQuestion.nodeId}-${lang}`}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={prefersReduced ? { duration: 0 } : STEP_SPRING}
                      >
                        <m.div
                          custom={direction}
                          variants={stepItemVariants}
                          initial="enter"
                          animate={{
                            ...stepItemVariants.center(0),
                          }}
                          className="flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <m.div
                              initial={
                                prefersReduced
                                  ? { opacity: 1, scale: 1 }
                                  : { opacity: 0, scale: 0.82 }
                              }
                              animate={{ opacity: 1, scale: 1 }}
                              transition={
                                prefersReduced
                                  ? { duration: 0 }
                                  : { ...NODE_SPRING, delay: 0.05 }
                              }
                            >
                              <StageVisualIcon nodeId={currentQuestion.nodeId} size="md" />
                            </m.div>
                            <div>
                              <div className="flex items-center gap-2 text-xs text-ink-muted">
                                <span dir="ltr" className="font-mono font-medium tabular-nums">
                                  {currentQuestion.stageNumber} / 07
                                </span>
                                <span className="text-ink-muted/75" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-semibold text-ink">
                                  {currentStageCopy.label}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-ink-muted">
                                {currentQuestion.contextHint}
                              </p>
                            </div>
                          </div>

                          <Link
                            href={`/?stage=${encodeURIComponent(currentQuestion.nodeId)}#journey`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ink whitespace-nowrap"
                          >
                            <span>{copy.inspectIn3D}</span>
                            <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </m.div>

                        <m.h2
                          custom={direction}
                          variants={stepItemVariants}
                          initial="enter"
                          animate={stepItemVariants.center(1)}
                          className="mt-7 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl [text-wrap:balance]"
                        >
                          {currentQuestion.question}
                        </m.h2>
                        <m.p
                          custom={direction}
                          variants={stepItemVariants}
                          initial="enter"
                          animate={stepItemVariants.center(2)}
                          className="mt-2 text-xs text-ink-muted"
                        >
                          {copy.selectHint}
                        </m.p>

                        {/* 4 Maturity Options with Staggered Entrance & Tactile Spring Feedback */}
                        <div
                          role="radiogroup"
                          aria-label={currentQuestion.question}
                          className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                        >
                          {currentQuestion.options.map((opt, optIdx) => {
                            const isSelected = currentAnswer === opt.score;
                            return (
                              <m.button
                                key={opt.score}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => handleSelectOption(opt.score)}
                                initial={
                                  prefersReduced
                                    ? { opacity: 1, y: 0 }
                                    : { opacity: 0, y: 14, scale: 0.985 }
                                }
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={
                                  prefersReduced
                                    ? { duration: 0 }
                                    : { ...OPTION_SPRING, delay: 0.1 + optIdx * 0.045 }
                                }
                                whileHover={prefersReduced ? undefined : { y: -2 }}
                                whileTap={prefersReduced ? undefined : { scale: 0.982 }}
                                className={`flex min-h-[112px] flex-col justify-between rounded-2xl border p-5 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] touch-manipulation cursor-pointer ${
                                  isSelected
                                    ? 'border-accent bg-accent/[0.09] dark:bg-accent/[0.16]'
                                    : 'border-hairline-strong/55 bg-surface hover:border-hairline-strong dark:border-[#2A3856] dark:bg-canvas-alt/60 dark:hover:border-[#64748B]'
                                }`}
                              >
                                <div className="flex w-full items-center justify-between gap-3">
                                  <span className="flex items-center gap-2 text-xs">
                                    <span
                                      dir="ltr"
                                      className="font-mono font-semibold tabular-nums text-ink-muted"
                                    >
                                      0{opt.score}
                                    </span>
                                    <span className="text-ink-muted/75" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="font-semibold text-ink">
                                      {opt.tierLabel}
                                    </span>
                                  </span>

                                  <span
                                    aria-hidden="true"
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                      isSelected
                                        ? 'border-accent bg-accent text-white dark:text-[#0B1120]'
                                        : 'border-hairline-strong bg-transparent'
                                    }`}
                                  >
                                    <AnimatePresence initial={false}>
                                      {isSelected && (
                                        <m.span
                                          initial={
                                            prefersReduced ? { scale: 1 } : { scale: 0.3, opacity: 0 }
                                          }
                                          animate={{ scale: 1, opacity: 1 }}
                                          exit={
                                            prefersReduced ? { opacity: 0 } : { scale: 0.4, opacity: 0 }
                                          }
                                          transition={prefersReduced ? { duration: 0 } : OPTION_SPRING}
                                          className="flex items-center justify-center"
                                        >
                                          <Check className="h-3 w-3" />
                                        </m.span>
                                      )}
                                    </AnimatePresence>
                                  </span>
                                </div>

                                <p className="mt-3 text-sm leading-6 text-ink-secondary">
                                  {opt.statement}
                                </p>
                              </m.button>
                            );
                          })}
                        </div>
                      </m.div>
                    </AnimatePresence>

                    {/* Action Footer */}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
                      <m.button
                        type="button"
                        onClick={handlePrev}
                        disabled={stepIndex === 0}
                        whileTap={stepIndex === 0 || prefersReduced ? undefined : { scale: 0.98 }}
                        className="btn-secondary-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap cursor-pointer"
                      >
                        <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.prevStep}</span>
                      </m.button>

                      <m.button
                        type="button"
                        onClick={handleNext}
                        disabled={
                          stepIndex < questions.length - 1
                            ? currentAnswer === undefined
                            : !allAnswered
                        }
                        whileTap={
                          prefersReduced ||
                          (stepIndex < questions.length - 1
                            ? currentAnswer === undefined
                            : !allAnswered)
                            ? undefined
                            : { scale: 0.98 }
                        }
                        className={`${
                          stepIndex === questions.length - 1 && allAnswered
                            ? 'btn-cta-noora ring-2 ring-[#FF6B1A]/40 ring-offset-2 ring-offset-canvas dark:ring-[#FF8C4A]/45'
                            : 'btn-primary-noora'
                        } relative inline-flex min-h-11 items-center gap-2 overflow-hidden px-6 py-2.5 text-sm font-medium disabled:pointer-events-none disabled:opacity-45 whitespace-nowrap cursor-pointer transition-shadow duration-300`}
                      >
                        {stepIndex === questions.length - 1 && allAnswered && !prefersReduced && (
                          <m.span
                            key="btn-complete-sheen"
                            aria-hidden="true"
                            initial={{ x: isRtl ? '130%' : '-130%', opacity: 0 }}
                            animate={{ x: isRtl ? '-130%' : '130%', opacity: [0, 0.45, 0] }}
                            transition={{
                              duration: 1.15,
                              ease: EDITORIAL_EASE,
                              repeat: 1,
                              repeatDelay: 0.4,
                            }}
                            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          />
                        )}
                        {stepIndex === questions.length - 1 && allAnswered && (
                          <m.span
                            initial={prefersReduced ? { scale: 1 } : { scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={prefersReduced ? { duration: 0 } : CHECK_SPRING}
                            className="relative z-10 inline-flex"
                          >
                            <Sparkles className="h-4 w-4 text-current" aria-hidden="true" />
                          </m.span>
                        )}
                        <AnimatePresence mode="wait" initial={false}>
                          <m.span
                            key={stepIndex < questions.length - 1 ? 'next' : 'generate'}
                            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { duration: 0.16, ease: EDITORIAL_EASE }
                            }
                            className="relative z-10"
                          >
                            {stepIndex < questions.length - 1
                              ? copy.nextStep
                              : copy.generateRoadmap}
                          </m.span>
                        </AnimatePresence>
                        <ForwardArrow className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                      </m.button>
                    </div>
                  </m.div>
                </m.div>
              ) : evaluation ? (
                /* Comparative Benchmark Diagnostic Report */
                <m.div
                  key="diagnostic-results"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={prefersReduced ? { duration: 0 } : STEP_SPRING}
                  className="space-y-16 sm:space-y-20"
                >
                  {/* Executive Readiness Summary & Live Peer-Profile Switcher */}
                  <MotionReveal immediate className="soft-dark-panel p-6 sm:p-10">
                    {/* Celebratory Completion Seal with Radial Micro-Burst */}
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
                      <div className="flex items-center gap-3.5">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                          {!prefersReduced &&
                            CELEBRATION_RAYS.map((ray) => {
                              const rad = (ray.angle * Math.PI) / 180;
                              const tx = Math.cos(rad) * ray.distance;
                              const ty = Math.sin(rad) * ray.distance;
                              return (
                                <m.span
                                  key={ray.angle}
                                  aria-hidden="true"
                                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                                  animate={{
                                    x: [0, tx],
                                    y: [0, ty],
                                    scale: [0, 1.15, 0],
                                    opacity: [0, 1, 0],
                                  }}
                                  transition={{
                                    duration: 0.85,
                                    delay: ray.delay,
                                    ease: EDITORIAL_EASE,
                                  }}
                                  className={`pointer-events-none absolute rounded-full ${ray.dotClass}`}
                                />
                              );
                            })}
                          <m.span
                            aria-hidden="true"
                            initial={prefersReduced ? false : { scale: 0.85, opacity: 0.7 }}
                            animate={{ scale: [0.85, 1.38, 1.5], opacity: [0.65, 0.25, 0] }}
                            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                            className="pointer-events-none absolute inset-0 rounded-full border border-[#1F9D61]/60 dark:border-[#4ADE80]/60"
                          />
                          <m.span
                            initial={prefersReduced ? { scale: 1 } : { scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={prefersReduced ? { duration: 0 } : CHECK_SPRING}
                            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#1F9D61]/35 bg-[#E7F6EE] text-[#166D43] dark:border-[#4ADE80]/40 dark:bg-[#131C31] dark:text-[#4ADE80]"
                          >
                            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                          </m.span>
                        </div>

                        <div>
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                            <span>{copy.resultsSealTitle}</span>
                            <Sparkles
                              className="h-3.5 w-3.5 text-[#166D43] dark:text-[#4ADE80]"
                              aria-hidden="true"
                            />
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">{copy.resultsSealSub}</p>
                        </div>
                      </div>

                      <span
                        dir="ltr"
                        className="font-mono text-xs font-semibold tabular-nums text-[#166D43] dark:text-[#4ADE80]"
                      >
                        07 / 07 · 100%
                      </span>
                    </div>

                    {/* Interactive Segmented Industry Benchmark Switcher */}
                    <div className="flex flex-col gap-3 border-b border-hairline pb-6 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <p className="text-xs font-medium text-ink">
                          {copy.benchmarkSwitcherLabel}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {evaluation.benchmarkProfile.description}
                        </p>
                      </div>

                      <div
                        role="tablist"
                        aria-label={copy.benchmarkSwitcherLabel}
                        className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-hairline-strong/50 bg-canvas-alt p-1"
                      >
                        {benchmarkProfiles.map((profile) => {
                          const isSelected = profile.id === benchmarkProfileId;
                          return (
                            <button
                              key={profile.id}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              onClick={() => handleSelectBenchmark(profile.id)}
                              className={`relative min-h-9 shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap cursor-pointer ${
                                isSelected
                                  ? 'font-semibold text-ink'
                                  : 'text-ink-secondary hover:text-ink'
                              }`}
                            >
                              {isSelected && (
                                <m.span
                                  layoutId="diagnostic-benchmark-tab"
                                  transition={prefersReduced ? { duration: 0 } : INDICATOR_SPRING}
                                  className="absolute inset-0 rounded-lg border border-hairline-strong bg-surface shadow-xs"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="relative z-10">{profile.shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                      <div className="lg:col-span-7">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <span>{copy.overallReadiness}</span>
                          <span className="text-ink-muted/75" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-medium text-ink">
                            {evaluation.maturityBandLabel}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-baseline gap-4">
                          <AnimatedReadinessScore
                            target={evaluation.overallReadiness}
                            reduced={prefersReduced}
                          />
                          <span
                            className={`text-sm font-semibold tabular-nums ${getDeltaToneClass(evaluation.overallStandingKind)}`}
                          >
                            <span dir="ltr" className="font-mono">
                              {formatSignedDelta(evaluation.overallDeltaFromMedian)}
                            </span>{' '}
                            <span className="font-normal text-ink-muted">
                              · {evaluation.overallStandingLabel}
                            </span>
                          </span>
                        </div>

                        <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-secondary sm:text-[15px]">
                          {evaluation.maturitySummary}
                        </p>

                        {/* Executive Benchmark Comparison Strip */}
                        <dl className="mt-6 grid grid-cols-3 divide-x divide-hairline border-y border-hairline py-4 rtl:divide-x-reverse">
                          <div className="pe-4">
                            <dt className="text-[11px] text-ink-muted">{copy.vsPeerMedian}</dt>
                            <dd
                              dir="ltr"
                              className={`mt-1 font-mono text-base font-semibold tabular-nums text-start sm:text-lg ${getDeltaToneClass(evaluation.overallStandingKind)}`}
                            >
                              {formatSignedDelta(evaluation.overallDeltaFromMedian)}
                            </dd>
                            <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                              {copy.peerMedianShort}:{' '}
                              <span dir="ltr" className="font-mono">
                                {evaluation.overallPeerMedian}%
                              </span>
                            </p>
                          </div>

                          <div className="px-4">
                            <dt className="text-[11px] text-ink-muted">{copy.gapToTop}</dt>
                            <dd
                              dir="ltr"
                              className={`mt-1 font-mono text-base font-semibold tabular-nums text-start sm:text-lg ${
                                evaluation.overallGapToTop >= 0
                                  ? 'text-[#166D43] dark:text-[#4ADE80]'
                                  : 'text-ink'
                              }`}
                            >
                              {formatSignedDelta(evaluation.overallGapToTop)}
                            </dd>
                            <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                              {copy.topQuartileShort}:{' '}
                              <span dir="ltr" className="font-mono">
                                {evaluation.overallTopQuartile}%
                              </span>
                            </p>
                          </div>

                          <div className="ps-4">
                            <dt className="text-[11px] text-ink-muted">{copy.pillarsAtOrAbove}</dt>
                            <dd
                              dir="ltr"
                              className="mt-1 font-mono text-base font-semibold tabular-nums text-ink text-start sm:text-lg"
                            >
                              {evaluation.aboveMedianCount} / 7
                            </dd>
                            <p className="mt-0.5 text-[11px] text-ink-muted">
                              {evaluation.benchmarkProfile.shortLabel}
                            </p>
                          </div>
                        </dl>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={handleProceedToConsult}
                            className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
                          >
                            <span>{copy.bookWithRoadmap}</span>
                            <ForwardArrow className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <Link
                            href={`/?stage=${encodeURIComponent(evaluation.primaryBottleneck.nodeId)}#journey`}
                            className="btn-secondary-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium whitespace-nowrap"
                          >
                            <span>{copy.inspectPriority3D}</span>
                            <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>

                        <p className="mt-3 text-xs text-ink-muted">{copy.handoffNote}</p>
                      </div>

                      {/* Three Key Diagnostic Indicators */}
                      <dl className="divide-y divide-hairline border-y border-hairline lg:col-span-5">
                        <div className="flex items-center justify-between gap-4 py-4">
                          <div>
                            <dt className="text-xs text-ink-muted">
                              {copy.primaryConstraintLabel}
                            </dt>
                            <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink">
                              <span dir="ltr" className="font-mono text-xs text-ink-muted">
                                {evaluation.primaryBottleneck.stageNumber}
                              </span>
                              <span>{evaluation.primaryBottleneck.label}</span>
                            </dd>
                          </div>
                          <div className="text-end tabular-nums">
                            <span
                              dir="ltr"
                              className="block font-mono text-sm font-semibold text-[#C01212] dark:text-[#F87171]"
                            >
                              {evaluation.primaryBottleneck.percentage}%
                            </span>
                            <span
                              dir="ltr"
                              className={`block font-mono text-[11px] ${getDeltaToneClass(evaluation.primaryBottleneck.standingKind)}`}
                            >
                              {formatSignedDelta(evaluation.primaryBottleneck.deltaFromMedian)}{' '}
                              {isEn ? 'peer' : 'میانگین'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-4">
                          <div>
                            <dt className="text-xs text-ink-muted">
                              {copy.secondaryFocusLabel}
                            </dt>
                            <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink">
                              <span dir="ltr" className="font-mono text-xs text-ink-muted">
                                {evaluation.secondaryPriority.stageNumber}
                              </span>
                              <span>{evaluation.secondaryPriority.label}</span>
                            </dd>
                          </div>
                          <div className="text-end tabular-nums">
                            <span
                              dir="ltr"
                              className="block font-mono text-sm font-semibold text-ink-secondary"
                            >
                              {evaluation.secondaryPriority.percentage}%
                            </span>
                            <span
                              dir="ltr"
                              className={`block font-mono text-[11px] ${getDeltaToneClass(evaluation.secondaryPriority.standingKind)}`}
                            >
                              {formatSignedDelta(evaluation.secondaryPriority.deltaFromMedian)}{' '}
                              {isEn ? 'peer' : 'میانگین'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-4">
                          <div>
                            <dt className="text-xs text-ink-muted">
                              {copy.strongestPillarLabel}
                            </dt>
                            <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink">
                              <span dir="ltr" className="font-mono text-xs text-ink-muted">
                                {evaluation.strongestPillar.stageNumber}
                              </span>
                              <span>{evaluation.strongestPillar.label}</span>
                            </dd>
                          </div>
                          <div className="text-end tabular-nums">
                            <span
                              dir="ltr"
                              className="block font-mono text-sm font-semibold text-[#166D43] dark:text-[#4ADE80]"
                            >
                              {evaluation.strongestPillar.percentage}%
                            </span>
                            <span
                              dir="ltr"
                              className={`block font-mono text-[11px] ${getDeltaToneClass(evaluation.strongestPillar.standingKind)}`}
                            >
                              {formatSignedDelta(evaluation.strongestPillar.deltaFromMedian)}{' '}
                              {isEn ? 'peer' : 'میانگین'}
                            </span>
                          </div>
                        </div>
                      </dl>
                    </div>

                    {/* Utility Actions Row */}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5 text-xs">
                      <div className="flex flex-wrap items-center gap-5">
                        <button
                          type="button"
                          onClick={handleCopyBrief}
                          className="inline-flex min-h-9 items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-ink whitespace-nowrap cursor-pointer"
                        >
                          {copiedBrief ? (
                            <Check className="h-3.5 w-3.5 text-[#166D43] dark:text-[#4ADE80]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedBrief ? copy.copiedBrief : copy.copyBrief}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleShareBrief}
                          className="inline-flex min-h-9 items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-ink whitespace-nowrap cursor-pointer"
                        >
                          {sharedBrief ? (
                            <Check className="h-3.5 w-3.5 text-[#166D43] dark:text-[#4ADE80]" />
                          ) : (
                            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{sharedBrief ? copy.sharedBrief : copy.shareBrief}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleRetake}
                        className="inline-flex min-h-9 items-center gap-1.5 font-medium text-ink-muted transition-colors hover:text-ink whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.retake}</span>
                      </button>
                    </div>
                  </MotionReveal>

                  {/* Dual-Marker 7-Pillar Comparative Benchmark Breakdown */}
                  <div>
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                      <div className="max-w-2xl">
                        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl [text-wrap:balance]">
                          {copy.breakdownHeading}
                        </h2>
                        <p className="mt-2.5 text-sm leading-7 text-ink-secondary">
                          {copy.breakdownSub}
                        </p>
                      </div>

                      {/* Clean Single-Row Legend */}
                      <div className="flex flex-wrap items-center gap-5 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span className="h-2 w-4 rounded-full bg-accent" aria-hidden="true" />
                          <span>{copy.legendScore}</span>
                        </span>
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span
                            className="h-3.5 w-0.5 bg-ink/80"
                            aria-hidden="true"
                          />
                          <span>{copy.legendMedian}</span>
                        </span>
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span
                            className="inline-flex h-2 w-2 rotate-45 border border-accent bg-canvas"
                            aria-hidden="true"
                          />
                          <span>{copy.legendTop}</span>
                        </span>
                      </div>
                    </div>

                    {/* Desktop Axis Header aligned to dual-marker tracks */}
                    <div
                      className="mt-8 hidden grid-cols-12 items-end gap-8 pb-2 text-[11px] text-ink-muted lg:grid"
                      aria-hidden="true"
                    >
                      <div className="col-span-3" />
                      <div className="col-span-5">
                        <div dir="ltr" className="flex justify-between font-mono tabular-nums">
                          <span>0%</span>
                          <span>25%</span>
                          <span>50%</span>
                          <span>75%</span>
                          <span>100%</span>
                        </div>
                      </div>
                      <div className="col-span-2 grid grid-cols-3 gap-2 text-end">
                        <span>{copy.colScore}</span>
                        <span>{copy.colDelta}</span>
                        <span>{copy.colTop}</span>
                      </div>
                      <div className="col-span-2" />
                    </div>

                    <ol className="divide-y divide-hairline border-y border-hairline">
                      {evaluation.stageScores.map((entry, idx) => (
                        <li
                          key={entry.nodeId}
                          className="grid grid-cols-1 gap-5 py-6 lg:grid-cols-12 lg:items-center lg:gap-8"
                        >
                          {/* Station Label */}
                          <div className="flex items-center gap-3.5 lg:col-span-3">
                            <StageVisualIcon nodeId={entry.nodeId} size="sm" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                                <span dir="ltr" className="font-mono font-medium tabular-nums">
                                  {entry.stageNumber}
                                </span>
                                <span className="text-ink-muted/75" aria-hidden="true">
                                  ·
                                </span>
                                <span
                                  className={
                                    entry.statusKind === 'constraint'
                                      ? 'font-medium text-[#C01212] dark:text-[#F87171]'
                                      : entry.statusKind === 'emerging'
                                        ? 'font-medium text-[#9A5B00] dark:text-[#FBBF24]'
                                        : 'font-medium text-[#166D43] dark:text-[#4ADE80]'
                                  }
                                >
                                  {entry.statusLabel}
                                </span>
                              </div>
                              <p className="mt-0.5 font-display text-base font-semibold text-ink">
                                {entry.label}
                              </p>
                            </div>
                          </div>

                          {/* Dual-Marker Comparative Track (always LTR 0→100% axis) */}
                          <div className="lg:col-span-5">
                            <div
                              dir="ltr"
                              className="relative h-5 w-full flex items-center"
                              role="img"
                              aria-label={`${entry.label}: ${entry.percentage}%, ${copy.peerMedianShort} ${entry.peerMedian}%, ${copy.topQuartileShort} ${entry.topQuartile}%`}
                            >
                              {/* Track Background + Quarter Reference Hairlines */}
                              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-ink/[0.14] dark:bg-white/[0.1]">
                                <span
                                  className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-ink/[0.2] dark:bg-white/[0.16]"
                                  aria-hidden="true"
                                />
                                <span
                                  className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-ink/[0.2] dark:bg-white/[0.16]"
                                  aria-hidden="true"
                                />
                                <span
                                  className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-ink/[0.2] dark:bg-white/[0.16]"
                                  aria-hidden="true"
                                />

                                {/* Animated Score Fill (GPU scaleX only) */}
                                <m.div
                                  initial={prefersReduced ? false : { scaleX: 0 }}
                                  animate={{ scaleX: entry.percentage / 100 }}
                                  transition={
                                    prefersReduced
                                      ? { duration: 0 }
                                      : { ...TRACK_SPRING, delay: idx * 0.04 }
                                  }
                                  className={`h-full w-full origin-left rounded-full ${
                                    entry.statusKind === 'constraint'
                                      ? 'bg-[#E53935] dark:bg-[#F87171]'
                                      : entry.statusKind === 'emerging'
                                        ? 'bg-[#9A5B00] dark:bg-[#FBBF24]'
                                        : 'bg-[#1F9D61] dark:bg-[#4ADE80]'
                                  }`}
                                />
                              </div>

                              {/* Animated Peer Median Vertical Tick (compositor translateX) */}
                              <m.div
                                className="pointer-events-none absolute inset-y-0 left-0 w-full"
                                initial={false}
                                animate={{ x: `${entry.peerMedian}%` }}
                                transition={prefersReduced ? { duration: 0 } : TRACK_SPRING}
                                title={`${copy.peerMedianShort}: ${entry.peerMedian}%`}
                              >
                                <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/85 ring-1 ring-canvas" />
                              </m.div>

                              {/* Animated Top-Quartile Vertical Marker + Diamond Cap */}
                              <m.div
                                className="pointer-events-none absolute inset-y-0 left-0 w-full"
                                initial={false}
                                animate={{ x: `${entry.topQuartile}%` }}
                                transition={prefersReduced ? { duration: 0 } : TRACK_SPRING}
                                title={`${copy.topQuartileShort}: ${entry.topQuartile}%`}
                              >
                                <span className="absolute left-0 top-1/2 h-3.5 w-[1.5px] -translate-x-1/2 -translate-y-1/2 bg-accent/80" />
                                <span className="absolute left-0 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-accent bg-canvas" />
                              </m.div>
                            </div>

                            <p className="mt-2 text-xs leading-6 text-ink-secondary">
                              {entry.insight}{' '}
                              <span className="text-ink-muted">
                                ({entry.standingLabel} · {copy.peerMedianShort}{' '}
                                <span dir="ltr" className="font-mono tabular-nums">
                                  {entry.peerMedian}%
                                </span>
                                )
                              </span>
                            </p>
                          </div>

                          {/* Aligned Tabular Score / Delta / Top-25% Columns */}
                          <dl className="grid grid-cols-3 gap-3 text-xs tabular-nums lg:col-span-2 lg:gap-2 lg:text-end">
                            <div>
                              <dt className="text-[11px] text-ink-muted lg:sr-only">
                                {copy.colScore}
                              </dt>
                              <dd dir="ltr" className="font-mono font-semibold text-ink lg:text-end">
                                {entry.percentage}%
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-ink-muted lg:sr-only">
                                {copy.colDelta}
                              </dt>
                              <dd
                                dir="ltr"
                                className={`font-mono font-semibold lg:text-end ${getDeltaToneClass(entry.standingKind)}`}
                              >
                                {formatSignedDelta(entry.deltaFromMedian)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-ink-muted lg:sr-only">
                                {copy.colTop}
                              </dt>
                              <dd
                                dir="ltr"
                                className="font-mono font-medium text-ink-muted lg:text-end"
                              >
                                {entry.topQuartile}%
                              </dd>
                            </div>
                          </dl>

                          {/* 3D Deep-Link */}
                          <div className="flex items-center lg:col-span-2 lg:justify-end">
                            <Link
                              href={`/?stage=${encodeURIComponent(entry.nodeId)}#journey`}
                              className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary transition-colors hover:text-ink whitespace-nowrap"
                            >
                              <span>{copy.inspectIn3D}</span>
                              <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <p className="mt-4 text-xs leading-6 text-ink-muted">
                      {copy.benchmarkDisclaimer}
                    </p>
                  </div>

                  {/* 3-Phase Roadmap */}
                  <div>
                    <div className="max-w-2xl">
                      <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl [text-wrap:balance]">
                        {copy.roadmapHeading}
                      </h2>
                      <p className="mt-2.5 text-sm leading-7 text-ink-secondary">
                        {copy.roadmapSub}
                      </p>
                    </div>

                    <ol className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
                      {evaluation.roadmapPhases.map((phase) => (
                        <li
                          key={phase.phaseIndex}
                          className="soft-dark-card flex flex-col justify-between p-6"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                              <span dir="ltr" className="font-mono font-medium tabular-nums">
                                {phase.phaseIndex}
                              </span>
                              <span>{phase.horizon}</span>
                            </div>

                            <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                              {phase.title}
                            </h3>

                            <p className="mt-2 text-xs text-ink-muted">
                              {copy.targetPillar}{' '}
                              <span className="font-medium text-ink">
                                {phase.focusStageNumber} · {phase.focusStageLabel}
                              </span>
                            </p>

                            <p className="mt-3 text-sm leading-7 text-ink-secondary">
                              {phase.rationale}
                            </p>

                            <ul className="mt-5 space-y-2.5 border-t border-hairline pt-4">
                              {phase.actions.map((action) => (
                                <li
                                  key={action}
                                  className="flex items-start gap-2.5 text-xs leading-6 text-ink-secondary"
                                >
                                  <Check
                                    className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted"
                                    aria-hidden="true"
                                  />
                                  <span>{action}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-6 border-t border-hairline pt-4">
                            <Link
                              href={`/services#stage-${phase.focusStageId}`}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors hover:text-ink-secondary whitespace-nowrap"
                            >
                              <span>
                                {isEn
                                  ? `Explore ${phase.focusStageLabel} Blueprint`
                                  : `جزئیات خدمات ${phase.focusStageLabel}`}
                              </span>
                              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Matched Proof Case Studies */}
                  <div className="border-t border-hairline pt-14">
                    <div className="max-w-2xl">
                      <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl [text-wrap:balance]">
                        {copy.matchedProofHeading}
                      </h2>
                      <p className="mt-2.5 text-sm leading-7 text-ink-secondary">
                        {copy.matchedProofSub}
                      </p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                      {evaluation.matchedCaseStudies.map((study) => (
                        <article
                          key={study.slug}
                          className="soft-dark-card group flex flex-col justify-between p-5"
                        >
                          <div>
                            <Link
                              href={`/portfolio/${study.slug}`}
                              className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                            >
                              <CaseStudyMedia
                                src={study.image}
                                alt={study.imageAlt}
                                title={study.title}
                                aspectClass="aspect-[4/3]"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                hoverZoom
                              />
                            </Link>
                            <div className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
                              <span dir="ltr" className="font-mono font-medium tabular-nums">
                                {study.index}
                              </span>
                              <span className="text-ink-muted/75" aria-hidden="true">
                                ·
                              </span>
                              <span>{study.categoryLabel}</span>
                            </div>
                            <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink">
                              <Link
                                href={`/portfolio/${study.slug}`}
                                className="transition-colors hover:text-ink-secondary"
                              >
                                {study.title}
                              </Link>
                            </h3>
                            <p className="mt-2 text-sm leading-7 text-ink-secondary">
                              {study.summary}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-3 border-t border-hairline pt-4 text-xs">
                            <span className="font-medium text-ink tabular-nums">
                              {study.headlineMetric}
                            </span>
                            <Link
                              href={`/portfolio/${study.slug}`}
                              className="inline-flex items-center gap-1 font-medium text-ink transition-colors hover:text-ink-secondary whitespace-nowrap"
                            >
                              <span>{copy.readCaseStudy}</span>
                              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
