import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import PortfolioFilterGrid from '@/components/site/PortfolioFilterGrid';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import SubpageHeader from '@/components/site/SubpageHeader';
import { CASE_STUDIES } from '@/lib/site-data';

export const metadata: Metadata = {
  title: 'نمونه‌کارها و مطالعات موردی | NOORATEAM',
  description:
    'مرور پروژه‌های منتخب نوراتیم در حوزهٔ زیرساخت محصول، جایگاه‌یابی برند، مهندسی تبدیل و یکپارچه‌سازی داده‌های سازمانی.',
};

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker="نمونه‌کارها"
          kickerSub="مطالعات موردی و نتایج واقعی"
          title="پروژه‌هایی که با معماری دقیق به رشد قابل سنجش رسیدند."
          description="هر مطالعهٔ موردی نشان می‌دهد چگونه اتصال درست میان زیرساخت، برند، قیف تبدیل و داده، گلوگاه اصلی یک سازمان را برطرف کرده است."
          breadcrumbs={[
            { label: 'صفحه نخست', href: '/' },
            { label: 'نمونه‌کارها' },
          ]}
          aside={
            <dl className="grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-5 lg:border-r lg:border-t-0 lg:pr-8 lg:pt-0">
              <div>
                <dt className="text-xs text-[#94A3B8]">مطالعات موردی</dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]"
                >
                  0{CASE_STUDIES.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#94A3B8]">حوزه‌های تخصصی</dt>
                <dd
                  dir="ltr"
                  className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]"
                >
                  04
                </dd>
              </div>
            </dl>
          }
        />

        <section className="bg-[#070B18] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <PortfolioFilterGrid />
          </div>
        </section>

        {/* Bottom Decision Call-to-Action */}
        <section className="border-t border-white/[0.08] bg-[#0A1022] py-16 sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-8 lg:flex-row lg:items-center lg:px-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]">
                چالش مشابهی در ساختار رشد سازمان خود دارید؟
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#B8C4D8]">
                در یک جلسهٔ ارزیابی متمرکز، وضعیت فعلی محصول و قیف رشد شما را بررسی می‌کنیم و
                اولویت‌های اجرایی را شفاف می‌سازیم.
              </p>
            </div>
            <Link
              href="/contact"
              className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap shrink-0"
            >
              <span>درخواست جلسهٔ ارزیابی</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
