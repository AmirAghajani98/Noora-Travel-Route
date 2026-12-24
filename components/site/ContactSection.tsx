'use client';

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import { EDITORIAL_EASE } from '@/components/site/MotionReveal';
import {
  useSitePreferences,
  type SiteLang,
} from '@/components/site/SitePreferencesProvider';
import {
  clearDiagnosticHandoff,
  formatSignedDelta,
  loadDiagnosticHandoff,
  type DiagnosticBriefHandoff,
} from '@/lib/diagnostic-data';
import { getGrowthNodeCopy, UI_COPY } from '@/lib/i18n';

type FocusPillarId = 'full' | GrowthNodeId;

interface FormValues {
  name: string;
  email: string;
  company: string;
  focusPillar: FocusPillarId | null;
  message: string | null;
}

type FieldKey = 'name' | 'email' | 'message';
type FieldErrorCode =
  | 'nameRequired'
  | 'nameShort'
  | 'emailRequired'
  | 'emailInvalid'
  | 'msgRequired'
  | 'msgShort';
type FieldErrors = Partial<Record<FieldKey, FieldErrorCode>>;

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  company: '',
  focusPillar: null,
  message: null,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const handoffListeners = new Set<() => void>();
let cachedHandoffRaw: string | null | undefined;
let cachedHandoffObj: DiagnosticBriefHandoff | null = null;

function notifyHandoffListeners() {
  cachedHandoffRaw = undefined;
  handoffListeners.forEach((fn) => fn());
}

function subscribeHandoff(listener: () => void) {
  handoffListeners.add(listener);
  return () => {
    handoffListeners.delete(listener);
  };
}

function getHandoffSnapshot(): DiagnosticBriefHandoff | null {
  try {
    const raw = window.sessionStorage.getItem('noorateam:diagnostic-handoff');
    if (raw === cachedHandoffRaw) return cachedHandoffObj;
    cachedHandoffRaw = raw;
    cachedHandoffObj = loadDiagnosticHandoff();
    return cachedHandoffObj;
  } catch {
    return null;
  }
}

const getServerHandoff = (): DiagnosticBriefHandoff | null => null;

function validateFieldCode(field: FieldKey, rawValue: string): FieldErrorCode | undefined {
  const value = rawValue.trim();
  if (field === 'name') {
    if (!value) return 'nameRequired';
    if (value.length < 2) return 'nameShort';
  }
  if (field === 'email') {
    if (!value) return 'emailRequired';
    if (!EMAIL_PATTERN.test(value)) return 'emailInvalid';
  }
  if (field === 'message') {
    if (!value) return 'msgRequired';
    if (value.length < 15) return 'msgShort';
  }
  return undefined;
}

function getErrorText(code: FieldErrorCode | undefined, lang: SiteLang): string | undefined {
  if (!code) return undefined;
  const c = UI_COPY[lang].contact;
  switch (code) {
    case 'nameRequired':
      return c.errNameRequired;
    case 'nameShort':
      return c.errNameShort;
    case 'emailRequired':
      return c.errEmailRequired;
    case 'emailInvalid':
      return c.errEmailInvalid;
    case 'msgRequired':
      return c.errMsgRequired;
    case 'msgShort':
      return c.errMsgShort;
  }
}

function resolvePillarId(raw?: string): FocusPillarId | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim();
  if (!normalized) return undefined;
  if (
    normalized === 'full' ||
    normalized === UI_COPY.fa.contact.fullSystemOption ||
    normalized === UI_COPY.en.contact.fullSystemOption
  ) {
    return 'full';
  }
  for (const node of GROWTH_NODES) {
    const faLabel = `${node.stageNumber} / ${node.faName}`;
    const enLabel = `${node.stageNumber} / ${getGrowthNodeCopy(node.id, 'en').label}`;
    if (
      normalized === node.id ||
      normalized === faLabel ||
      normalized === enLabel ||
      normalized === node.faName
    ) {
      return node.id;
    }
  }
  return undefined;
}

