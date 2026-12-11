import Link from 'next/link';

interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

interface SubpageHeaderProps {
  kicker: string;
  kickerSub?: string;
  title: string;
  description: string;
  breadcrumbs?: readonly BreadcrumbItem[];
  aside?: React.ReactNode;
}

export default function SubpageHeader({
  kicker,
  kickerSub,
  title,
  description,
  breadcrumbs,
  aside,
}: SubpageHeaderProps) {
  return (
    <section
      id="top"
      className="relative border-b border-white/[0.08] bg-[#070B18] pb-14 pt-28 sm:pb-18 sm:pt-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="مسیر صفحه"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]"
          >
            {breadcrumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-2">
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="transition-colors duration-150 hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A78BFA]"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#CBD5E1]">{crumb.label}</span>
                )}
                {idx < breadcrumbs.length - 1 && (
                  <span className="text-white/25" aria-hidden="true">
                    /
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className={aside ? 'lg:col-span-8' : 'lg:col-span-9'}>
            <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#CBD5E1]">
              <span>{kicker}</span>
              {kickerSub && (
                <>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#94A3B8]">{kickerSub}</span>
                </>
              )}
            </p>

            <h1 className="mt-4 font-display text-[clamp(2rem,3.8vw,3.25rem)] font-semibold leading-[1.2] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
              {title}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-[#B8C4D8] sm:text-base">
              {description}
            </p>
          </div>

          {aside && <div className="lg:col-span-4">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
