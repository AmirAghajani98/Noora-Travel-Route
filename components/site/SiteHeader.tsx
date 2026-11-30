'use client';

import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '#journey', label: 'مسیر رشد' },
  { href: '#services', label: 'خدمات' },
  { href: '#why-noorateam', label: 'چرا نوراتیم' },
  { href: '#contact', label: 'تماس' },
] as const;

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-[#1E293B]/80 bg-[#070B18]/94">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#journey"
          dir="ltr"
          className="font-latin text-base font-semibold tracking-[0.16em] text-[#F8FAFC] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0"
        >
          NOORATEAM
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-7 text-sm font-medium text-[#A8B3C7] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden min-h-9 items-center rounded-lg border border-[#3B82F6]/45 bg-[#111B38] px-4 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#22D3EE]/60 hover:bg-[#17254A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0 sm:inline-flex"
          >
            شروع گفت‌وگو
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] text-[#A8B3C7] transition-colors hover:text-[#F8FAFC] md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="منوی موبایل"
          className="border-t border-[#1E293B] bg-[#070B18] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center text-sm font-medium text-[#A8B3C7] transition-colors hover:text-[#F8FAFC]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-medium text-[#F8FAFC]"
            >
              شروع گفت‌وگو
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
