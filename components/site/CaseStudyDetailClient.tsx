'use client';

import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Check, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { GROWTH_NODE_MAP } from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';
import CaseStudyBeforeAfter from '@/components/site/CaseStudyBeforeAfter';
import CaseStudyChapters from '@/components/site/CaseStudyChapters';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import SubpageHeader from '@/components/site/SubpageHeader';
import {
  getGrowthNodeCopy,
  getLocalizedCaseStudies,
  UI_COPY,
} from '@/lib/i18n';

interface CaseStudyDetailClientProps {
  slug: string;
}

export default function CaseStudyDetailClient({ slug }: CaseStudyDetailClientProps) {
  const { lang, isRtl } = useSitePreferences();
  const nav = UI_COPY[lang].nav;
  const detailCopy = UI_COPY[lang].subpages.caseStudyDetail;
  const studies = getLocalizedCaseStudies(lang);

  const currentIdx = studies.findIndex((item) => item.slug === slug);
  const study = studies[currentIdx >= 0 ? currentIdx : 0];
  const prevStudy = studies[(currentIdx - 1 + studies.length) % studies.length];
  const nextStudy = studies[(currentIdx + 1) % studies.length];
  const primaryStageId = study.linkedStages[0];

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const InspectArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  return (
    <main>
      <SubpageHeader
        kicker={study.categoryLabel}
        kickerSub={
          study.urlLabel
            ? `${study.industry} · ${study.urlLabel}`
            : `${study.industry} · ${study.year} · ${detailCopy.durationPrefix} ${study.duration}`
        }
        title={study.title}
        description={study.summary}
        breadcrumbs={[
          { label: nav.home, href: '/' },
          { label: nav.portfolio, href: '/portfolio' },
          { label: study.client },
        ]}
        aside={
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <Link
              href={`/contact?topic=${encodeURIComponent(primaryStageId)}`}
              className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
            >
              <span>{detailCopy.startSimilar}</span>
              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {study.url && (
              <a
                href={study.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary-noora inline-flex min-h-11 items-center gap-1.5 px-4 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
              >
                <span>{lang === 'en' ? 'Visit Live Site' : 'مشاهدهٔ وب‌سایت'}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <Link
              href="/portfolio"
              className="btn-secondary-noora inline-flex min-h-11 items-center gap-1.5 px-4 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
            >
              <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{detailCopy.allProjects}</span>
            </Link>
          </div>
        }
      />

      {/* Hero Visual + Full-Width Quantified Impact Strip */}
      <section className="bg-canvas py-12 transition-colors duration-200 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <MotionReveal immediate delay={0.06} y={10} duration={0.4}>
            <CaseStudyMedia
              src={study.image}
              alt={study.imageAlt}
              title={study.title}
              aspectClass="aspect-[16/10] max-h-[680px]"
              objectPosition="top"
              sizes="(max-width: 1280px) 100vw, 1200px"
              priority
            />
          </MotionReveal>

          <MotionStagger
            as="dl"
            stagger={0.06}
            className="mt-10 grid grid-cols-1 divide-y divide-hairline border-y border-hairline md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse"
          >
            {study.metrics.map((metric) => (
              <MotionStaggerItem
                key={metric.label}
                className="py-6 md:px-7 md:first:ps-0 md:last:pe-0"
              >
                <dd
                  dir="ltr"
                  className="font-mono text-2xl font-semibold tabular-nums text-ink sm:text-3xl text-start"
                >
                  {metric.value}
                </dd>
                <dt className="mt-2 text-sm font-medium text-ink-secondary">{metric.label}</dt>
                <p className="mt-1 text-xs leading-6 text-ink-muted">{metric.context}</p>
              </MotionStaggerItem>
            ))}
          </MotionStagger>

          <MotionReveal delay={0.08}>
            <CaseStudyBeforeAfter items={study.beforeAfter} client={study.client} />
          </MotionReveal>
        </div>
      </section>

      {/* Deep Editorial Narrative + Deliverables & Linked Stages */}
      <section className="bg-canvas pb-20 pt-4 transition-colors duration-200 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Editorial Narrative Column with Smooth Chapter Swapping */}
            <MotionReveal className="lg:col-span-7">
              <CaseStudyChapters
                challenge={study.challenge}
                architecture={study.architecture}
                outcome={study.outcome}
              />
            </MotionReveal>

            {/* Technical Context, Deliverables & Client Quote */}
            <aside className="space-y-10 lg:col-span-5">
              <MotionReveal delay={0.04} className="soft-dark-panel p-6 sm:p-7">
                <h3 className="font-display text-base font-semibold text-ink">
                  {detailCopy.deliverablesTitle}
                </h3>
                <ul className="mt-5 space-y-3.5 text-sm text-ink-secondary">
                  {study.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-ink-muted"
                        aria-hidden="true"
                      />
                      <span className="leading-7">{item}</span>
                    </li>
                  ))}
                </ul>
              </MotionReveal>

              <MotionReveal delay={0.06} className="border-t border-hairline pt-7">
                <h3 className="text-xs font-medium text-ink-muted">
                  {detailCopy.activeStagesTitle}
                </h3>
                <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
                  {study.linkedStages.map((stageId) => {
                    const node = GROWTH_NODE_MAP[stageId];
                    const nodeCopy = getGrowthNodeCopy(stageId, lang);
                    return (
                      <li
                        key={stageId}
                        className="flex items-center justify-between gap-4 py-4"
                      >
                        <Link
                          href={`/services#stage-${node.id}`}
                          className="flex min-w-0 items-center gap-3 transition-colors duration-150 hover:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF]"
                        >
                          <StageVisualIcon nodeId={node.id} size="sm" />
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-sm font-medium text-ink">
                              {nodeCopy.label}
                            </span>
                            <span
                              dir="ltr"
                              className="font-mono text-xs tabular-nums text-ink-muted"
                            >
                              {node.stageNumber}
                            </span>
                          </div>
                        </Link>

                        <Link
                          href={`/?stage=${encodeURIComponent(node.id)}#journey`}
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
                        >
                          <span>{detailCopy.inspectIn3D}</span>
                          <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </MotionReveal>

              {study.quote && (
                <MotionReveal as="figure" delay={0.06} className="border-y border-hairline py-7">
                  <blockquote className="text-sm leading-8 text-ink">
                    {isRtl ? `«${study.quote.text}»` : `“${study.quote.text}”`}
                  </blockquote>
                  <figcaption className="mt-4 text-xs text-ink-muted">
                    <span className="font-semibold text-ink-secondary">{study.quote.author}</span>
                    <span className="mx-2 text-ink-muted/40" aria-hidden="true">
                      ·
                    </span>
                    <span>{study.quote.role}</span>
                  </figcaption>
                </MotionReveal>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* Balanced Prev / Next Case Study Navigation */}
      <section
        aria-label={detailCopy.navAria}
        className="border-t border-hairline bg-canvas-alt py-14 transition-colors duration-200 sm:py-16"
      >
        <MotionReveal className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
            <Link
              href={`/portfolio/${prevStudy.slug}`}
              className="group flex flex-col justify-between gap-3 py-5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] md:py-2 md:pe-10"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors group-hover:text-ink-secondary">
                <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{detailCopy.prevProject}</span>
              </span>
              <span className="font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-ink-secondary sm:text-xl">
                {prevStudy.title}
              </span>
              <span className="text-xs text-ink-muted">
                {prevStudy.categoryLabel} · {prevStudy.headlineMetric}
              </span>
            </Link>

            <Link
              href={`/portfolio/${nextStudy.slug}`}
              className="group flex flex-col justify-between gap-3 py-5 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] md:items-end md:py-2 md:ps-10 md:text-end"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors group-hover:text-ink-secondary">
                <span>{detailCopy.nextProject}</span>
                <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-ink-secondary sm:text-xl">
                {nextStudy.title}
              </span>
              <span className="text-xs text-ink-muted">
                {nextStudy.categoryLabel} · {nextStudy.headlineMetric}
              </span>
            </Link>
          </div>
        </MotionReveal>
      </section>
    </main>
  );
}
