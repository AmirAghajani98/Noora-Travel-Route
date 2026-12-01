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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="soft-dark-hud pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 rounded-full px-4 sm:h-15 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#journey"
          dir="ltr"
          className="font-latin text-sm font-semibold tracking-[0.18em] text-[#F8FAFC] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0 sm:text-base"
        >
          NOORATEAM
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-1.5 text-sm font-medium text-[#A8B3C7] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full border border-transparent px-3.5 py-1.5 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Pill Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="#contact"
            className="hidden min-h-9 items-center rounded-full border border-[#A78BFA]/45 bg-gradient-to-l from-[#7C3AED]/95 to-[#4F46E5]/95 px-4 py-1.5 text-xs font-medium text-[#F8FAFC] shadow-[0_8px_24px_-10px_rgba(124,58,237,0.75),0_0_18px_-6px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all hover:border-[#C4B5FD]/65 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap shrink-0 sm:inline-flex"
          >
            شروع گفت‌وگو
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            className="soft-dark-pill inline-flex h-10 w-10 items-center justify-center text-[#CBD5E1] hover:text-[#F8FAFC] md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Soft Floating Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="منوی موبایل"
          className="soft-dark-hud pointer-events-auto mx-auto mt-2.5 max-w-6xl rounded-3xl p-4 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-2xl border border-transparent px-3.5 text-sm font-medium text-[#CBD5E1] transition-all hover:border-[#8B5CF6]/30 hover:bg-white/[0.04] hover:text-[#F8FAFC]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full border border-[#A78BFA]/45 bg-gradient-to-l from-[#7C3AED] to-[#4F46E5] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] shadow-[0_8px_22px_-10px_rgba(124,58,237,0.75)]"
            >
              شروع گفت‌وگو
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
