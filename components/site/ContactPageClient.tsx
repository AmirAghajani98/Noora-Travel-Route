'use client';

import ContactSection from '@/components/site/ContactSection';
import FaqAccordion from '@/components/site/FaqAccordion';
import { MotionReveal } from '@/components/site/MotionReveal';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import SubpageHeader from '@/components/site/SubpageHeader';
import { getLocalizedContactFaq, UI_COPY } from '@/lib/i18n';

interface ContactPageClientProps {
  initialTopic?: string;
}

export default function ContactPageClient({ initialTopic }: ContactPageClientProps) {
  const { lang } = useSitePreferences();
  const nav = UI_COPY[lang].nav;
  const copy = UI_COPY[lang].subpages.contactPage;
  const contactFaq = getLocalizedContactFaq(lang);

  return (
    <div className="min-h-screen bg-canvas text-ink transition-colors duration-200">
      <SiteHeader />

      <main>
        <SubpageHeader
          kicker={copy.kicker}
          kickerSub={copy.kickerSub}
          title={copy.title}
          description={copy.description}
          breadcrumbs={[
            { label: nav.home, href: '/' },
            { label: nav.contact },
          ]}
        />

        <ContactSection embedded={false} initialTopic={initialTopic} />

        {/* Pre-Call FAQ Section */}
        <section
          aria-labelledby="contact-faq-heading"
          className="border-t border-hairline bg-canvas-alt py-16 transition-colors duration-200 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
              <MotionReveal className="lg:col-span-5">
                <p className="text-xs font-medium text-ink-secondary">{copy.faqKicker}</p>
                <h2
                  id="contact-faq-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]"
                >
                  {copy.faqHeading}
                </h2>
                <p className="mt-4 text-sm leading-7 text-ink-secondary">
                  {copy.faqDesc}
                </p>
              </MotionReveal>

              <MotionReveal delay={0.08} className="lg:col-span-7">
                <FaqAccordion items={contactFaq} />
              </MotionReveal>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