function getPillarDisplayLabel(pillar: FocusPillarId, lang: SiteLang): string {
  if (pillar === 'full') return UI_COPY[lang].contact.fullSystemOption;
  const node = GROWTH_NODE_MAP[pillar];
  const nodeCopy = getGrowthNodeCopy(pillar, lang);
  return `${node.stageNumber} / ${nodeCopy.label}`;
}

interface ContactSectionProps {
  initialTopic?: string;
  embedded?: boolean;
}

export default function ContactSection({
  initialTopic,
  embedded = true,
}: ContactSectionProps = {}) {
  const { lang, isRtl } = useSitePreferences();
  const copy = UI_COPY[lang].contact;
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  const validInitialPillar = resolvePillarId(initialTopic);
  const handoff = useSyncExternalStore(
    subscribeHandoff,
    getHandoffSnapshot,
    getServerHandoff,
  );

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [preselectedNotice, setPreselectedNotice] = useState<FocusPillarId | null>(
    validInitialPillar ?? null,
  );
  const [submittedRefCode, setSubmittedRefCode] = useState<string | null>(null);
  const [submittedSnapshot, setSubmittedSnapshot] = useState<{
    name: string;
    email: string;
    company: string;
    focusPillar: FocusPillarId;
    message: string;
    readiness?: number;
    benchmarkProfileLabel?: string;
    overallDeltaFromMedian?: number;
  } | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [sharedReceipt, setSharedReceipt] = useState(false);

  const prefersReduced = useReducedMotion();
  const shouldAnimateEntrance = !embedded && !prefersReduced;

  const effectivePillar: FocusPillarId =
    values.focusPillar ?? validInitialPillar ?? handoff?.primaryStageId ?? 'full';
  const effectiveMessage: string =
    values.message !== null ? values.message : (handoff?.generatedSummary ?? '');

  // Listen for stage consultation events dispatched by the 3D Journey or Services cards
  useEffect(() => {
    const handleSelectConsultation = (event: Event) => {
      const custom = event as CustomEvent<{ focusPillar?: string }>;
      const resolved = resolvePillarId(custom.detail?.focusPillar);
      if (!resolved) return;

      setSubmittedRefCode(null);
      setSubmittedSnapshot(null);
      setValues((prev) => ({ ...prev, focusPillar: resolved }));
      setPreselectedNotice(resolved);
    };

    window.addEventListener('noorateam:select-consultation', handleSelectConsultation);
    return () =>
      window.removeEventListener('noorateam:select-consultation', handleSelectConsultation);
  }, []);

  const handleFieldChange = (field: keyof FormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (field === 'name' || field === 'email' || field === 'message') {
      if (touched[field] || errors[field]) {
        const nextErr = validateFieldCode(field, nextValue);
        setErrors((prev) => ({ ...prev, [field]: nextErr }));
      }
    }
  };

  const handleFieldBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const rawVal = field === 'message' ? effectiveMessage : values[field];
    const nextErr = validateFieldCode(field, rawVal);
    setErrors((prev) => ({ ...prev, [field]: nextErr }));
  };

  const handleClearHandoff = () => {
    clearDiagnosticHandoff();
    notifyHandoffListeners();
    if (values.message === null) {
      setValues((prev) => ({ ...prev, message: '' }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FieldErrors = {
      name: validateFieldCode('name', values.name),
      email: validateFieldCode('email', values.email),
      message: validateFieldCode('message', effectiveMessage),
    };

    setTouched({ name: true, email: true, message: true });
    setErrors(nextErrors);

    const hasError = Boolean(nextErrors.name || nextErrors.email || nextErrors.message);
    if (hasError) {
      const firstInvalidId = nextErrors.name
        ? 'contact-name'
        : nextErrors.email
          ? 'contact-email'
          : 'contact-message';
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    const randomChunk = Math.random().toString(36).slice(2, 6).toUpperCase();
    const timeChunk = (Date.now() % 46656).toString(36).toUpperCase().padStart(3, '0');
    const refCode = `NT-${randomChunk}-${timeChunk}`;

    setSubmittedSnapshot({
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      focusPillar: effectivePillar,
      message: effectiveMessage.trim(),
      readiness: handoff?.overallReadiness,
      benchmarkProfileLabel: handoff?.benchmarkProfileLabel,
      overallDeltaFromMedian: handoff?.overallDeltaFromMedian,
    });
    setSubmittedRefCode(refCode);
    setCopiedReceipt(false);
    setSharedReceipt(false);
  };

  const buildReceiptSummary = () => {
    if (!submittedSnapshot || !submittedRefCode) return '';
    const isEn = lang === 'en';
    const stationLabel = getPillarDisplayLabel(submittedSnapshot.focusPillar, lang);
    const lines = isEn
      ? [
          `NOORATEAM Consultation Request`,
          `Reference: ${submittedRefCode}`,
          `Name: ${submittedSnapshot.name}`,
          `Email: ${submittedSnapshot.email}`,
          submittedSnapshot.company ? `Organization: ${submittedSnapshot.company}` : null,
          `Priority Station: ${stationLabel}`,
          submittedSnapshot.readiness !== undefined
            ? `Diagnostic Readiness: ${submittedSnapshot.readiness}%`
            : null,
          submittedSnapshot.benchmarkProfileLabel &&
          submittedSnapshot.overallDeltaFromMedian !== undefined
            ? `Industry Benchmark: ${submittedSnapshot.benchmarkProfileLabel} (${formatSignedDelta(submittedSnapshot.overallDeltaFromMedian)} vs Peer Median)`
            : null,
          `Brief:\n${submittedSnapshot.message}`,
        ]
      : [
          `درخواست مشاوره نوراتیم`,
          `کد پیگیری: ${submittedRefCode}`,
          `نام: ${submittedSnapshot.name}`,
          `ایمیل: ${submittedSnapshot.email}`,
          submittedSnapshot.company ? `سازمان: ${submittedSnapshot.company}` : null,
          `ایستگاه اولویت‌دار: ${stationLabel}`,
          submittedSnapshot.readiness !== undefined
            ? `امتیاز آمادگی عارضه‌یابی: ${submittedSnapshot.readiness}%`
            : null,
          submittedSnapshot.benchmarkProfileLabel &&
          submittedSnapshot.overallDeltaFromMedian !== undefined
            ? `مرجع صنعت: ${submittedSnapshot.benchmarkProfileLabel} (${formatSignedDelta(submittedSnapshot.overallDeltaFromMedian)} نسبت به میانگین)`
            : null,
          `شرح درخواست:\n${submittedSnapshot.message}`,
        ];
    return lines.filter(Boolean).join('\n');
  };

  const handleCopyReceipt = async () => {
    const summaryText = buildReceiptSummary();
    if (!summaryText) return;

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedReceipt(true);
      window.setTimeout(() => setCopiedReceipt(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShareReceipt = async () => {
    const summaryText = buildReceiptSummary();
    if (!summaryText || !submittedRefCode) return;
    const shareTitle =
      lang === 'en'
        ? `NOORATEAM Consultation (${submittedRefCode})`
        : `درخواست مشاوره نوراتیم (${submittedRefCode})`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: summaryText });
        setSharedReceipt(true);
        window.setTimeout(() => setSharedReceipt(false), 2200);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Fall through to clipboard copy when share is unavailable/blocked
      }
    }

    try {
      await navigator.clipboard.writeText(summaryText);
      setSharedReceipt(true);
      window.setTimeout(() => setSharedReceipt(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const nameErrorText = getErrorText(errors.name, lang);
  const emailErrorText = getErrorText(errors.email, lang);
  const messageErrorText = getErrorText(errors.message, lang);
  const isSubmitted = Boolean(submittedRefCode && submittedSnapshot);

  return (
    <section
      id="contact"
      aria-labelledby={embedded ? 'contact-heading' : undefined}
      aria-label={!embedded ? copy.formAria : undefined}
      className={`relative overflow-hidden bg-canvas transition-colors duration-200 ${
        embedded ? 'py-20 sm:py-28' : 'py-14 sm:py-20'
      }`}
    >
      {embedded && (
        <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />
      )}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Context Column */}
          <m.div
            initial={shouldAnimateEntrance ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={
              shouldAnimateEntrance
                ? { duration: 0.34, delay: 0.04, ease: EDITORIAL_EASE }
                : { duration: 0 }
            }
            className="lg:col-span-5"
          >
            {embedded ? (
              <>
                <p className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                  <span>{copy.embeddedKicker}</span>
                  <span className="text-ink-muted/40" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-ink-muted">{copy.embeddedKickerSub}</span>
                </p>

                <h2
                  id="contact-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-4xl [text-wrap:balance]"
                >
                  {copy.embeddedHeading}
                </h2>

                <p className="mt-4 text-sm leading-7 text-ink-secondary sm:text-[15px]">
                  {copy.embeddedDesc}
                </p>
              </>
            ) : (
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {copy.standaloneHeading}
                </h2>
                <p className="mt-3 text-sm leading-7 text-ink-secondary">
                  {copy.standaloneDesc}
                </p>
              </div>
            )}

            <dl className="mt-8 divide-y divide-hairline border-y border-hairline text-sm">
              {!embedded && (
                <div className="py-4">
                  <dt className="text-xs font-semibold text-ink">{copy.directEmail}</dt>
                  <dd className="mt-1 font-mono text-xs leading-6 text-ink-secondary" dir="ltr">
                    hello@noorateam.ir
                  </dd>
                </div>
              )}

              <div className="py-4">
                <dt className="text-xs font-semibold text-ink">{copy.specialties}</dt>
                <dd className="mt-1 text-xs leading-6 text-ink-secondary">
                  {copy.specialtiesVal}
                </dd>
              </div>

              <div className="py-4">
                <dt className="text-xs font-semibold text-ink">{copy.engagementModel}</dt>
                <dd className="mt-1 text-xs leading-6 text-ink-secondary">
                  {copy.engagementModelVal}
                </dd>
              </div>

              <div className="py-4">
                <dt className="text-xs font-semibold text-ink">{copy.responseProcess}</dt>
                <dd className="mt-1 text-xs leading-6 text-ink-secondary">
                  {copy.responseProcessVal}
                </dd>
              </div>
            </dl>

            {/* Quiet invitation to run the 7-stage diagnostic if user hasn't yet */}
            {!handoff && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-canvas-alt px-4 py-3.5 text-xs">
                <span className="text-ink-secondary">{copy.diagnosticInviteText}</span>
                <Link
                  href="/diagnostic"
                  className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-accent whitespace-nowrap"
                >
                  <span>{copy.diagnosticInviteCta}</span>
                  <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </m.div>

          {/* Consultation Form Container */}
          <m.div
            initial={shouldAnimateEntrance ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={
              shouldAnimateEntrance
                ? { duration: 0.36, delay: 0.08, ease: EDITORIAL_EASE }
                : { duration: 0 }
            }
            className="lg:col-span-7"
          >
            <div className="soft-dark-panel p-6 sm:p-8">
              <AnimatePresence mode="wait" initial={false}>
                {isSubmitted && submittedSnapshot && submittedRefCode ? (
                  <m.div
                    key="submitted"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.2, ease: EDITORIAL_EASE }
                    }
                    className="py-4"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-hairline-strong bg-canvas-alt text-ink">
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="text-xs text-ink-muted">
                        <span>{copy.referenceCodeLabel}</span>{' '}
                        <span
                          dir="ltr"
                          className="font-mono font-semibold tabular-nums text-ink"
                        >
                          {submittedRefCode}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-ink">
                      {copy.submittedTitle}
                    </h3>

                    <p className="mt-2.5 max-w-lg text-sm leading-7 text-ink-secondary">
                      {copy.submittedThanks}{' '}
                      <span className="font-medium text-ink">{submittedSnapshot.name}</span>.{' '}
                      {copy.submittedReceived}{' '}
                      <span className="font-medium text-ink">
                        {getPillarDisplayLabel(submittedSnapshot.focusPillar, lang)}
                      </span>{' '}
                      {copy.submittedReceivedAfter}{' '}
                      <span dir="ltr" className="font-mono text-xs text-ink">
                        {submittedSnapshot.email}
                      </span>{' '}
                      {copy.submittedFollowup}
                    </p>

                    {submittedSnapshot.readiness !== undefined && (
                      <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-hairline bg-canvas-alt px-4 py-3 text-xs text-ink-secondary">
                        <span>{copy.diagnosticAttachedLabel}</span>
                        <span className="text-ink-muted/40" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono font-medium tabular-nums text-ink">
                          {copy.diagnosticReadinessPrefix} {submittedSnapshot.readiness}%
                        </span>
                        {submittedSnapshot.overallDeltaFromMedian !== undefined && (
                          <>
                            <span className="text-ink-muted/40" aria-hidden="true">
                              ·
                            </span>
                            <span className="tabular-nums text-ink">
                              <span dir="ltr" className="font-mono font-medium">
                                {formatSignedDelta(submittedSnapshot.overallDeltaFromMedian)}
                              </span>{' '}
                              <span className="text-ink-muted">{copy.diagnosticVsPeerLabel}</span>
                            </span>
                          </>
                        )}
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleCopyReceipt}
                        className="btn-secondary-noora inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-medium cursor-pointer whitespace-nowrap"
                      >
                        {copiedReceipt ? (
                          <Check className="h-3.5 w-3.5 text-[#166D43] dark:text-[#4ADE80]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedReceipt ? copy.copiedReceiptBtn : copy.copyReceiptBtn}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShareReceipt}
                        className="btn-secondary-noora inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-medium cursor-pointer whitespace-nowrap"
                      >
                        {sharedReceipt ? (
                          <Check className="h-3.5 w-3.5 text-[#166D43] dark:text-[#4ADE80]" />
                        ) : (
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {sharedReceipt
                            ? lang === 'en'
                              ? 'Shared / Copied'
                              : 'هم‌رسانی شد'
                            : lang === 'en'
                              ? 'Share Summary'
                              : 'هم‌رسانی خلاصه'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setValues(INITIAL_VALUES);
                          setErrors({});
                          setTouched({});
                          setPreselectedNotice(null);
                          setSubmittedRefCode(null);
                          setSubmittedSnapshot(null);
                          setCopiedReceipt(false);
                          setSharedReceipt(false);
                        }}
                        className="btn-secondary-noora inline-flex min-h-10 items-center px-5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] cursor-pointer whitespace-nowrap"
                      >
                        {copy.sendAnother}
                      </button>
                    </div>
                  </m.div>
                ) : (
                  <m.form
                    key="form"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.18, ease: EDITORIAL_EASE }
                    }
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {/* Diagnostic Brief Handoff Banner */}
                    <AnimatePresence initial={false}>
                      {handoff && (
                        <m.div
                          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { duration: 0.18, ease: EDITORIAL_EASE }
                          }
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/35 bg-accent/[0.07] px-3.5 py-2.5 text-xs text-ink-secondary dark:bg-accent/[0.12]"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink">
                              {copy.diagnosticAttachedLabel}
                            </span>
                            <span className="text-ink-muted/40" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-ink">
                              {copy.diagnosticReadinessPrefix} {handoff.overallReadiness}%
                            </span>
                            {handoff.overallDeltaFromMedian !== undefined && (
                              <>
                                <span className="text-ink-muted/40" aria-hidden="true">
                                  ·
                                </span>
                                <span dir="ltr" className="font-mono tabular-nums text-ink">
                                  {formatSignedDelta(handoff.overallDeltaFromMedian)}
                                </span>
                                {handoff.benchmarkProfileLabel && (
                                  <span className="text-ink-muted">
                                    ({handoff.benchmarkProfileLabel})
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleClearHandoff}
                            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer whitespace-nowrap"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.diagnosticClearBtn}</span>
                          </button>
                        </m.div>
                      )}
                    </AnimatePresence>

                    {/* Contextual stage pre-selection notice */}
                    <AnimatePresence initial={false}>
                      {preselectedNotice && (
                        <m.div
                          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { duration: 0.18, ease: EDITORIAL_EASE }
                          }
                          className="flex items-center justify-between gap-3 rounded-xl border border-hairline-strong bg-canvas-alt px-3.5 py-2.5 text-xs text-ink-secondary"
                        >
                          <span>
                            {copy.preselectedLabel}{' '}
                            <strong className="font-semibold text-ink">
                              {getPillarDisplayLabel(preselectedNotice, lang)}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setPreselectedNotice(null)}
                            aria-label={copy.dismissNoticeAria}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-muted transition-colors hover:text-ink cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </m.div>
                      )}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          {copy.nameLabel} <span className="text-ink-muted">*</span>
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          aria-invalid={Boolean(nameErrorText)}
                          aria-describedby={nameErrorText ? 'contact-name-error' : undefined}
                          value={values.name}
                          onChange={(e) => handleFieldChange('name', e.target.value)}
                          onBlur={() => handleFieldBlur('name')}
                          placeholder={copy.namePlaceholder}
                          className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65"
                        />
                        {nameErrorText && (
                          <p
                            id="contact-name-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-xs text-[#C01212] dark:text-[#F87171]"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{nameErrorText}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          {copy.emailLabel} <span className="text-ink-muted">*</span>
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          dir="ltr"
                          required
                          autoComplete="email"
                          aria-invalid={Boolean(emailErrorText)}
                          aria-describedby={emailErrorText ? 'contact-email-error' : undefined}
                          value={values.email}
                          onChange={(e) => handleFieldChange('email', e.target.value)}
                          onBlur={() => handleFieldBlur('email')}
                          placeholder="name@company.com"
                          className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-left text-sm text-ink placeholder:text-ink-muted/65"
                        />
                        {emailErrorText && (
                          <p
                            id="contact-email-error"
                            role="alert"
                            className="mt-1.5 flex items-center gap-1.5 text-xs text-[#C01212] dark:text-[#F87171]"
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{emailErrorText}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-company"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          {copy.companyLabel}
                        </label>
                        <input
                          id="contact-company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          value={values.company}
                          onChange={(e) => handleFieldChange('company', e.target.value)}
                          placeholder={copy.companyPlaceholder}
                          className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-pillar"
                          className="block text-xs font-medium text-ink-secondary"
                        >
                          {copy.pillarLabel}
                        </label>
                        <div className="relative mt-2">
                          <select
                            id="contact-pillar"
                            name="focusPillar"
                            value={effectivePillar}
                            onChange={(e) =>
                              handleFieldChange('focusPillar', e.target.value as FocusPillarId)
                            }
                            className="soft-dark-input block w-full appearance-none py-2.5 pe-10 ps-3.5 text-sm text-ink"
                          >
                            <option value="full">{copy.fullSystemOption}</option>
                            {GROWTH_NODES.map((node) => (
                              <option key={node.id} value={node.id}>
                                {node.stageNumber} / {getGrowthNodeCopy(node.id, lang).label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-ink-secondary"
                      >
                        {copy.messageLabel} <span className="text-ink-muted">*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={handoff ? 6 : 4}
                        required
                        aria-invalid={Boolean(messageErrorText)}
                        aria-describedby={messageErrorText ? 'contact-message-error' : undefined}
                        value={effectiveMessage}
                        onChange={(e) => handleFieldChange('message', e.target.value)}
                        onBlur={() => handleFieldBlur('message')}
                        placeholder={copy.messagePlaceholder}
                        className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65"
                      />
                      {messageErrorText && (
                        <p
                          id="contact-message-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-[#C01212] dark:text-[#F87171]"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{messageErrorText}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
                      <span className="text-xs text-ink-muted">
                        {copy.confidentialNote}
                      </span>
                      <button
                        type="submit"
                        className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap cursor-pointer"
                      >
                        <span>{copy.submitBtn}</span>
                        <ActionArrow className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </m.form>
                )}
              </AnimatePresence>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
