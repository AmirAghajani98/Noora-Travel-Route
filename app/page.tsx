import JourneySection from '@/components/journey/JourneySection';
import CapabilitiesOverview from '@/components/site/CapabilitiesOverview';
import ContactSection from '@/components/site/ContactSection';
import SiteHeader from '@/components/site/SiteHeader';

const WHY_NOORATEAM_PILLARS = [
  {
    index: '01',
    title: 'تقدم ساختار بر شتاب',
    description:
      'افزایش بودجهٔ بازاریابی فقط آنچه زیر سطح وجود دارد را بزرگ‌تر می‌کند. ما پیش از مقیاس‌دهی، زیرساخت و جایگاه‌یابی را دقیق و شفاف می‌کنیم.',
  },
  {
    index: '02',
    title: 'معماری متصل، نه اقدام‌های پراکنده',
    description:
      'حضور برند، ارتباط با مخاطب، مسیر تبدیل و فرآیندهای عملیاتی به عنوان اجزای یک سیستم یکپارچه طراحی می‌شوند، نه کمپین‌های جدا از هم.',
  },
  {
    index: '03',
    title: 'کالیبراسیون مستمر با داده',
    description:
      'هوشمندی داده‌محور به صورت پیوسته به مراحل قبلی بازخورد می‌دهد تا بهینه‌سازی و توسعهٔ بازار بر پایهٔ واقعیت عددی پیش برود.',
  },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        {/* Sections 01–10: Ascending Minimal Digital-Tech 3D Growth Path */}
        <JourneySection />

        {/* Section 11: Services — Seven Connected Growth Disciplines */}
        <CapabilitiesOverview />

        {/* Section 12: Why NOORATEAM — Server-Rendered Editorial Philosophy */}
        <section
          id="why-noorateam"
          aria-labelledby="why-noorateam-heading"
          className="border-t border-[#1E293B]/80 bg-[#0B1024] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#3B82F6]">
                چرا نوراتیم
              </p>
              <h2
                id="why-noorateam-heading"
                className="mt-3 font-display text-3xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
              >
                تحول واقعی از مسیر ساختار، هم‌راستایی و بهبود مستمر می‌گذرد.
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#A8B3C7] sm:text-base">
                نوراتیم به جای ارائهٔ خدمات مقطعی و منفصل، معماری رشد دیجیتال کسب‌وکار را به شکل
                یک سیستم زنده و مقیاس‌پذیر طراحی و هدایت می‌کند.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#1E293B] pt-10 md:grid-cols-3">
              {WHY_NOORATEAM_PILLARS.map((item) => (
                <article key={item.index} className="space-y-3">
                  <div className="font-mono text-xs text-[#64748B]" dir="ltr">
                    {item.index}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-7 text-[#A8B3C7]">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 13: Final Call to Action & Strategy Consultation */}
        <ContactSection />
      </main>

      {/* Section 14: Quiet Architectural Footer */}
      <footer className="border-t border-[#1E293B]/80 bg-[#070B18] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
            <span dir="ltr" className="font-latin font-semibold tracking-[0.16em] text-[#F8FAFC]">
              NOORATEAM
            </span>
            <span aria-hidden="true">·</span>
            <span>توسعه کسب‌وکار و معماری رشد دیجیتال</span>
          </div>
          <nav
            aria-label="لینک‌های فوتر"
            className="flex flex-wrap items-center gap-6 text-xs text-[#64748B]"
          >
            <a href="#journey" className="transition-colors hover:text-[#A8B3C7]">
              مسیر رشد
            </a>
            <a href="#services" className="transition-colors hover:text-[#A8B3C7]">
              خدمات
            </a>
            <a href="#why-noorateam" className="transition-colors hover:text-[#A8B3C7]">
              چرا نوراتیم
            </a>
            <a href="#contact" className="transition-colors hover:text-[#A8B3C7]">
              تماس
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
