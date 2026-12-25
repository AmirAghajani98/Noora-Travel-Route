'use client';

import { ArrowUp } from 'lucide-react';
import Link from 'next/link';
import BrandLogo from '@/components/site/BrandLogo';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import { UI_COPY } from '@/lib/i18n';

interface SiteFooterProps {
  topHref?: string;
}

export default function SiteFooter({ topHref = '#top' }: SiteFooterProps) {
  const { lang } = useSitePreferences();
  const navCopy = UI_COPY[lang].nav;
  const footerCopy = UI_COPY[lang].footer;

  const footerLinks = [
    { href: '/', label: navCopy.home },
    { href: '/services', label: navCopy.services },
    { href: '/portfolio', label: navCopy.portfolio },
    { href: '/diagnostic', label: navCopy.diagnostic },
    { href: '/about', label: navCopy.about },
    { href: '/contact', label: navCopy.contact },
  ] as const;

  return (
    <footer className="relative border-t border-hairline bg-canvas py-10 transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
          <Link
            href="/"
            dir="ltr"
            aria-label="NOORATEAM"
            className="group inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
          >
            <BrandLogo variant="wordmark" alt="" className="h-[19px] sm:h-[21px]" />
          </Link>
          <span className="text-ink-muted/75" aria-hidden="true">
            ·
          </span>
          <span>{footerCopy.tagline}</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-ink-secondary">
          <nav aria-label={footerCopy.linksAria} className="flex flex-wrap items-center gap-5">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-medium transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <a
            href={topHref}
            aria-label={footerCopy.backToTopAria}
            className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
          >
            <span>{footerCopy.backToTop}</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
