import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import SubpageHeader from '@/components/site/SubpageHeader';
import {
  ABOUT_STANDARDS,
  ABOUT_STUDIO_IMAGE,
  TEAM_MEMBERS,
} from '@/lib/site-data';

export const metadata: Metadata = {
  title: 'درباره نوراتیم | NOORATEAM',
  description:
    'آشنایی با فلسفه، استانداردهای اجرایی و تیم رهبری نوراتیم در طراحی و پیاده‌سازی سیستم‌های یکپارچهٔ رشد دیجیتال.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker="درباره ما"
          kickerSub="فلسفه، ساختار و تیم نوراتیم"
          title="ما به جای تبلیغات مقطعی، سیستم رشد ماندگار می‌سازیم."
          description="نوراتیم یک آژانس توسعهٔ کسب‌وکار و معماری رشد دیجیتال است که استراتژی، برند، محصول و داده را حول یک مدل هفت‌مرحله‌ای منسجم به هم پیوند می‌دهد."
          breadcrumbs={[
            { label: 'صفحه نخست', href: '/' },
            { label: 'درباره ما' },
          ]}
        />

        {/* Editorial Studio Image + Concrete Practice Facts */}
        <section className="bg-[#070B18] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <CaseStudyMedia
              src={ABOUT_STUDIO_IMAGE}
              alt="فضای استودیوی طراحی و استراتژی نوراتیم با نورپردازی خطی ملایم در غروب"
              title="استودیوی معماری رشد نوراتیم"
              aspectClass="aspect-[16/9] max-h-[520px]"
              sizes="(max-width: 1280px) 100vw, 1200px"
              priority
            />

            <dl className="mt-10 grid grid-cols-1 divide-y divide-white/[0.08] border-y border-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
              <div className="py-6 sm:px-7 sm:first:pr-0 sm:last:pl-0">
                <dd
                  dir="ltr"
                  className="font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC] text-right"
                >
                  07
                </dd>
                <dt className="mt-2 text-sm font-medium text-[#CBD5E1]">ایستگاه متصل رشد</dt>
                <p className="mt-1 text-xs leading-6 text-[#94A3B8]">
                  از معماری زیرساخت تا لایهٔ هوشمندی داده‌محور
                </p>
              </div>
              <div className="py-6 sm:px-7">
                <dd
                  dir="ltr"
                  className="font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC] text-right"
                >
                  04
                </dd>
                <dt className="mt-2 text-sm font-medium text-[#CBD5E1]">حوزهٔ تخصصی هم‌راستا</dt>
                <p className="mt-1 text-xs leading-6 text-[#94A3B8]">
                  استراتژی، برند، محصول و مهندسی داده در یک تیم واحد
                </p>
              </div>
              <div className="py-6 sm:px-7 sm:last:pl-0">
                <dd className="font-display text-2xl font-semibold text-[#F8FAFC]">
                  تیم ارشد
                </dd>
                <dt className="mt-2 text-sm font-medium text-[#CBD5E1]">حضور مستقیم در اجرا</dt>
                <p className="mt-1 text-xs leading-6 text-[#94A3B8]">
                  تمرکز هم‌زمان بر تعداد محدودی پروژهٔ منتخب در هر فصل
                </p>
              </div>
            </dl>
          </div>
        </section>

        {/* Philosophy & Working Standards */}
        <section
          aria-labelledby="about-story-heading"
          className="border-t border-white/[0.08] bg-[#0A1022] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#CBD5E1]">چرا نوراتیم شکل گرفت</p>
                <h2
                  id="about-story-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]"
                >
                  رشد پایدار از هم‌راستایی می‌آید، نه از ابزارهای پراکنده.
                </h2>
                <p className="mt-5 text-sm leading-8 text-[#B8C4D8]">
                  در بسیاری از سازمان‌ها، تیم طراحی یک زبان دارد، تیم فنی اولویت دیگری را دنبال
                  می‌کند و تیم بازاریابی بودجه را صرف جذب ترافیکی می‌کند که در قیف فروش هدر
                  می‌رود. نوراتیم برای حل همین گسست شکل گرفت.
                </p>
                <p className="mt-4 text-sm leading-8 text-[#B8C4D8]">
                  ما پیش از هر اقدام اجرایی، تصویر کلان سیستم را می‌بینیم، گلوگاه واقعی را پیدا
                  می‌کنیم و با همراهی تیم داخلی شما ساختاری می‌سازیم که پس از پایان پروژه نیز
                  قابل توسعه و سنجش باقی بماند.
                </p>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-[#94A3B8]">استانداردهای کاری ما</p>
                <dl className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {ABOUT_STANDARDS.map((item, idx) => (
                    <div
                      key={item.title}
                      className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="flex items-baseline gap-3 text-sm font-semibold text-[#F8FAFC] sm:col-span-5">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]"
                        >
                          0{idx + 1}
                        </span>
                        <span>{item.title}</span>
                      </dt>
                      <dd className="text-sm leading-7 text-[#B8C4D8] sm:col-span-7">
                        {item.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Core Leadership & Specialist Team */}
        <section
          aria-labelledby="team-heading"
          className="border-t border-white/[0.08] bg-[#070B18] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
                  <span>هستهٔ مرکزی تیم</span>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#94A3B8]">تخصص‌های هم‌راستا</span>
                </p>
                <h2
                  id="team-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]"
                >
                  افرادی که مستقیماً کنار تیم شما قرار می‌گیرند.
                </h2>
              </div>
              <p className="text-sm leading-7 text-[#B8C4D8] lg:col-span-5">
                هر پروژه در نوراتیم توسط راهبران همین چهار تخصص هدایت می‌شود تا از روز اول،
                تصمیم‌های برند، محصول، تبدیل و داده در یک جهت حرکت کنند.
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
              {TEAM_MEMBERS.map((member) => (
                <li
                  key={member.index}
                  className="soft-dark-card flex flex-col justify-between p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                        {member.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#94A3B8]">{member.role}</p>
                    </div>
                    <span
                      dir="ltr"
                      className="font-mono text-xs font-medium tabular-nums text-[#94A3B8]"
                    >
                      {member.index}
                    </span>
                  </div>
                  <p className="mt-5 border-t border-white/[0.08] pt-4 text-sm leading-7 text-[#B8C4D8]">
                    {member.focus}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Bottom Decision Strip */}
        <section className="border-t border-white/[0.08] bg-[#0A1022] py-16 sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-8 lg:flex-row lg:items-center lg:px-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]">
                ببینید این رویکرد در پروژه‌های واقعی چه نتیجه‌ای ساخته است.
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#B8C4D8]">
                مطالعات موردی منتخب ما را مرور کنید یا برای گفت‌وگو دربارهٔ سازمان خود وقت
                ارزیابی رزرو کنید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                <span>شروع گفت‌وگو</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="btn-secondary-noora inline-flex min-h-11 items-center px-5 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                مشاهدهٔ نمونه‌کارها
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
