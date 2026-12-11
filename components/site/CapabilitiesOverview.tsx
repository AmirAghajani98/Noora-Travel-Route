'use client';

import { ArrowLeft, ArrowUpLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import StageVisualIcon from '@/components/journey/StageVisualIcon';

export default function CapabilitiesOverview() {
  const [highlightedId, setHighlightedId] = useState<GrowthNodeId | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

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

  const handleConsultNode = (focusPillar: string) => {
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

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-[#070B18] py-20 sm:py-28"
    >
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
              <span>خدمات</span>
              <span className="text-white/25" aria-hidden="true">
                ·
              </span>
              <span className="text-[#94A3B8]">هفت ایستگاه متصل رشد</span>
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
            >
              هر تخصص برای اتصال طراحی شده است، نه فعالیت جزیره‌ای.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm leading-7 text-[#B8C4D8] sm:text-[15px]">
              هر حوزهٔ خدماتی متناظر با یکی از ایستگاه‌های مسیر رشد سه‌بعدی است. می‌توانید هر
              ایستگاه را روی صحنه سه‌بعدی بازبینی کنید یا جزئیات کامل هر خدمت را ببینید.
            </p>
            <Link
              href="/services"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#F8FAFC] transition-colors duration-150 hover:text-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
            >
              <span>مشاهدهٔ صفحهٔ کامل خدمات و فرآیند همکاری</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Stages 01–06: Calm Unified 3-Column Grid */}
        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {primaryNodes.map((node) => {
            const isHighlighted = highlightedId === node.id;

            return (
              <li
                key={node.id}
                id={`service-stage-${node.id}`}
                className={`soft-dark-card group flex flex-col justify-between p-6 sm:p-7 ${
                  isHighlighted
                    ? 'ring-2 ring-[#A78BFA]/70 border-[#A78BFA]/50'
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
                          className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]"
                        >
                          {node.stageNumber}
                        </span>
                        <span className="text-white/20" aria-hidden="true">
                          ·
                        </span>
                        <span className="truncate font-semibold text-[#F8FAFC]">
                          {node.faName}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInspectNode(node.id)}
                      aria-label={`مشاهده ایستگاه ${node.faName} در مسیر سه‌بعدی`}
                      className="inline-flex min-h-9 items-center gap-1 px-1.5 py-1 text-xs font-medium text-[#94A3B8] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>در مسیر</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-[#F8FAFC] [text-wrap:balance]">
                    {node.headline}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-[#B8C4D8]">
                    {node.capabilityDetail}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 text-[#94A3B8]">
                    <span className="text-[#94A3B8]">متصل به:</span>
                    {node.relatedNodes.map((relId, relIndex) => {
                      const relNode = GROWTH_NODE_MAP[relId];
                      return (
                        <span key={relId} className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleJumpRelatedCard(relId)}
                            className="text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] cursor-pointer"
                          >
                            {relNode.faName}
                          </button>
                          {relIndex < node.relatedNodes.length - 1 && (
                            <span className="text-white/20" aria-hidden="true">
                              ·
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleConsultNode(`${node.stageNumber} / ${node.faName}`)
                    }
                    className="inline-flex items-center gap-1 font-medium text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap cursor-pointer"
                  >
                    <span>مشاوره</span>
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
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
                ? 'ring-2 ring-[#A78BFA]/70 border-[#A78BFA]/50'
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
                        className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]"
                      >
                        {capstoneNode.stageNumber} / 07
                      </span>
                      <span className="text-white/20" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-[#F8FAFC]">
                        {capstoneNode.faName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      نقطه همگرایی کل سیستم رشد دیجیتال
                    </p>
                  </div>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-[#F8FAFC] sm:text-2xl [text-wrap:balance]">
                  {capstoneNode.headline}
                </h3>
                <p className="mt-2.5 max-w-2xl text-sm leading-7 text-[#B8C4D8] sm:text-[15px]">
                  {capstoneNode.capabilityDetail}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                  <span>متصل به:</span>
                  {capstoneNode.relatedNodes.map((relId, relIndex) => {
                    const relNode = GROWTH_NODE_MAP[relId];
                    return (
                      <span key={relId} className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleJumpRelatedCard(relId)}
                          className="text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] cursor-pointer"
                        >
                          {relNode.faName}
                        </button>
                        {relIndex < capstoneNode.relatedNodes.length - 1 && (
                          <span className="text-white/20" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Left Capstone Summary & Actions */}
              <div className="flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-6 lg:col-span-5 lg:border-r lg:border-t-0 lg:pr-8 lg:pt-0">
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs text-[#94A3B8]">ارکان متصل</dt>
                    <dd
                      dir="ltr"
                      className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]"
                    >
                      07
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#94A3B8]">پیوندهای ساختاری</dt>
                    <dd
                      dir="ltr"
                      className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]"
                    >
                      11
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleConsultNode(
                        `${capstoneNode.stageNumber} / ${capstoneNode.faName}`,
                      )
                    }
                    className="btn-primary-noora inline-flex min-h-10 items-center gap-2 px-5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap cursor-pointer"
                  >
                    <span>مشاوره معماری هوشمند</span>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInspectNode(capstoneNode.id)}
                    className="btn-secondary-noora inline-flex min-h-10 items-center gap-1.5 px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap cursor-pointer"
                  >
                    <span>مشاهده در مسیر</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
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
