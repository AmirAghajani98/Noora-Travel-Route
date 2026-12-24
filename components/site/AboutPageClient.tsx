'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import CaseStudyMedia from '@/components/site/CaseStudyMedia';
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from '@/components/site/MotionReveal';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';
import { useSitePreferences } from '@/components/site/SitePreferencesProvider';
import SubpageHeader from '@/components/site/SubpageHeader';
import {
  getLocalizedAboutStandards,
  getLocalizedTeamMembers,
  UI_COPY,
} from '@/lib/i18n';
import { ABOUT_STUDIO_IMAGE } from '@/lib/site-data';

export default function AboutPageClient() {
  const { lang, isRtl } = useSitePreferences();
  const nav = UI_COPY[lang].nav;
  const copy = UI_COPY[lang].subpages.aboutPage;
  const standards = getLocalizedAboutStandards(lang);
  const teamMembers = getLocalizedTeamMembers(lang);
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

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
            { label: nav.about },
          ]}
        />

        {/* Editorial Studio Image + Concrete Practice Facts */}
        <section className="bg-canvas py-12 transition-colors duration-200 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <MotionReveal immediate delay={0.06} y={10} duration={0.4}>
              <CaseStudyMedia
                src={ABOUT_STUDIO_IMAGE}
                alt={copy.studioAlt}
                title={copy.studioTitle}
                aspectClass="aspect-[16/9] max-h-[520px]"
                sizes="(max-width: 1280px) 100vw, 1200px"
                priority
              />
            </MotionReveal>

            <MotionStagger
              as="dl"
              stagger={0.08}
              className="mt-10 grid grid-cols-1 divide-y divide-hairline border-y border-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse"
            >
              <MotionStaggerItem className="py-6 sm:px-7 sm:first:ps-0 sm:last:pe-0">
                <dd
                  dir="ltr"
                  className="font-mono text-2xl font-semibold tabular-nums text-ink text-start"
                >
                  07
                </dd>
                <dt className="mt-2 text-sm font-medium text-ink-secondary">{copy.fact1Title}</dt>
                <p className="mt-1 text-xs leading-6 text-ink-muted">
                  {copy.fact1Desc}
                </p>
              </MotionStaggerItem>
              <MotionStaggerItem className="py-6 sm:px-7">
                <dd
                  dir="ltr"
                  className="font-mono text-2xl font-semibold tabular-nums text-ink text-start"
                >
                  03
                </dd>
                <dt className="mt-2 text-sm font-medium text-ink-secondary">{copy.fact2Title}</dt>
                <p className="mt-1 text-xs leading-6 text-ink-muted">
                  {copy.fact2Desc}
                </p>
              </MotionStaggerItem>
              <MotionStaggerItem className="py-6 sm:px-7 sm:last:pe-0">
                <dd className="font-display text-2xl font-semibold text-ink">
                  {copy.fact3Value}
                </dd>
                <dt className="mt-2 text-sm font-medium text-ink-secondary">{copy.fact3Title}</dt>
                <p className="mt-1 text-xs leading-6 text-ink-muted">
                  {copy.fact3Desc}
                </p>
              </MotionStaggerItem>
            </MotionStagger>
          </div>
        </section>

        {/* Philosophy & Working Standards */}
        <section
          aria-labelledby="about-story-heading"
          className="border-t border-hairline bg-canvas-alt py-20 transition-colors duration-200 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <MotionReveal className="lg:col-span-5">
                <p className="text-xs font-medium text-ink-secondary">{copy.storyKicker}</p>
                <h2
                  id="about-story-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]"
                >
                  {copy.storyHeading}
                </h2>
                <p className="mt-5 text-sm leading-8 text-ink-secondary">
                  {copy.storyP1}
                </p>
                <p className="mt-4 text-sm leading-8 text-ink-secondary">
                  {copy.storyP2}
                </p>
              </MotionReveal>

              <div className="lg:col-span-7">
                <MotionReveal delay={0.04}>
                  <p className="text-xs font-medium text-ink-muted">{copy.standardsLabel}</p>
                </MotionReveal>
                <MotionStagger
                  as="dl"
                  stagger={0.07}
                  className="mt-4 divide-y divide-hairline border-y border-hairline"
                >
                  {standards.map((item, idx) => (
                    <MotionStaggerItem
                      key={item.title}
                      className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="flex items-baseline gap-3 text-sm font-semibold text-ink sm:col-span-5">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-medium tabular-nums text-ink-muted"
                        >
                          0{idx + 1}
                        </span>
                        <span>{item.title}</span>
                      </dt>
                      <dd className="text-sm leading-7 text-ink-secondary sm:col-span-7">
                        {item.detail}
                      </dd>
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
              </div>
            </div>
          </div>
        </section>

        {/* Core Leadership & Specialist Team */}
        <section
          aria-labelledby="team-heading"
          className="border-t border-hairline bg-canvas py-20 transition-colors duration-200 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
            <MotionReveal className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                  <span>{copy.teamKicker}</span>
                  <span className="text-ink-muted/40" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-ink-muted">{copy.teamKickerSub}</span>
                </p>
                <h2
                  id="team-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]"
                >
                  {copy.teamHeading}
                </h2>
              </div>
              <p className="text-sm leading-7 text-ink-secondary lg:col-span-5">
                {copy.teamDesc}
              </p>
            </MotionReveal>

            <MotionStagger
              as="ol"
              stagger={0.075}
              className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3"
            >
              {teamMembers.map((member) => (
                <MotionStaggerItem
                  key={member.index}
                  as="li"
                  className="soft-dark-card flex flex-col justify-between p-6 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {member.avatar ? (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-hairline bg-canvas-alt">
                          <Image
                            src={member.avatar}
                            alt={member.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-hairline bg-canvas-alt text-sm font-semibold text-ink-secondary"
                        >
                          {member.initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold text-ink truncate">
                          {member.name}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-ink-muted">{member.role}</p>
                      </div>
                    </div>
                    <span
                      dir="ltr"
                      className="font-mono text-xs font-medium tabular-nums text-ink-muted shrink-0"
                    >
                      {member.index}
                    </span>
                  </div>
                  <p className="mt-5 border-t border-hairline pt-4 text-sm leading-7 text-ink-secondary">
                    {member.focus}
                  </p>
                </MotionStaggerItem>
              ))}
            </MotionStagger>
          </div>
        </section>

        {/* Bottom Decision Strip */}
        <section className="border-t border-hairline bg-canvas-alt py-16 transition-colors duration-200 sm:py-20">
          <MotionReveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-8 lg:flex-row lg:items-center lg:px-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl [text-wrap:balance]">
                {copy.ctaHeading}
              </h2>
              <p className="mt-3 text-sm leading-7 text-ink-secondary">
                {copy.ctaDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="btn-cta-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
              >
                <span>{copy.ctaPrimary}</span>
                <ActionArrow className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/portfolio"
                className="btn-secondary-noora inline-flex min-h-11 items-center px-5 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D40B5] dark:focus-visible:outline-[#6B8EFF] whitespace-nowrap"
              >
                {copy.ctaSecondary}
              </Link>
            </div>
          </MotionReveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
