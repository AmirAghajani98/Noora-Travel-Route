'use client';

import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import Link from 'next/link';
import { MotionReveal } from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';

export default function DiagnosticCtaBanner() {
  const { lang, isRtl } = useSitePreferences();
  const isEn = lang === 'en';
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  const facts = isEn
    ? [
        { value: '07', label: 'Growth Stations' },
        { value: '~2 min', label: 'Self-Assessment' },
        { value: 'Peers', label: 'Industry Benchmarks' },
      ]
    : [
        { value: '۰۷', label: 'ایستگاه رشد' },
        { value: '۲ دقیقه', label: 'خودارزیابی سریع' },
        { value: 'مقایسه', label: 'میانگین صنعت' },
      ];

  return (
    <section
      id="diagnostic-banner"
      aria-labelledby="diagnostic-banner-heading"
      className="relative overflow-hidden bg-canvas-alt py-16 transition-colors duration-200 sm:py-20"
    >
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <MotionReveal className="soft-dark-panel p-7 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary sm:text-sm">
                <Compass className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <span>{isEn ? '7-Stage Growth Diagnostic' : 'عارضه‌یابی هفت‌مرحله‌ای رشد'}</span>
                <span className="text-ink-muted/75" aria-hidden="true">
                  ·
                </span>
                <span className="text-ink-muted">
                  {isEn ? 'Instant Brief' : 'خروجی فوری'}
                </span>
              </p>

              <h2
                id="diagnostic-banner-heading"
                className="mt-3 font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-4xl [text-wrap:balance]"
              >
                {isEn
                  ? 'Pinpoint your primary growth bottleneck in two minutes.'
                  : 'گلوگاه اصلی رشد کسب‌وکار خود را در دو دقیقه شناسایی کنید.'}
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-secondary sm:text-base sm:leading-8">
                {isEn
                  ? 'Score your organization across all seven connected stations, compare readiness against industry peers, and generate a structured brief you can copy, share, or bring directly into a consultation.'
                  : 'آمادگی سازمان را در هفت ایستگاه به‌هم‌پیوسته ارزیابی کنید، امتیاز خود را با میانگین صنعت بسنجید و خلاصه‌ای دقیق بسازید که می‌توانید آن را کپی، هم‌رسانی یا مستقیماً به فرم مشاوره منتقل کنید.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/diagnostic"
                  className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap sm:text-[15px]"
                >
                  <span>{isEn ? 'Start the Diagnostic' : 'شروع عارضه‌یابی'}</span>
                  <ActionArrow className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#contact"
                  className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap sm:text-sm"
                >
                  <span>{isEn ? 'Skip to Consultation' : 'رفتن به فرم مشاوره'}</span>
                  <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-4 border-t border-hairline pt-6 lg:col-span-5 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
              {facts.map((fact) => (
                <div key={fact.label} className="space-y-1.5">
                  <dd
                    dir="ltr"
                    className="font-mono text-xl font-semibold tabular-nums text-ink sm:text-2xl text-start"
                  >
                    {fact.value}
                  </dd>
                  <dt className="text-xs leading-5 text-ink-muted sm:text-sm">{fact.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
