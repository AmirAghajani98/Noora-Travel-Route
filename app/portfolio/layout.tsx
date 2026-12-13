import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';

interface PortfolioLayoutProps {
  children: React.ReactNode;
}

/**
 * Keeps the header and footer mounted across /portfolio and /portfolio/[slug]
 * so route transitions inside template.tsx animate only the page content with zero header flicker.
 */
export default function PortfolioLayout({ children }: PortfolioLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink transition-colors duration-200">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
