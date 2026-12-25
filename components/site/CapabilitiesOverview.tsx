'use client';

import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { getGrowthNodeCopy, UI_COPY } from '@/lib/i18n';

export default function CapabilitiesOverview() {
  const [highlightedId, setHighlightedId] = useState<GrowthNodeId | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const { lang, isRtl } = useSitePreferences();

  const homeCopy = UI_COPY[lang].home;
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;
  const InspectArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleInspectNode = (nodeId: GrowthNodeId) => {
    window.dispatchEvent(
      new CustomEvent('noorateam:jump-stage', {
        detail: { nodeId },
      }),
    );
  };

  const handleConsultNode = (focusPillar: GrowthNodeId) => {
    window.dispatchEvent(
      new CustomEvent('noorateam:select-consultation', {
        detail: { focusPillar },
      }),
    );
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpRelatedCard = (targetId: GrowthNodeId) => {
    setHighlightedId(targetId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    const cardEl = document.getElementById(`service-stage-${targetId}`);
    cardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId((prev) => (prev === targetId ? null : prev));
    }, 1800);
  };

  const primaryNodes = GROWTH_NODES.slice(0, 6);
  const capstoneNode = GROWTH_NODES[6];
  const capstoneCopy = getGrowthNodeCopy(capstoneNode.id, lang);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-canvas py-20 transition-colors duration-200 sm:py-28"
    >
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
              <span>{homeCopy.servicesKicker}</span>
              <span className="text-ink-muted/75" aria-hidden="true">
                ·
              </span>
              <span className="text-ink-muted">{homeCopy.servicesKickerSub}</span>
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-4xl [text-wrap:balance]"
            >
              {homeCopy.servicesHeading}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm leading-7 text-ink-secondary sm:text-[15px]">
              {homeCopy.servicesIntro}
            </p>
            <Link
              href="/services"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:text-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
            >
              <span>{homeCopy.servicesFullLink}</span>
              <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Stages 01–06: Calm Unified 3-Column Grid */}
        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {primaryNodes.map((node) => {
            const isHighlighted = highlightedId === node.id;
            const nodeCopy = getGrowthNodeCopy(node.id, lang);

            return (
              <li
                key={node.id}
                id={`service-stage-${node.id}`}
                className={`soft-dark-card group flex flex-col justify-between p-6 sm:p-7 ${
                  isHighlighted
                    ? 'ring-2 ring-[#1D40B5]/70 border-[#1D40B5]/50 dark:ring-[#6B8EFF]/70 dark:border-[#6B8EFF]/50'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <StageVisualIcon nodeId={node.id} size="md" />
                      <div className="flex items-center gap-1.5 text-sm min-w-0">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-medium tabular-nums text-ink-muted"
                        >
                          {node.stageNumber}
                        </span>
                        <span className="text-ink-muted/75" aria-hidden="true">
                          ·
                        </span>
                        <span className="truncate font-semibold text-ink">
                          {nodeCopy.label}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInspectNode(node.id)}
                      aria-label={`${homeCopy.viewInPathAria}: ${nodeCopy.label}`}
                      className="inline-flex min-h-9 items-center gap-1 px-1.5 py-1 text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{homeCopy.inPath}</span>
                      <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-ink [text-wrap:balance]">
                    {nodeCopy.headline}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-ink-secondary">
                    {nodeCopy.capabilityDetail}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 text-ink-muted">
                    <span>{homeCopy.connectedTo}</span>
                    {node.relatedNodes.map((relId, relIndex) => {
                      const relCopy = getGrowthNodeCopy(relId, lang);
                      return (
                        <span key={relId} className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleJumpRelatedCard(relId)}
                            className="text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] cursor-pointer"
                          >
                            {relCopy.label}
                          </button>
                          {relIndex < node.relatedNodes.length - 1 && (
                            <span className="text-ink-muted/75" aria-hidden="true">
                              ·
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleConsultNode(node.id)}
                    className="inline-flex items-center gap-1 font-medium text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap cursor-pointer"
                  >
                    <span>{homeCopy.consult}</span>
                    <ActionArrow className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}

          {/* Stage 07: Two-Column Flagship Capstone Panel (Intelligence & System Convergence) */}
          <li
            id={`service-stage-${capstoneNode.id}`}
            className={`soft-dark-card md:col-span-2 lg:col-span-3 p-6 sm:p-8 ${
              highlightedId === capstoneNode.id
                ? 'ring-2 ring-[#1D40B5]/70 border-[#1D40B5]/50 dark:ring-[#6B8EFF]/70 dark:border-[#6B8EFF]/50'
                : ''
            }`}
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3.5">
                  <StageVisualIcon nodeId={capstoneNode.id} size="lg" />
                  <div>
                    <div className="flex items-center gap-2 text-sm">
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-medium tabular-nums text-ink-muted"
                      >
                        {capstoneNode.stageNumber} / 07
                      </span>
                      <span className="text-ink-muted/75" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-ink">
                        {capstoneCopy.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {homeCopy.capstoneSub}
                    </p>
                  </div>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl [text-wrap:balance]">
                  {capstoneCopy.headline}
                </h3>
                <p className="mt-2.5 max-w-2xl text-sm leading-7 text-ink-secondary sm:text-[15px]">
                  {capstoneCopy.capabilityDetail}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span>{homeCopy.connectedTo}</span>
                  {capstoneNode.relatedNodes.map((relId, relIndex) => {
                    const relCopy = getGrowthNodeCopy(relId, lang);
                    return (
                      <span key={relId} className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleJumpRelatedCard(relId)}
                          className="text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] cursor-pointer"
                        >
                          {relCopy.label}
                        </button>
                        {relIndex < capstoneNode.relatedNodes.length - 1 && (
                          <span className="text-ink-muted/75" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Capstone Summary & Actions */}
              <div className="flex flex-col justify-between gap-6 border-t border-hairline pt-6 lg:col-span-5 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs text-ink-muted">{homeCopy.connectedPillars}</dt>
                    <dd
                      dir="ltr"
                      className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink"
                    >
                      07
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">{homeCopy.structuralLinks}</dt>
                    <dd
                      dir="ltr"
                      className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink"
                    >
                      11
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleConsultNode(capstoneNode.id)}
                    className="btn-primary-noora inline-flex min-h-10 items-center gap-2 px-5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap cursor-pointer"
                  >
                    <span>{homeCopy.consultIntelligence}</span>
                    <ActionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInspectNode(capstoneNode.id)}
                    className="btn-secondary-noora inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap cursor-pointer"
                  >
                    <span>{homeCopy.viewInPathBtn}</span>
                    <InspectArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
