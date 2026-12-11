import type { Metadata } from 'next';
import ContactSection from '@/components/site/ContactSection';
import FaqAccordion from '@/components/site/FaqAccordion';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import SubpageHeader from '@/components/site/SubpageHeader';
import { CONTACT_FAQ } from '@/lib/site-data';

export const metadata: Metadata = {
  title: 'تماس با ما و رزرو جلسهٔ مشاوره | NOORATEAM',
  description:
    'ثبت درخواست جلسهٔ ارزیابی استراتژیک با تیم نوراتیم؛ بررسی ساختار رشد، برند، تبدیل و یکپارچه‌سازی داده‌های سازمان.',
};

interface ContactPageProps {
  searchParams: Promise<{ topic?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const resolvedParams = await searchParams;
  const initialTopic =
    typeof resolvedParams.topic === 'string' ? resolvedParams.topic : undefined;

  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker="تماس با ما"
          kickerSub="جلسهٔ ارزیابی استراتژیک"
          title="مرحلهٔ بعدی مسیر رشد سازمان خود را با ما در میان بگذارید."
          description="نیاز و نقطهٔ فعلی کسب‌وکار خود را بنویسید تا تیم استراتژی پس از بررسی اولیه، برای هماهنگی جلسهٔ ارزیابی ظرف یک روز کاری با شما تماس بگیرد."
          breadcrumbs={[
            { label: 'صفحه نخست', href: '/' },
            { label: 'تماس با ما' },
          ]}
        />

        <ContactSection embedded={false} initialTopic={initialTopic} />

        {/* Pre-Call FAQ Section */}
        <section
          aria-labelledby="contact-faq-heading"
          className="border-t border-white/[0.08] bg-[#0A1022] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#CBD5E1]">پیش از جلسهٔ اول</p>
                <h2
                  id="contact-faq-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F8FAFC] sm:text-3xl [text-wrap:balance]"
                >
                  شفافیت کامل دربارهٔ روند گفت‌وگوی اولیه.
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#B8C4D8]">
                  جلسهٔ اول کاملاً متمرکز بر شناخت مسئله و تشخیص اولویت‌های واقعی سازمان شماست و
                  هیچ تعهد قراردادی ایجاد نمی‌کند.
                </p>
              </div>

              <div className="lg:col-span-7">
                <FaqAccordion items={CONTACT_FAQ} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
