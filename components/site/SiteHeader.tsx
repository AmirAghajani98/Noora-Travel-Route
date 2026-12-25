'use client';

import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import BrandLogo from '@/components/site/BrandLogo';
import { EDITORIAL_EASE } from '@/components/site/MotionReveal';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { UI_COPY } from '@/lib/i18n';

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const { lang, isDark, toggleLang, toggleTheme } = useSitePreferences();

  const navCopy = UI_COPY[lang].nav;

  const navLinks = [
    { href: '/', label: navCopy.home, matchPrefix: false },
    { href: '/services', label: navCopy.services, matchPrefix: true },
    { href: '/portfolio', label: navCopy.portfolio, matchPrefix: true },
    { href: '/about', label: navCopy.about, matchPrefix: true },
    { href: '/contact', label: navCopy.contact, matchPrefix: true },
  ] as const;

  // Dismiss mobile drawer on Escape and prevent background scroll bleed on mobile
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const isLinkActive = (href: string, matchPrefix: boolean) => {
    if (!matchPrefix) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-hairline bg-[var(--noora-header-bg)] shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition-colors duration-200 dark:shadow-none">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-6 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          href="/"
          dir="ltr"
          aria-label="NOORATEAM"
          className="group inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0"
        >
          <BrandLogo
            variant="responsive"
            alt=""
            priority
            className="h-[22px] sm:h-[24px]"
          />
        </Link>

        {/* Zone 2: 5 clean single-line typographic route links */}
        <nav
          aria-label={navCopy.mainNavAria}
          className="hidden items-center gap-6 text-sm font-semibold md:flex md:text-[15px] lg:gap-7"
        >
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.href, link.matchPrefix);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 ${
                  isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-ink transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Compact Language + Theme Toggles, Primary CTA & Mobile Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher (EN / FA) */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label={navCopy.switchLangAria}
            title={navCopy.switchLangAria}
            className="btn-secondary-noora inline-flex h-9 items-center gap-1.5 px-2.5 text-xs font-medium whitespace-nowrap shrink-0 touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] sm:h-10 sm:px-3"
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-ink-secondary" aria-hidden="true" />
            <span dir="ltr" className="font-latin text-[11px] font-semibold tracking-wider">
              {navCopy.switchLangLabel}
            </span>
          </button>

          {/* Theme Switcher (Dark / Light) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? navCopy.switchToLight : navCopy.switchToDark}
            title={isDark ? navCopy.switchToLight : navCopy.switchToDark}
            className="btn-secondary-noora inline-flex h-9 w-9 items-center justify-center shrink-0 touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] sm:h-10 sm:w-10"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/contact"
            className="btn-cta-noora hidden min-h-10 items-center px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap shrink-0 lg:inline-flex lg:text-sm"
          >
            {navCopy.startConversation}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-nav"
            aria-label={mobileOpen ? navCopy.closeMenu : navCopy.openMenu}
            className="btn-secondary-noora inline-flex h-10 w-10 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] md:hidden touch-manipulation cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth Compositor-Only Click-Outside Backdrop + Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <m.div
              key="mobile-backdrop"
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.16 }}
              className="fixed inset-x-0 bottom-0 top-14 z-20 bg-[#0F172A]/45 dark:bg-[#0B1120]/78 md:hidden"
            />
            <m.nav
              key="mobile-drawer"
              id="mobile-site-nav"
              aria-label={navCopy.mobileNavAria}
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.18, ease: EDITORIAL_EASE }
              }
              className="relative z-30 border-t border-hairline bg-surface px-4 pb-5 pt-3 shadow-lg md:hidden"
            >
              <div className="flex flex-col divide-y divide-hairline">
                {navLinks.map((link) => {
                  const isActive = isLinkActive(link.href, link.matchPrefix);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-12 items-center justify-between py-2.5 text-sm font-medium transition-colors touch-manipulation ${
                        isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="h-1 w-5 rounded-full bg-ink" />
                      )}
                    </Link>
                  );
                })}
              </div>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="btn-cta-noora mt-4 inline-flex min-h-11 w-full items-center justify-center px-5 py-2.5 text-sm font-medium"
              >
                {navCopy.startConversation}
              </Link>
            </m.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
