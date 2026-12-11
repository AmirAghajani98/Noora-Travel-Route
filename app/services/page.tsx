import { ArrowLeft, Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
} from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';
import FaqAccordion from '@/components/site/FaqAccordion';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import SubpageHeader from '@/components/site/SubpageHeader';
import {
  ENGAGEMENT_STEPS,
  SERVICE_STAGE_DETAILS,
  SERVICES_FAQ,
} from '@/lib/site-data';

export const metadata: Metadata = {
  title: 'خدمات و معماری هفت‌مرحله‌ای رشد | NOORATEAM',
  description:
    'تشریح کامل هفت ایستگاه خدمات نوراتیم از زیرساخت و حضور برند تا تبدیل، بهینه‌سازی، مقیاس‌پذیری و هوشمندی داده‌محور همراه با مدل اجرایی همکاری.',
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker="خدمات نوراتیم"
          kickerSub="معماری هفت ایستگاه متصل رشد"
          title="هر خدمت قطعه‌ای از یک سیستم واحد است، نه پروژه‌ای جداافتاده."
          description="از تثبیت زیرساخت و هویت برند تا مهندسی قیف تبدیل و یکپارچه‌سازی داده؛ می‌توانید همکاری را دقیقاً از مهم‌ترین گلوگاه فعلی سازمان خود آغاز کنید."
          breadcrumbs={[
            { label: 'صفحه نخست', href: '/' },
            { label: 'خدمات' },
          ]}
          aside={
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <Link
                href="/contact"
                className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                <span>درخواست ارزیابی رایگان</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="btn-secondary-noora inline-flex min-h-11 items-center px-4 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                مشاهدهٔ نمونه‌کارها
              </Link>
            </div>
          }
        />

        {/* Quick Stage Index Strip */}
        <section
          aria-label="فهرست سریع ایستگاه‌های خدمات"
          className="border-b border-white/[0.08] bg-[#0A1022]"
        >
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs">
              {GROWTH_NODES.map((node) => (
                <a
                  key={node.id}
                  href={`#stage-${node.id}`}
                  className="inline-flex items-center gap-1.5 py-1 text-[#94A3B8] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
                >
                  <span dir="ltr" className="font-mono tabular-nums text-[#64748B]">
                    {node.stageNumber}
                  </span>
                  <span>{node.faName}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Detailed 7-Stage Service Architecture */}
        <section aria-labelledby="all-services-heading" className="bg-[#070B18] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <h2 id="all-services-heading" className="sr-only">
              جزئیات هفت ایستگاه خدمات نوراتیم
            </h2>

            <ol className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {GROWTH_NODES.map((node) => {
                const detail = SERVICE_STAGE_DETAILS[node.id];
                const topic = `${node.stageNumber} / ${node.faName}`;

                return (
                  <li
                    key={node.id}
                    id={`stage-${node.id}`}
                    className="scroll-mt-24 grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:gap-12"
                  >
                    {/* Right Stage Identity Column */}
                    <div className="lg:col-span-4">
                      <div className="flex items-center gap-3.5">
                        <StageVisualIcon nodeId={node.id} size="lg" />
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                            <span dir="ltr" className="font-mono font-medium tabular-nums">
                              {node.stageNumber} / 07
                            </span>
                            <span className="text-white/25" aria-hidden="true">
                              ·
                            </span>
                            <span>بازهٔ معمول: {detail.timeline}</span>
                          </div>
                          <h3 className="mt-1 font-display text-xl font-semibold text-[#F8FAFC]">
                            {node.faName}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-4 text-xs leading-6 text-[#94A3B8]">
                        <span className="font-medium text-[#CBD5E1]">مناسب برای: </span>
                        {detail.idealFor}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                        <span>اتصال مستقیم به:</span>
                        {node.relatedNodes.map((relId, idx) => (
                          <span key={relId} className="inline-flex items-center gap-2">
                            <a
                              href={`#stage-${relId}`}
                              className="text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC]"
                            >
                              {GROWTH_NODE_MAP[relId].faName}
                            </a>
                            {idx < node.relatedNodes.length - 1 && (
                              <span className="text-white/20" aria-hidden="true">
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Left Detail & Deliverables Column */}
                    <div className="lg:col-span-8">
                      <p className="font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl [text-wrap:balance]">
                        {node.headline}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-[#B8C4D8]">
                        {node.capabilityDetail} {node.concept}
                      </p>

                      <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-3 sm:gap-5">
                        {detail.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-xs leading-6 text-[#CBD5E1]">
                            <Check
                              className="mt-1 h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6">
                        <Link
                          href={`/contact?topic=${encodeURIComponent(topic)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F8FAFC] transition-colors duration-150 hover:text-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
                        >
                          <span>درخواست مشاوره برای ایستگاه «{node.faName}»</span>
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* 4-Step Engagement Process */}
        <section
          aria-labelledby="engagement-heading"
          className="border-t border-white/[0.08] bg-[#0A1022] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
                <span>فرآیند همکاری</span>
                <span className="text-white/25" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#94A3B8]">چهار گام شفاف از تشخیص تا نتیجه</span>
              </p>
              <h2
                id="engagement-heading"
                className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]"
              >
                همکاری ساختارمند، با فازبندی روشن و خروجی قابل اندازه‌گیری.
              </h2>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ENGAGEMENT_STEPS.map((step) => (
                <li
                  key={step.index}
                  className="soft-dark-card flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                      <span dir="ltr" className="font-mono font-medium tabular-nums">
                        {step.index}
                      </span>
                      <span>{step.duration}</span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-[#F8FAFC]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-[#B8C4D8]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Executive FAQ Section */}
        <section
          aria-labelledby="services-faq-heading"
          className="border-t border-white/[0.08] bg-[#070B18] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#CBD5E1]">پرسش‌های متداول</p>
                <h2
                  id="services-faq-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]"
                >
                  پاسخ به پرسش‌های کلیدی پیش از شروع همکاری.
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#B8C4D8]">
                  اگر پرسش مشخصی دربارهٔ شرایط سازمان خود دارید، مستقیم در صفحهٔ تماس با ما مطرح
                  کنید تا تیم استراتژی پاسخ دقیق ارائه دهد.
                </p>
                <Link
                  href="/contact"
                  className="btn-secondary-noora mt-6 inline-flex min-h-10 items-center gap-2 px-5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
                >
                  <span>پرسش مستقیم از تیم</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <FaqAccordion items={SERVICES_FAQ} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
