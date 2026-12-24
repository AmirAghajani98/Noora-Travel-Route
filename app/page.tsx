import JourneySection from '@/components/journey/JourneySection';
import CapabilitiesOverview from '@/components/site/CapabilitiesOverview';
import ContactSection from '@/components/site/ContactSection';
import DiagnosticCtaBanner from '@/components/site/DiagnosticCtaBanner';
import HomeWhySection from '@/components/site/HomeWhySection';
import PortfolioPreviewSection from '@/components/site/PortfolioPreviewSection';
import SiteFooter from '@/components/site/SiteFooter';
import SiteHeader from '@/components/site/SiteHeader';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink transition-colors duration-200">
      <SiteHeader />

      <main>
        {/* Interactive 3D Growth Journey with Stationary Bottom Dock HUD */}
        <JourneySection />

        {/* Services: Seven Connected Growth Disciplines (Balanced 6+1 Bento) */}
        <CapabilitiesOverview />

        {/* Featured Portfolio Preview linking to full /portfolio and case studies */}
        <PortfolioPreviewSection />

        {/* Why NOORATEAM: Asymmetric Architectural Split with Hairline Dividers */}
        <HomeWhySection />

        {/* 7-Stage Diagnostic Discovery & Lead Funnel Banner */}
        <DiagnosticCtaBanner />

        {/* Final Call to Action & Context-Aware Strategy Consultation */}
        <ContactSection />
      </main>

      {/* Shared Quiet Architectural Footer */}
      <SiteFooter topHref="#journey" />
    </div>
  );
}
