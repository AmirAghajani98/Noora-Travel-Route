'use client';

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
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
  getDiagnosticQuestions,
  saveDiagnosticHandoff,
  type DiagnosticScore,
} from '@/lib/diagnostic-data';
import { getGrowthNodeCopy, UI_COPY } from '@/lib/i18n';

export default function DiagnosticFlowClient() {
  const { lang, isRtl } = useSitePreferences();
  const prefersReduced = useReducedMotion();
  const router = useRouter();
  const nav = UI_COPY[lang].nav;
  const isEn = lang === 'en';

  const questions = useMemo(() => getDiagnosticQuestions(lang), [lang]);
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<Partial<Record<GrowthNodeId, DiagnosticScore>>>({});
  const [showResults, setShowResults] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const currentQuestion = questions[stepIndex];
  const currentAnswer = answers[currentQuestion.nodeId];
  const answeredCount = questions.filter((q) => answers[q.nodeId] !== undefined).length;
  const allAnswered = answeredCount === questions.length;

  const evaluation = useMemo(() => {
    if (!showResults) return null;
    return evaluateDiagnostic(answers, lang);
  }, [showResults, answers, lang]);

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const InspectArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const copy = useMemo(
    () =>
      isEn
        ? {
            kicker: 'Growth Diagnostic',
            kickerSub: '7-Stage Maturity & Roadmap Engine',
            title: 'Pinpoint your primary growth constraint in two minutes.',
            description:
              'Evaluate all seven NOORATEAM pillars—from foundation and brand presence to conversion and intelligence—to generate a phased execution roadmap.',
            breadcrumb: 'Growth Diagnostic',
            stepIndicator: 'Station',
            ofTotal: 'of 07',
            answeredSummary: 'completed',
            prevStep: 'Previous Station',
            nextStep: 'Continue to Next Station',
            generateRoadmap: 'Generate Growth Roadmap',
            selectHint: 'Select the description that best reflects your organization today.',
            tierPrefix: 'Maturity',
            overallReadiness: 'Overall System Readiness',
            primaryConstraintLabel: 'Primary Bottleneck',
            secondaryFocusLabel: 'Secondary Priority',
            strongestPillarLabel: 'Strongest Pillar',
            breakdownHeading: 'Seven-Pillar Diagnostic Breakdown',
            breakdownSub:
              'Each station score reflects your structural readiness today. Inspect any priority pillar directly inside the 3D Journey.',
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
            retake: 'Retake Assessment',
            handoffNote:
              'Continuing transfers your readiness score and bottleneck summary directly into the consultation brief.',
          }
        : {
            kicker: 'عیب‌یابی رشد کسب‌وکار',
            kickerSub: 'ارزیابی بلوغ هفت‌مرحله‌ای و نقشهٔ راه',
            title: 'گلوگاه اصلی مسیر رشد سازمان خود را در دو دقیقه مشخص کنید.',
            description:
              'وضعیت فعلی سازمان را در هر هفت رکن نوراتیم—از زیرساخت و حضور برند تا تبدیل و هوشمندی—ارزیابی کنید و نقشهٔ راه مرحله‌ای اختصاصی دریافت کنید.',
            breadcrumb: 'عیب‌یابی رشد',
            stepIndicator: 'ایستگاه',
            ofTotal: 'از ۰۷',
            answeredSummary: 'ایستگاه پاسخ‌داده‌شده',
            prevStep: 'ایستگاه قبلی',
            nextStep: 'ادامه به ایستگاه بعدی',
            generateRoadmap: 'دریافت نقشهٔ راه رشد',
            selectHint: 'گزینه‌ای را انتخاب کنید که وضعیت واقعی امروز سازمان شما را دقیق‌تر توصیف می‌کند.',
            tierPrefix: 'سطح بلوغ',
            overallReadiness: 'آمادگی کل سیستم رشد',
            primaryConstraintLabel: 'اولویت اول (گلوگاه اصلی)',
            secondaryFocusLabel: 'اولویت دوم',
            strongestPillarLabel: 'پایدارترین رکن فعلی',
            breakdownHeading: 'تحلیل وضعیت در هفت ایستگاه رشد',
            breakdownSub:
              'امتیاز هر ایستگاه نشان‌دهندهٔ آمادگی ساختاری امروز است. هر رکن را می‌توانید مستقیم در مسیر سه‌بعدی مشاهده کنید.',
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
            retake: 'ارزیابی مجدد',
            handoffNote:
              'با ادامه، امتیاز آمادگی و خلاصهٔ گلوگاه‌ها به‌صورت خودکار وارد فرم مشاوره می‌شود.',
          },
    [isEn],
  );

  const handleSelectOption = (score: DiagnosticScore) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.nodeId]: score,
    }));
  };

  const handleStepSelect = (targetIndex: number) => {
    if (targetIndex === stepIndex) return;
    setDirection(targetIndex > stepIndex ? 1 : -1);
    setStepIndex(targetIndex);
  };

  const handleNext = () => {
    if (stepIndex < questions.length - 1) {
      setDirection(1);
      setStepIndex((prev) => prev + 1);
      return;
    }
    if (allAnswered) {
      const result = evaluateDiagnostic(answers, lang);
      saveDiagnosticHandoff(result);
      setShowResults(true);
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex((prev) => prev - 1);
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

  const handleRetake = () => {
    clearDiagnosticHandoff();
    setAnswers({});
    setStepIndex(0);
    setDirection(-1);
    setCopiedBrief(false);
    setShowResults(false);
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const dirSign = isRtl ? -1 : 1;
  const enterX = prefersReduced ? 0 : direction * dirSign * 18;
  const exitX = prefersReduced ? 0 : direction * dirSign * -14;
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
                  {isEn ? 'Estimated Time' : 'زمان تکمیل'}
                </dt>
                <dd className="mt-1.5 font-display text-xl font-semibold tabular-nums text-ink">
                  {isEn ? '~2 Min' : '۲ دقیقه'}
                </dd>
              </div>
            </dl>
          }
        />

        <section className="bg-canvas py-12 transition-colors duration-200 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            {!showResults ? (
              <div className="mx-auto max-w-4xl">
                {/* 7-Stage Stepper Header */}
                <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                    <span className="font-medium text-ink">
                      {copy.stepIndicator} {currentQuestion.stageNumber}
                    </span>
                    <span>{copy.ofTotal}</span>
                    <span className="text-ink-muted/40" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {answeredCount} / 07 {copy.answeredSummary}
                    </span>
                  </div>

                  <nav
                    aria-label={isEn ? 'Diagnostic stages' : 'مراحل ارزیابی'}
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {questions.map((q, idx) => {
                      const isCurrent = idx === stepIndex;
                      const isCompleted = answers[q.nodeId] !== undefined;
                      const label = getGrowthNodeCopy(q.nodeId, lang).label;
                      const canJump = isCompleted || idx <= stepIndex || idx === answeredCount;
                      return (
                        <button
                          key={q.nodeId}
                          type="button"
                          disabled={!canJump}
                          onClick={() => handleStepSelect(idx)}
                          aria-current={isCurrent ? 'step' : undefined}
                          title={`${q.stageNumber} · ${label}`}
                          className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 font-mono text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] touch-manipulation ${
                            isCurrent
                              ? 'border-accent bg-accent text-[#F8FAFC] cursor-pointer'
                              : isCompleted
                                ? 'border-hairline-strong bg-surface text-ink hover:border-ink/40 cursor-pointer'
                                : canJump
                                  ? 'border-hairline bg-canvas-alt text-ink-secondary hover:text-ink cursor-pointer'
                                  : 'border-hairline bg-transparent text-ink-muted/45 cursor-not-allowed'
                          }`}
                        >
                          {q.stageNumber}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Single Calm Question Panel */}
                <div className="soft-dark-panel mt-8 p-6 sm:p-10">
                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={`${currentQuestion.nodeId}-${lang}`}
                      initial={prefersReduced ? { opacity: 1, x: 0 } : { opacity: 0, x: enterX }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: exitX }}
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { duration: 0.22, ease: EDITORIAL_EASE }
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <StageVisualIcon nodeId={currentQuestion.nodeId} size="md" />
                          <div>
                            <div className="flex items-center gap-2 text-xs text-ink-muted">
                              <span dir="ltr" className="font-mono font-medium tabular-nums">
                                {currentQuestion.stageNumber} / 07
                              </span>
                              <span className="text-ink-muted/40" aria-hidden="true">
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
                      </div>

                      <h2 className="mt-7 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl [text-wrap:balance]">
                        {currentQuestion.question}
                      </h2>
                      <p className="mt-2 text-xs text-ink-muted">{copy.selectHint}</p>

                      {/* 4 Maturity Options */}
                      <div
                        role="radiogroup"
                        aria-label={currentQuestion.question}
                        className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                      >
                        {currentQuestion.options.map((opt) => {
                          const isSelected = currentAnswer === opt.score;
                          return (
                            <button
                              key={opt.score}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => handleSelectOption(opt.score)}
                              className={`flex min-h-[108px] flex-col justify-between rounded-2xl border p-5 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] touch-manipulation cursor-pointer ${
                                isSelected
                                  ? 'border-accent bg-accent/[0.08] dark:bg-accent/[0.14]'
                                  : 'border-hairline bg-surface/70 hover:border-hairline-strong dark:bg-canvas-alt/60'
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
                                  <span className="text-ink-muted/40" aria-hidden="true">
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
                                      ? 'border-accent bg-accent text-[#F8FAFC]'
                                      : 'border-hairline-strong bg-transparent'
                                  }`}
                                >
                                  {isSelected && <Check className="h-3 w-3" />}
                                </span>
                              </div>

                              <p className="mt-3 text-sm leading-6 text-ink-secondary">
                                {opt.statement}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </m.div>
                  </AnimatePresence>

                  {/* Action Footer */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
                    <button
                      type="button"
                      onClick={handlePrev}
                      disabled={stepIndex === 0}
                      className="btn-secondary-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap cursor-pointer"
                    >
                      <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.prevStep}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={
                        stepIndex < questions.length - 1
                          ? currentAnswer === undefined
                          : !allAnswered
                      }
                      className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium disabled:pointer-events-none disabled:opacity-45 whitespace-nowrap cursor-pointer"
                    >
                      <span>
                        {stepIndex < questions.length - 1
                          ? copy.nextStep
                          : copy.generateRoadmap}
                      </span>
                      <ForwardArrow className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : evaluation ? (
              /* Diagnostic Result & Prioritized Roadmap Report */
              <div className="space-y-16 sm:space-y-20">
                {/* Executive Readiness Summary */}
                <MotionReveal immediate className="soft-dark-panel p-6 sm:p-10">
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span>{copy.overallReadiness}</span>
                        <span className="text-ink-muted/40" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-medium text-ink">
                          {evaluation.maturityBandLabel}
                        </span>
                      </div>

                      <div className="mt-4 flex items-baseline gap-4">
                        <span
                          dir="ltr"
                          className="font-mono text-4xl font-semibold tabular-nums text-ink sm:text-5xl"
                        >
                          {evaluation.overallReadiness}%
                        </span>
                      </div>

                      <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-secondary sm:text-[15px]">
                        {evaluation.maturitySummary}
                      </p>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleProceedToConsult}
                          className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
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
                        <span
                          dir="ltr"
                          className="font-mono text-sm font-semibold tabular-nums text-rose-600 dark:text-rose-300"
                        >
                          {evaluation.primaryBottleneck.percentage}%
                        </span>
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
                        <span
                          dir="ltr"
                          className="font-mono text-sm font-semibold tabular-nums text-ink-secondary"
                        >
                          {evaluation.secondaryPriority.percentage}%
                        </span>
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
                        <span
                          dir="ltr"
                          className="font-mono text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-300"
                        >
                          {evaluation.strongestPillar.percentage}%
                        </span>
                      </div>
                    </dl>
                  </div>

                  {/* Utility Actions Row */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5 text-xs">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex min-h-9 items-center gap-1.5 font-medium text-ink-secondary transition-colors hover:text-ink whitespace-nowrap cursor-pointer"
                    >
                      {copiedBrief ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedBrief ? copy.copiedBrief : copy.copyBrief}</span>
                    </button>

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

                {/* 7-Pillar Readiness Breakdown */}
                <div>
                  <div className="max-w-2xl">
                    <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl [text-wrap:balance]">
                      {copy.breakdownHeading}
                    </h2>
                    <p className="mt-2.5 text-sm leading-7 text-ink-secondary">
                      {copy.breakdownSub}
                    </p>
                  </div>

                  <ol className="mt-8 divide-y divide-hairline border-y border-hairline">
                    {evaluation.stageScores.map((entry) => (
                      <li
                        key={entry.nodeId}
                        className="grid grid-cols-1 gap-5 py-6 lg:grid-cols-12 lg:items-center lg:gap-8"
                      >
                        <div className="flex items-center gap-3.5 lg:col-span-4">
                          <StageVisualIcon nodeId={entry.nodeId} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-ink-muted">
                              <span dir="ltr" className="font-mono font-medium tabular-nums">
                                {entry.stageNumber}
                              </span>
                              <span className="text-ink-muted/40" aria-hidden="true">
                                ·
                              </span>
                              <span
                                className={
                                  entry.statusKind === 'constraint'
                                    ? 'font-medium text-rose-600 dark:text-rose-300'
                                    : entry.statusKind === 'emerging'
                                      ? 'font-medium text-amber-700 dark:text-amber-300'
                                      : 'font-medium text-emerald-700 dark:text-emerald-300'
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

                        <div className="lg:col-span-6">
                          <div className="flex items-center gap-4">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.08]">
                              <div
                                className={`h-full rounded-full ${
                                  entry.statusKind === 'constraint'
                                    ? 'bg-rose-500'
                                    : entry.statusKind === 'emerging'
                                      ? 'bg-accent'
                                      : 'bg-emerald-500'
                                }`}
                                style={{ width: `${entry.percentage}%` }}
                              />
                            </div>
                            <span
                              dir="ltr"
                              className="w-11 text-end font-mono text-xs font-semibold tabular-nums text-ink"
                            >
                              {entry.percentage}%
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-6 text-ink-secondary">
                            {entry.insight}
                          </p>
                        </div>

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
                            className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA]"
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
                            <span className="text-ink-muted/40" aria-hidden="true">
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
              </div>
            ) : null}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
