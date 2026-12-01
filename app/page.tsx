import { Activity, Layers, Network } from 'lucide-react';
import JourneySection from '@/components/journey/JourneySection';
import CapabilitiesOverview from '@/components/site/CapabilitiesOverview';
import ContactSection from '@/components/site/ContactSection';
import SiteHeader from '@/components/site/SiteHeader';

const WHY_NOORATEAM_PILLARS = [
  {
    index: '01',
    icon: Layers,
    cardGlow: 'soft-dark-card-violet',
    iconTone: 'bg-[#8B5CF6]/14 border-[#8B5CF6]/35 text-[#C4B5FD]',
    numTone: 'text-[#A78BFA]',
    title: 'تقدم ساختار بر شتاب',
    description:
      'افزایش بودجهٔ بازاریابی فقط آنچه زیر سطح وجود دارد را بزرگ‌تر می‌کند. ما پیش از مقیاس‌دهی، زیرساخت و جایگاه‌یابی را دقیق و شفاف می‌کنیم.',
  },
  {
    index: '02',
    icon: Network,
    cardGlow: 'soft-dark-card-blue',
    iconTone: 'bg-[#3B82F6]/14 border-[#3B82F6]/35 text-[#93C5FD]',
    numTone: 'text-[#60A5FA]',
    title: 'معماری متصل، نه اقدام‌های پراکنده',
    description:
      'حضور برند، ارتباط با مخاطب، مسیر تبدیل و فرآیندهای عملیاتی به عنوان اجزای یک سیستم یکپارچه طراحی می‌شوند، نه کمپین‌های جدا از هم.',
  },
  {
    index: '03',
    icon: Activity,
    cardGlow: 'soft-dark-card-cyan',
    iconTone: 'bg-[#22D3EE]/14 border-[#22D3EE]/35 text-[#67E8F9]',
    numTone: 'text-[#22D3EE]',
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
        {/* Sections 01–10: Minimal Neon 3D Growth Journey & Inline Floating Waypoint Markers */}
        <JourneySection />

        {/* Section 11: Services — Seven Connected Growth Disciplines */}
        <CapabilitiesOverview />

        {/* Section 12: Why NOORATEAM — Unified Soft Dark Bento Pillars */}
        <section
          id="why-noorateam"
          aria-labelledby="why-noorateam-heading"
          className="relative overflow-hidden bg-[#090F22] py-22 sm:py-30"
        >
          <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[380px]"
            style={{
              background:
                'radial-gradient(ellipse 62% 55% at 50% 0%, rgba(59, 130, 246, 0.08) 0%, rgba(139, 92, 246, 0.04) 52%, rgba(9, 15, 34, 0) 100%)',
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="max-w-2xl">
              <p className="soft-dark-pill inline-flex items-center border-[#3B82F6]/35 px-3.5 py-1.5 text-xs font-medium text-[#93C5FD]">
                چرا نوراتیم
              </p>
              <h2
                id="why-noorateam-heading"
                className="mt-4 font-display text-3xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
              >
                تحول واقعی از مسیر ساختار، هم‌راستایی و بهبود مستمر می‌گذرد.
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#A8B3C7] sm:text-base">
                نوراتیم به جای ارائهٔ خدمات مقطعی و منفصل، معماری رشد دیجیتال کسب‌وکار را به شکل
                یک سیستم زنده و مقیاس‌پذیر طراحی و هدایت می‌کند.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
              {WHY_NOORATEAM_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.index}
                    className={`soft-dark-card ${item.cardGlow} group p-7 sm:p-8`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105 ${item.iconTone}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${item.numTone}`}
                        dir="ltr"
                      >
                        {item.index}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-lg font-semibold text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[#A8B3C7]">{item.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 13: Final Call to Action & Strategy Consultation */}
        <ContactSection />
      </main>

      {/* Section 14: Unified Soft Dark Rounded Footer */}
      <footer className="relative bg-[#070B18] py-10">
        <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="soft-dark-panel flex flex-col items-start justify-between gap-5 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
              <span
                dir="ltr"
                className="font-latin font-semibold tracking-[0.18em] text-[#F8FAFC]"
              >
                NOORATEAM
              </span>
              <span className="h-3 w-px bg-white/[0.14]" aria-hidden="true" />
              <span>توسعه کسب‌وکار و معماری رشد دیجیتال</span>
            </div>

            <nav
              aria-label="لینک‌های فوتر"
              className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]"
            >
              <a
                href="#journey"
                className="rounded-full border border-transparent px-3 py-1.5 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
              >
                مسیر رشد
              </a>
              <a
                href="#services"
                className="rounded-full border border-transparent px-3 py-1.5 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
              >
                خدمات
              </a>
              <a
                href="#why-noorateam"
                className="rounded-full border border-transparent px-3 py-1.5 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
              >
                چرا نوراتیم
              </a>
              <a
                href="#contact"
                className="rounded-full border border-transparent px-3 py-1.5 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
              >
                تماس
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
