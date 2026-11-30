'use client';

import { ArrowUpLeft } from 'lucide-react';
import {
  GROWTH_NODE_MAP,
  GROWTH_NODES,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';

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
      className="relative border-t border-[#1E293B]/80 bg-[#070B18] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#8B5CF6]">
              خدمات · هفت ایستگاه متصل رشد
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-3xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
            >
              هر تخصص برای اتصال طراحی شده است، نه فعالیت جزیره‌ای.
            </h2>
          </div>
          <p className="text-sm leading-7 text-[#A8B3C7] sm:text-base lg:col-span-5">
            هر حوزهٔ خدماتی دقیقاً متناظر با یکی از ایستگاه‌های مسیر رشد سه‌بعدی نوراتیم است. برای
            مشاهدهٔ مجدد ساختار سه‌بعدی هر مرحله، روی آن کلیک کنید.
          </p>
        </div>

        {/* Clean architectural editorial grid separated by hairline dividers */}
        <ol className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#1E293B] bg-[#1E293B] md:grid-cols-2 lg:grid-cols-3">
          {GROWTH_NODES.map((node, idx) => {
            const relatedNames = node.relatedNodes
              .map((relId) => GROWTH_NODE_MAP[relId].faName)
              .join(' · ');

            const accentColorClass =
              node.accent === 'cyan'
                ? 'text-[#22D3EE]'
                : node.accent === 'blue'
                  ? 'text-[#3B82F6]'
                  : 'text-[#8B5CF6]';

            const spanClass =
              idx === GROWTH_NODES.length - 1 ? 'md:col-span-2 lg:col-span-3' : '';

            return (
              <li
                key={node.id}
                className={`flex flex-col justify-between bg-[#0B1024] p-6 transition-colors hover:bg-[#0E1630] sm:p-7 ${spanClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs">
                      <span dir="ltr" className={`font-mono tabular-nums ${accentColorClass}`}>
                        {node.stageNumber}
                      </span>
                      <span className="text-[#64748B]" aria-hidden="true">
                        /
                      </span>
                      <span className="font-semibold text-[#F8FAFC]">{node.faName}</span>
                      <span className="hidden font-mono text-[11px] text-[#64748B] sm:inline" dir="ltr">
                        {node.name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInspectNode(node.id)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#A8B3C7] transition-colors hover:bg-[#111B38] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>مشاهده در مسیر</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-[#F8FAFC] sm:text-xl">
                    {node.headline}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-sm leading-7 text-[#A8B3C7]">
                    {node.capabilityDetail}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#1E293B]/80 pt-3.5 text-xs text-[#64748B]">
                  <span className="font-medium text-[#A8B3C7]">متصل به:</span>{' '}
                  <span>{relatedNames}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
