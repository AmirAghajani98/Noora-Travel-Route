'use client';

import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { id: 'journey', href: '#journey', label: 'مسیر رشد' },
  { id: 'services', href: '#services', label: 'خدمات' },
  { id: 'why-noorateam', href: '#why-noorateam', label: 'چرا نوراتیم' },
  { id: 'contact', href: '#contact', label: 'تماس' },
] as const;

type SectionId = (typeof NAV_LINKS)[number]['id'];

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('journey');

  // Lightweight scroll-spy tracking the active page section
  useEffect(() => {
    const ids: readonly SectionId[] = NAV_LINKS.map((l) => l.id);
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current: SectionId = 'journey';

      for (let i = 0; i < ids.length; i++) {
        const el = document.getElementById(ids[i]);
        if (!el) continue;
        if (el.offsetTop <= probeY) {
          current = ids[i];
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const schedule = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Dismiss mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.08] bg-[#070B18]/92">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#journey"
          dir="ltr"
          className="font-latin text-sm font-semibold tracking-[0.18em] text-[#F8FAFC] transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0 sm:text-[15px]"
        >
          NOORATEAM
        </a>

        {/* Zone 2: 4 clean single-line typographic links with monochrome active indicator */}
        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-[#F8FAFC] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="#contact"
            className="btn-primary-noora hidden min-h-10 items-center px-4 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0 sm:inline-flex"
          >
            شروع گفت‌وگو
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-nav"
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            className="btn-secondary-noora inline-flex h-11 w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Click-outside backdrop + Mobile Navigation Drawer */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 bottom-0 top-14 z-20 bg-[#040712]/70 md:hidden"
          />
          <nav
            id="mobile-site-nav"
            aria-label="منوی موبایل"
            className="relative z-30 border-t border-white/[0.08] bg-[#080E22] px-4 pb-5 pt-3 md:hidden"
          >
            <div className="flex flex-col divide-y divide-white/[0.06]">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-12 items-center justify-between py-2.5 text-sm font-medium transition-colors ${
                      isActive ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="h-1 w-5 rounded-full bg-[#F8FAFC]" />
                    )}
                  </a>
                );
              })}
            </div>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="btn-primary-noora mt-4 inline-flex min-h-11 w-full items-center justify-center px-5 py-2.5 text-sm font-medium"
            >
              شروع گفت‌وگو
            </a>
          </nav>
        </>
      )}
    </header>
  );
}
