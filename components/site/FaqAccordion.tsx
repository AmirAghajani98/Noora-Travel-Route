'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { FaqItem } from '@/lib/site-data';

interface FaqAccordionProps {
  items: readonly FaqItem[];
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${item.id}-panel`;
        const buttonId = `${item.id}-button`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                className="flex min-h-14 w-full items-center justify-between gap-6 py-5 text-right text-sm font-medium text-[#F8FAFC] transition-colors duration-150 hover:text-[#CBD5E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] sm:text-base cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#F8FAFC]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="pb-6 pl-8 text-sm leading-7 text-[#B8C4D8]"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
