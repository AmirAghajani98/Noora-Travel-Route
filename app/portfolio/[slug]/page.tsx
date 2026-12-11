import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GROWTH_NODE_MAP } from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import SubpageHeader from '@/components/site/SubpageHeader';
import { CASE_STUDIES, getCaseStudyBySlug } from '@/lib/site-data';

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    return { title: 'پروژه یافت نشد | NOORATEAM' };
  }
  return {
    title: `${study.title} | NOORATEAM`,
    description: study.summary,
  };
}

export default async function CaseStudyDetailPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);

  if (!study) {
    notFound();
  }

  const currentIdx = CASE_STUDIES.findIndex((item) => item.slug === study.slug);
  const nextStudy = CASE_STUDIES[(currentIdx + 1) % CASE_STUDIES.length];
  const primaryStage = GROWTH_NODE_MAP[study.linkedStages[0]];
  const consultTopic = `${primaryStage.stageNumber} / ${primaryStage.faName}`;

  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker={study.categoryLabel}
          kickerSub={`${study.industry} · ${study.year} · مدت اجرا: ${study.duration}`}
          title={study.title}
          description={study.summary}
          breadcrumbs={[
            { label: 'صفحه نخست', href: '/' },
            { label: 'نمونه‌کارها', href: '/portfolio' },
            { label: study.client },
          ]}
          aside={
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <Link
                href={`/contact?topic=${encodeURIComponent(consultTopic)}`}
                className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                <span>شروع پروژهٔ مشابه</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="btn-secondary-noora inline-flex min-h-11 items-center gap-1.5 px-4 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>همه پروژه‌ها</span>
              </Link>
            </div>
          }
        />

        {/* Hero Visual + Full-Width Quantified Impact Strip */}
        <section className="bg-[#070B18] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <CaseStudyMedia
              src={study.image}
              alt={study.imageAlt}
              title={study.title}
              aspectClass="aspect-[16/9] max-h-[540px]"
              sizes="(max-width: 1280px) 100vw, 1200px"
              priority
            />

            <dl className="mt-10 grid grid-cols-1 divide-y divide-white/[0.08] border-y border-white/[0.08] md:grid-cols-3 md:divide-x md:divide-x-reverse md:divide-y-0">
              {study.metrics.map((metric) => (
                <div key={metric.label} className="py-6 md:px-7 md:first:pr-0 md:last:pl-0">
                  <dd
                    dir="ltr"
                    className="font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC] sm:text-3xl text-right"
                  >
                    {metric.value}
                  </dd>
                  <dt className="mt-2 text-sm font-medium text-[#CBD5E1]">{metric.label}</dt>
                  <p className="mt-1 text-xs leading-6 text-[#94A3B8]">{metric.context}</p>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Deep Editorial Narrative + Deliverables & Linked Stages */}
        <section className="bg-[#070B18] pb-20 pt-4 sm:pb-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Right Editorial Narrative Column */}
              <div className="space-y-12 lg:col-span-7">
                <div>
                  <p className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]">
                    01 · وضعیت پیشین
                  </p>
                  <h2 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                    چالش اصلی سازمان
                  </h2>
                  <p className="mt-4 text-sm leading-8 text-[#B8C4D8] sm:text-[15px]">
                    {study.challenge}
                  </p>
                </div>

                <div className="border-t border-white/[0.08] pt-10">
                  <p className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]">
                    02 · طراحی و اجرا
                  </p>
                  <h2 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                    معماری راهکار نوراتیم
                  </h2>
                  <p className="mt-4 text-sm leading-8 text-[#B8C4D8] sm:text-[15px]">
                    {study.architecture}
                  </p>
                </div>

                <div className="border-t border-white/[0.08] pt-10">
                  <p className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]">
                    03 · دستاورد تجاری
                  </p>
                  <h2 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                    نتیجه و اثر پایدار
                  </h2>
                  <p className="mt-4 text-sm leading-8 text-[#B8C4D8] sm:text-[15px]">
                    {study.outcome}
                  </p>
                </div>
              </div>

              {/* Left Technical Context, Deliverables & Client Quote */}
              <aside className="space-y-10 lg:col-span-5">
                <div className="soft-dark-panel p-6 sm:p-7">
                  <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                    خروجی‌های تحویلی پروژه
                  </h3>
                  <ul className="mt-5 space-y-3.5 text-sm text-[#B8C4D8]">
                    {study.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#94A3B8]"
                          aria-hidden="true"
                        />
                        <span className="leading-7">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/[0.08] pt-7">
                  <h3 className="text-xs font-medium text-[#94A3B8]">
                    ایستگاه‌های فعال‌شده در این پروژه
                  </h3>
                  <ul className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                    {study.linkedStages.map((stageId) => {
                      const node = GROWTH_NODE_MAP[stageId];
                      return (
                        <li key={stageId}>
                          <Link
                            href={`/services#stage-${node.id}`}
                            className="flex items-center justify-between gap-4 py-4 transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <StageVisualIcon nodeId={node.id} size="sm" />
                              <div className="min-w-0">
                                <span className="text-sm font-medium text-[#F8FAFC]">
                                  {node.faName}
                                </span>
                                <span className="mr-2 font-mono text-xs tabular-nums text-[#94A3B8]">
                                  {node.stageNumber}
                                </span>
                              </div>
                            </div>
                            <ArrowLeft className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <figure className="border-y border-white/[0.08] py-7">
                  <blockquote className="text-sm leading-8 text-[#F8FAFC]">
                    «{study.quote.text}»
                  </blockquote>
                  <figcaption className="mt-4 text-xs text-[#94A3B8]">
                    <span className="font-semibold text-[#CBD5E1]">{study.quote.author}</span>
                    <span className="mx-2 text-white/25" aria-hidden="true">
                      ·
                    </span>
                    <span>{study.quote.role}</span>
                  </figcaption>
                </figure>
              </aside>
            </div>
          </div>
        </section>

        {/* Next Case Study Editorial Footer */}
        <section className="border-t border-white/[0.08] bg-[#0A1022] py-16">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-8 lg:flex-row lg:items-center lg:px-12">
            <div>
              <p className="text-xs text-[#94A3B8]">پروژهٔ بعدی</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                {nextStudy.title}
              </h2>
              <p className="mt-1.5 text-xs text-[#94A3B8]">
                {nextStudy.categoryLabel} · {nextStudy.headlineMetric}
              </p>
            </div>
            <Link
              href={`/portfolio/${nextStudy.slug}`}
              className="btn-secondary-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0"
            >
              <span>مشاهدهٔ مطالعهٔ موردی</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
