import { ArrowUp } from 'lucide-react';
import Link from 'next/link';

interface SiteFooterProps {
  topHref?: string;
}

const FOOTER_LINKS = [
  { href: '/', label: 'صفحه نخست' },
  { href: '/services', label: 'خدمات' },
  { href: '/portfolio', label: 'نمونه‌کارها' },
  { href: '/about', label: 'درباره ما' },
  { href: '/contact', label: 'تماس با ما' },
] as const;

export default function SiteFooter({ topHref = '#top' }: SiteFooterProps) {
  return (
    <footer className="relative border-t border-white/[0.08] bg-[#070B18] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
          <Link
            href="/"
            dir="ltr"
            className="font-latin font-semibold tracking-[0.18em] text-[#F8FAFC] transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
          >
            NOORATEAM
          </Link>
          <span className="text-white/20" aria-hidden="true">
            ·
          </span>
          <span>توسعه کسب‌وکار و معماری رشد دیجیتال</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
          <nav aria-label="لینک‌های فوتر" className="flex flex-wrap items-center gap-5">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <a
            href={topHref}
            aria-label="بازگشت به بالای صفحه"
            className="inline-flex items-center gap-1.5 text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
          >
            <span>بالای صفحه</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
