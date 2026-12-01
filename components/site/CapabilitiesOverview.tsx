'use client';

import { ArrowUpLeft } from 'lucide-react';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
  type NodeAccentRole,
} from '@/components/growth-network/config/growth-nodes';
import { ACCENT_STYLES } from '@/components/journey/stage-icons';
import StageVisualIcon from '@/components/journey/StageVisualIcon';

const CARD_GLOW_CLASS: Readonly<Record<NodeAccentRole, string>> = {
  violet: 'soft-dark-card-violet',
  blue: 'soft-dark-card-blue',
  cyan: 'soft-dark-card-cyan',
};

export default function CapabilitiesOverview() {
  const handleInspectNode = (nodeId: GrowthNodeId) => {
    window.dispatchEvent(
      new CustomEvent('noorateam:jump-stage', {
        detail: { nodeId },
      }),
    );
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-[#070B18] py-22 sm:py-30"
    >
      {/* Luminous soft gradient top separator */}
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      {/* Subtle ambient atmospheric light pool matching the 3D neon journey */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(139, 92, 246, 0.08) 0%, rgba(59, 130, 246, 0.04) 48%, rgba(7, 11, 24, 0) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="soft-dark-pill inline-flex items-center gap-2 border-[#8B5CF6]/35 px-3.5 py-1.5 text-xs font-medium text-[#C4B5FD]">
              خدمات · هفت ایستگاه متصل رشد
            </p>
            <h2
              id="services-heading"
              className="mt-4 font-display text-3xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
            >
              هر تخصص برای اتصال طراحی شده است، نه فعالیت جزیره‌ای.
            </h2>
          </div>
          <p className="text-sm leading-7 text-[#A8B3C7] sm:text-base lg:col-span-5">
            هر حوزهٔ خدماتی دقیقاً متناظر با یکی از ایستگاه‌های مسیر رشد سه‌بعدی نوراتیم است. برای
            مشاهدهٔ مجدد هر مرحله روی مسیر، روی دکمهٔ آن کلیک کنید.
          </p>
        </div>

        {/* Unified Soft Dark bento cards with journey-matched subtle glowing borders */}
        <ol className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GROWTH_NODES.map((node, idx) => {
            const accent = ACCENT_STYLES[node.accent];
            const cardGlow = CARD_GLOW_CLASS[node.accent];
            const relatedNames = node.relatedNodes
              .map((relId) => GROWTH_NODE_MAP[relId].faName)
              .join(' · ');

            const spanClass =
              idx === GROWTH_NODES.length - 1 ? 'md:col-span-2 lg:col-span-3' : '';

            return (
              <li
                key={node.id}
                className={`soft-dark-card ${cardGlow} group flex flex-col justify-between p-6 sm:p-7 ${spanClass}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <StageVisualIcon
                        nodeId={node.id}
                        size="lg"
                        className="transition-transform duration-300 group-hover:scale-105"
                      />

                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span
                            dir="ltr"
                            className={`font-mono font-semibold tabular-nums ${accent.text}`}
                          >
                            {node.stageNumber}
                          </span>
                          <span className="text-white/20" aria-hidden="true">
                            /
                          </span>
                          <span className="font-semibold text-[#F8FAFC]">{node.faName}</span>
                        </div>
                        <span
                          className="mt-0.5 block font-mono text-[10px] tracking-wider text-[#64748B]"
                          dir="ltr"
                        >
                          {node.name}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInspectNode(node.id)}
                      className="soft-dark-pill inline-flex min-h-9 items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>مشاهده در مسیر</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl">
                    {node.headline}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-sm leading-7 text-[#A8B3C7]">
                    {node.capabilityDetail}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-white/[0.08] pt-4 text-xs text-[#64748B]">
                  <span className="font-medium text-[#CBD5E1]">متصل به:</span>
                  <span className="text-[#94A3B8]">{relatedNames}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
