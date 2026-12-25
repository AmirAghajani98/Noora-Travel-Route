'use client';

import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Check } from 'lucide-react';
import Link from 'next/link';
import { GROWTH_NODES } from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';
import FaqAccordion from '@/components/site/FaqAccordion';
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from '@/components/site/MotionReveal';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import SubpageHeader from '@/components/site/SubpageHeader';
import {
  getGrowthNodeCopy,
  getLocalizedEngagementSteps,
  getLocalizedServiceDetails,
  getLocalizedServicesFaq,
  UI_COPY,
} from '@/lib/i18n';

export default function ServicesPageClient() {
  const { lang, isRtl } = useSitePreferences();
  const nav = UI_COPY[lang].nav;
  const copy = UI_COPY[lang].subpages.servicesPage;
  const serviceDetails = getLocalizedServiceDetails(lang);
  const engagementSteps = getLocalizedEngagementSteps(lang);
  const servicesFaq = getLocalizedServicesFaq(lang);
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;
  const InspectArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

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
            { label: nav.services },
          ]}
          aside={
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <Link
                href="/diagnostic"
                className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
              >
                <span>{copy.ctaPrimary}</span>
                <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="btn-secondary-noora inline-flex min-h-11 items-center px-4 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
              >
                {copy.ctaSecondary}
              </Link>
            </div>
          }
        />

        {/* Quick Stage Index Strip */}
        <section
          aria-label={copy.quickIndexAria}
          className="border-b border-hairline bg-canvas-alt transition-colors duration-200"
        >
          <MotionReveal
            immediate
            delay={0.06}
            y={6}
            duration={0.32}
            className="mx-auto max-w-7xl px-4 py-4 sm:px-8 lg:px-12"
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs">
              {GROWTH_NODES.map((node) => {
                const nodeCopy = getGrowthNodeCopy(node.id, lang);
                return (
                  <a
                    key={node.id}
                    href={`#stage-${node.id}`}
                    className="inline-flex items-center gap-1.5 py-1 font-medium text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
                  >
                    <span dir="ltr" className="font-mono tabular-nums text-ink-muted">
                      {node.stageNumber}
                    </span>
                    <span>{nodeCopy.label}</span>
                  </a>
                );
              })}
            </div>
          </MotionReveal>
        </section>

        {/* Detailed 7-Stage Service Architecture */}
        <section
          aria-labelledby="all-services-heading"
          className="bg-canvas py-16 transition-colors duration-200 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <h2 id="all-services-heading" className="sr-only">
              {copy.srAllServices}
            </h2>

            <ol className="divide-y divide-hairline border-y border-hairline">
              {GROWTH_NODES.map((node, idx) => {
                const detail = serviceDetails[node.id];
                const nodeCopy = getGrowthNodeCopy(node.id, lang);

                return (
                  <MotionReveal
                    key={node.id}
                    as="li"
                    id={`stage-${node.id}`}
                    immediate={idx === 0}
                    delay={idx === 0 ? 0.08 : 0}
                    y={10}
                    className="scroll-mt-24 grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:gap-12"
                  >
                    {/* Stage Identity Column */}
                    <div className="lg:col-span-4">
                      <div className="flex items-center gap-3.5">
                        <StageVisualIcon nodeId={node.id} size="lg" />
                        <div>
                          <div className="flex items-center gap-2 text-xs text-ink-muted">
                            <span dir="ltr" className="font-mono font-medium tabular-nums">
                              {node.stageNumber} / 07
                            </span>
                            <span className="text-ink-muted/75" aria-hidden="true">
                              ·
                            </span>
                            <span>
                              {copy.timelinePrefix} {detail.timeline}
                            </span>
                          </div>
                          <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                            {nodeCopy.label}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-4 text-xs leading-6 text-ink-muted">
                        <span className="font-medium text-ink-secondary">
                          {copy.idealForPrefix}{' '}
                        </span>
                        {detail.idealFor}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span>{copy.directConnectPrefix}</span>
                        {node.relatedNodes.map((relId, relIdx) => (
                          <span key={relId} className="inline-flex items-center gap-2">
                            <a
                              href={`#stage-${relId}`}
                              className="text-ink-secondary transition-colors duration-150 hover:text-ink"
                            >
                              {getGrowthNodeCopy(relId, lang).label}
                            </a>
                            {relIdx < node.relatedNodes.length - 1 && (
                              <span className="text-ink-muted/75" aria-hidden="true">
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Detail & Deliverables Column */}
                    <div className="lg:col-span-8">
                      <p className="font-display text-lg font-semibold leading-snug text-ink sm:text-xl [text-wrap:balance]">
                        {nodeCopy.headline}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-ink-secondary">
                        {nodeCopy.capabilityDetail} {nodeCopy.concept}
                      </p>

                      <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-hairline pt-5 sm:grid-cols-3 sm:gap-5">
                        {detail.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs leading-6 text-ink-secondary"
                          >
                            <Check
                              className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 flex flex-wrap items-center gap-5">
                        <Link
                          href={`/contact?topic=${encodeURIComponent(node.id)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
                        >
                          <span>
                            {isRtl
                              ? `${copy.requestStagePrefix} «${nodeCopy.label}»`
                              : `${copy.requestStagePrefix} ${nodeCopy.label}`}
                          </span>
                          <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>

                        <Link
                          href={`/?stage=${encodeURIComponent(node.id)}#journey`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
                        >
                          <span>{copy.inspectIn3D}</span>
                          <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </MotionReveal>
                );
              })}
            </ol>
          </div>
        </section>

        {/* 4-Step Engagement Process */}
        <section
          aria-labelledby="engagement-heading"
          className="border-t border-hairline bg-canvas-alt py-20 transition-colors duration-200 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <MotionReveal className="max-w-2xl">
              <p className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                <span>{copy.engagementKicker}</span>
                <span className="text-ink-muted/75" aria-hidden="true">
                  ·
                </span>
                <span className="text-ink-muted">{copy.engagementKickerSub}</span>
              </p>
              <h2
                id="engagement-heading"
                className="mt-3 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]"
              >
                {copy.engagementHeading}
              </h2>
            </MotionReveal>

            <MotionStagger
              as="ol"
              stagger={0.07}
              className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {engagementSteps.map((step) => (
                <MotionStaggerItem
                  key={step.index}
                  as="li"
                  className="soft-dark-card flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                      <span dir="ltr" className="font-mono font-medium tabular-nums">
                        {step.index}
                      </span>
                      <span>{step.duration}</span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-ink-secondary">
                      {step.description}
                    </p>
                  </div>
                </MotionStaggerItem>
              ))}
            </MotionStagger>
          </div>
        </section>

        {/* Executive FAQ Section */}
        <section
          aria-labelledby="services-faq-heading"
          className="border-t border-hairline bg-canvas py-20 transition-colors duration-200 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
              <MotionReveal className="lg:col-span-5">
                <p className="text-xs font-medium text-ink-secondary">{copy.faqKicker}</p>
                <h2
                  id="services-faq-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]"
                >
                  {copy.faqHeading}
                </h2>
                <p className="mt-4 text-sm leading-7 text-ink-secondary">
                  {copy.faqDesc}
                </p>
                <Link
                  href="/contact"
                  className="btn-secondary-noora mt-6 inline-flex min-h-10 items-center gap-2 px-5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
                >
                  <span>{copy.faqBtn}</span>
                  <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </MotionReveal>

              <MotionReveal delay={0.08} className="lg:col-span-7">
                <FaqAccordion items={servicesFaq} />
              </MotionReveal>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
