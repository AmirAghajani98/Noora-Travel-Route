import { ArrowUp } from 'lucide-react';
import JourneySection from '@/components/journey/JourneySection';
import CapabilitiesOverview from '@/components/site/CapabilitiesOverview';
import ContactSection from '@/components/site/ContactSection';
import SiteHeader from '@/components/site/SiteHeader';

const WHY_NOORATEAM_PILLARS = [
  {
    index: '01',
    title: 'تقدم ساختار بر شتاب',
    description:
      'افزایش بودجهٔ بازاریابی فقط آنچه زیر سطح وجود دارد را بزرگ‌تر می‌کند. پیش از مقیاس‌دهی، زیرساخت محصول، پیام برند و جایگاه‌یابی بازار شفاف و مستحکم می‌شود.',
    deliverable: 'نقشهٔ معماری رشد و اولویت‌بندی گلوگاه‌ها پیش از اجرای کمپین',
  },
  {
    index: '02',
    title: 'معماری متصل، نه اقدام‌های پراکنده',
    description:
      'حضور برند، ارتباط با مخاطب، مسیر تبدیل و فرآیندهای عملیاتی به عنوان اجزای یک سیستم واحد طراحی می‌شوند تا هر کانال عملکرد کانال بعدی را تقویت کند.',
    deliverable: 'هم‌راستایی تیم‌های برند، محصول و فروش حول یک قیف واحد',
  },
  {
    index: '03',
    title: 'کالیبراسیون مستمر با داده',
    description:
      'هوشمندی داده‌محور به صورت پیوسته به مراحل قبلی بازخورد می‌دهد تا بهینه‌سازی و ورود به بازارهای جدید بر پایهٔ شواهد عددی و نه حدس انجام شود.',
    deliverable: 'چرخه‌های ارزیابی ماهانه و بهبود پیوسته نرخ تبدیل و نگهداشت',
  },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#070B18] text-[#F8FAFC]">
      <SiteHeader />

      <main>
        {/* Interactive 3D Growth Journey with Stationary Bottom Dock HUD */}
        <JourneySection />

        {/* Services: Seven Connected Growth Disciplines (Balanced 6+1 Bento) */}
        <CapabilitiesOverview />

        {/* Why NOORATEAM: Asymmetric Architectural Split with Hairline Dividers */}
        <section
          id="why-noorateam"
          aria-labelledby="why-noorateam-heading"
          className="relative overflow-hidden bg-[#0A1022] py-20 sm:py-28"
        >
          <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Right Editorial Thesis Column */}
              <div className="lg:col-span-5">
                <p className="flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
                  <span>چرا نوراتیم</span>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#94A3B8]">اصول معماری رشد</span>
                </p>

                <h2
                  id="why-noorateam-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
                >
                  تحول واقعی از مسیر ساختار، هم‌راستایی و بهبود مستمر می‌گذرد.
                </h2>

                <p className="mt-4 text-sm leading-7 text-[#B8C4D8] sm:text-[15px]">
                  نوراتیم به جای ارائهٔ خدمات مقطعی و منفصل، معماری رشد دیجیتال کسب‌وکار را به
                  شکل یک سیستم زنده، قابل سنجش و مقیاس‌پذیر طراحی و هدایت می‌کند.
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-6">
                  <div>
                    <dt className="text-xs text-[#94A3B8]">چارچوب اجرا</dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#F8FAFC]">
                      سیستم ۷ مرحله‌ای متصل
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#94A3B8]">مبنای تصمیم‌گیری</dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#F8FAFC]">
                      داده و حلقه بازخورد زنده
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Left Hairline-Separated Numbered Principles */}
              <ol className="divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-7">
                {WHY_NOORATEAM_PILLARS.map((item) => (
                  <li
                    key={item.index}
                    className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-6 sm:py-8"
                  >
                    <div className="sm:col-span-2">
                      <span
                        dir="ltr"
                        className="font-mono text-sm font-medium tabular-nums text-[#94A3B8]"
                      >
                        {item.index}
                      </span>
                    </div>

                    <div className="sm:col-span-10">
                      <h3 className="font-display text-lg font-semibold text-[#F8FAFC] sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-7 text-[#B8C4D8]">
                        {item.description}
                      </p>
                      <p className="mt-3 text-xs leading-6 text-[#94A3B8]">
                        <span className="font-medium text-[#CBD5E1]">خروجی کلیدی: </span>
                        {item.deliverable}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Final Call to Action & Context-Aware Strategy Consultation */}
        <ContactSection />
      </main>

      {/* Quiet Architectural Footer */}
      <footer className="relative border-t border-white/[0.08] bg-[#070B18] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
            <span
              dir="ltr"
              className="font-latin font-semibold tracking-[0.18em] text-[#F8FAFC]"
            >
              NOORATEAM
            </span>
            <span className="text-white/20" aria-hidden="true">
              ·
            </span>
            <span>توسعه کسب‌وکار و معماری رشد دیجیتال</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
            <nav aria-label="لینک‌های فوتر" className="flex flex-wrap items-center gap-5">
              <a
                href="#journey"
                className="transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                مسیر رشد
              </a>
              <a
                href="#services"
                className="transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                خدمات
              </a>
              <a
                href="#why-noorateam"
                className="transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                چرا نوراتیم
              </a>
              <a
                href="#contact"
                className="transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
              >
                تماس
              </a>
            </nav>

            <a
              href="#journey"
              aria-label="بازگشت به بالای صفحه"
              className="inline-flex items-center gap-1.5 text-[#CBD5E1] transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA] whitespace-nowrap"
            >
              <span>بالای صفحه</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
