import {
  GROWTH_NODE_MAP,
  type GrowthNodeId,
} from '@/components/growth-network/config/growth-nodes';
import type { SiteLang } from '@/components/site/SitePreferencesProvider';
import {
  ABOUT_STANDARDS,
  CASE_STUDIES,
  CONTACT_FAQ,
  ENGAGEMENT_STEPS,
  PORTFOLIO_CATEGORIES,
  SERVICE_STAGE_DETAILS,
  SERVICES_FAQ,
  TEAM_MEMBERS,
  type CaseStudy,
  type FaqItem,
  type PortfolioCategory,
  type ServiceStageDetail,
} from '@/lib/site-data';

export interface GrowthNodeLocalizedCopy {
  readonly label: string;
  readonly headline: string;
  readonly concept: string;
  readonly capabilityDetail: string;
}

const GROWTH_NODES_EN: Readonly<Record<GrowthNodeId, GrowthNodeLocalizedCopy>> = {
  foundation: {
    label: 'Foundation',
    headline: 'Build a durable structure for long-term growth.',
    concept:
      'Business architecture, value proposition clarity, and digital infrastructure readiness before scaling.',
    capabilityDetail:
      'Aligns product architecture, commercial priorities, and technical infrastructure before increasing acquisition spend.',
  },
  presence: {
    label: 'Brand Presence',
    headline: 'Establish a distinct position in the market.',
    concept:
      'Sharp market positioning, cohesive digital identity, and focused visibility among decision-makers.',
    capabilityDetail:
      'Unifies visual identity, brand messaging, and key channel presence around real market demand and differentiation.',
  },
  connection: {
    label: 'Connection',
    headline: 'Build durable trust across every touchpoint.',
    concept:
      'Trust architecture, consistent engagement, and purposeful touchpoints along the customer journey.',
    capabilityDetail:
      'Turns initial awareness into lasting credibility through precise content, lifecycle communication, and cohesive UX.',
  },
  conversion: {
    label: 'Conversion',
    headline: 'Turn audience engagement into measurable revenue.',
    concept:
      'Clear decision paths, reduced friction, and disciplined alignment toward commercial action.',
    capabilityDetail:
      'Connects incoming demand to qualified pipeline and measurable revenue through engineered funnels and UX.',
  },
  optimization: {
    label: 'Optimization',
    headline: 'Strengthen the operating systems behind performance.',
    concept:
      'Operational efficiency, continuous workflow calibration, and structured improvement cycles.',
    capabilityDetail:
      'Refines workflows, handoffs, and resource allocation so every cycle increases efficiency instead of complexity.',
  },
  expansion: {
    label: 'Expansion',
    headline: 'Scale proven channels into new market capacity.',
    concept:
      'Structured entry into new segments and disciplined scaling of validated acquisition models.',
    capabilityDetail:
      'Extends validated growth models into adjacent market segments, complementary channels, and new revenue lines.',
  },
  intelligence: {
    label: 'Intelligence',
    headline: 'Connect data, systems, and executive decisions.',
    concept:
      'Data governance, live feedback loops, and unified decision visibility across every pillar.',
    capabilityDetail:
      'Unifies performance telemetry across all seven pillars so leadership decisions rely on live system evidence.',
  },
};

export function getGrowthNodeCopy(
  nodeId: GrowthNodeId,
  lang: SiteLang,
): GrowthNodeLocalizedCopy {
  if (lang === 'en') return GROWTH_NODES_EN[nodeId];
  const node = GROWTH_NODE_MAP[nodeId];
  return {
    label: node.faName,
    headline: node.headline,
    concept: node.concept,
    capabilityDetail: node.capabilityDetail,
  };
}

export interface JourneyStageLocalizedCopy {
  readonly title: string;
  readonly headline: string;
  readonly description: string;
}

const JOURNEY_NON_NODE_EN: Readonly<Record<string, JourneyStageLocalizedCopy>> = {
  hero: {
    title: 'Starting Point',
    headline: 'An ascending path to growth, engineered in a minimal digital space.',
    description:
      'Scroll along a connected technological trajectory across seven core stages—from foundation and brand presence to conversion, optimization, expansion, and unified intelligence.',
  },
  pathway: {
    title: 'Pathway Begins',
    headline: 'Growth is never a scattered tactic; it is a continuous ascending system.',
    description:
      'Along this trajectory, each discipline is structured, stabilized, and connected to form an integrated operating engine for your business.',
  },
  ecosystem: {
    title: 'Connected System',
    headline: 'One connected system, built for sustainable growth.',
    description:
      'All seven disciplines converge at the summit through 11 structural connections, forming a measurable, self-reinforcing growth engine.',
  },
  destination: {
    title: 'Your Next Step',
    headline: 'Ready to architect your organization’s next stage of growth?',
    description:
      'Explore our full discipline breakdown, review real client outcomes, or schedule a focused diagnostic session below.',
  },
};

export function getJourneyStageCopy(
  stage: { id: string; nodeId?: GrowthNodeId; title: string; headline: string; description: string },
  lang: SiteLang,
): JourneyStageLocalizedCopy {
  if (lang === 'fa') {
    return {
      title: stage.title,
      headline: stage.headline,
      description: stage.description,
    };
  }
  if (stage.nodeId) {
    const nodeCopy = GROWTH_NODES_EN[stage.nodeId];
    return {
      title: nodeCopy.label,
      headline: nodeCopy.headline,
      description: nodeCopy.concept,
    };
  }
  return (
    JOURNEY_NON_NODE_EN[stage.id] ?? {
      title: stage.title,
      headline: stage.headline,
      description: stage.description,
    }
  );
}

const PORTFOLIO_CATEGORIES_EN: readonly PortfolioCategory[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'foundation', label: 'Foundation & Product' },
  { id: 'brand', label: 'Brand & Presence' },
  { id: 'growth', label: 'Conversion & Growth' },
  { id: 'intelligence', label: 'Data & Intelligence' },
] as const;

export function getLocalizedCategories(lang: SiteLang): readonly PortfolioCategory[] {
  return lang === 'en' ? PORTFOLIO_CATEGORIES_EN : PORTFOLIO_CATEGORIES;
}

const CASE_STUDIES_EN: Readonly<Record<string, Omit<CaseStudy, 'slug' | 'index' | 'category' | 'image' | 'linkedStages'>>> = {
  'parspay-architecture': {
    title: 'Merchant Onboarding & Core Architecture Redesign for ParsPay',
    client: 'ParsPay',
    industry: 'Enterprise Fintech & Payments',
    year: '2024',
    duration: '6 Months',
    categoryLabel: 'Foundation & Product',
    summary:
      'Streamlined merchant onboarding and unified backend product workflows to eliminate drop-off and expand processing capacity.',
    headlineMetric: '+142% Merchant Onboarding Completion in 4 Months',
    imageAlt: 'Modern dark glass architectural facade of a fintech headquarters at twilight',
    metrics: [
      {
        value: '+142%',
        label: 'Merchant Onboarding Completion',
        context: 'Within 4 months following the new release',
      },
      {
        value: '-48%',
        label: 'Account Activation Time',
        context: 'Reduced from 11 business days to under 5.5 days',
      },
      {
        value: '99.94%',
        label: 'Peak Service Stability',
        context: 'Measured across Q4 transaction volume',
      },
    ],
    beforeAfter: [
      {
        label: 'Merchant Onboarding Completion',
        beforeValue: '36%',
        afterValue: '87%',
        beforePct: 36,
        afterPct: 87,
        deltaLabel: '+142%',
        note: 'Complement of the 64% initial drop-off after launching the 3-step verification flow',
      },
      {
        label: 'Account Activation Time',
        beforeValue: '11.0d',
        afterValue: '5.5d',
        beforePct: 100,
        afterPct: 50,
        deltaLabel: '-48%',
        lowerIsBetter: true,
        note: 'Average approval lead time cut from 11 business days to under 5.5 days',
      },
      {
        label: 'Onboarding Drop-Off Rate',
        beforeValue: '64%',
        afterValue: '13%',
        beforePct: 64,
        afterPct: 13,
        deltaLabel: '-51 pts',
        lowerIsBetter: true,
        note: 'Eliminated duplicate verification forms and surfaced live review status',
      },
      {
        label: 'Onboarding Support Ticket Load',
        beforeValue: '100 idx',
        afterValue: '47 idx',
        beforePct: 100,
        afterPct: 47,
        deltaLabel: '-53%',
        lowerIsBetter: true,
        note: 'Ticket volume indexed to pre-redesign baseline across the operations desk',
      },
    ],
    challenge:
      'Despite strong enterprise market share, ParsPay was losing 64% of prospective merchants during onboarding. Fragmented verification forms, opaque approval status, and handoff gaps between engineering and operations wasted a large portion of acquisition spend.',
    architecture:
      'Before spending another dollar on acquisition, we redesigned the onboarding journey as one coherent system. Identity verification was restructured into 3 transparent steps with live feedback, API documentation was standardized, and an internal telemetry view surfaced approval bottlenecks in real time.',
    outcome:
      'Onboarding completion more than doubled within four months, onboarding-related support tickets dropped by 53%, and the commercial team expanded monthly merchant activation without adding headcount.',
    deliverables: [
      'End-to-end onboarding funnel diagnostic and product architecture roadmap',
      'Redesigned merchant registration and verification UX',
      'Standardized merchant API documentation and integration flow',
      'Live operational bottleneck monitoring dashboard',
    ],
    quote: {
      text: 'Instead of pitching expensive campaigns, NOORATEAM fixed the exact structural leak holding back our growth. The impact showed up immediately in both revenue and operational calm.',
      author: 'Mehdi Radfar',
      role: 'Head of Product, ParsPay',
    },
  },
  'ark-industrial-brand': {
    title: 'B2B Market Positioning & Digital Identity for Ark Industrial',
    client: 'Ark Industrial',
    industry: 'Architectural & Industrial B2B Hardware',
    year: '2024',
    duration: '4 Months',
    categoryLabel: 'Brand & Presence',
    summary:
      'Repositioned an industrial manufacturer for enterprise buyers with a precision digital identity and searchable technical catalog.',
    headlineMetric: '+210% Qualified Enterprise Leads in 5 Months',
    imageAlt: 'Minimalist architectural dark hardware samples arranged on matte slate stone',
    metrics: [
      {
        value: '+210%',
        label: 'Qualified Enterprise Inquiries',
        context: '5-month comparison after brand relaunch',
      },
      {
        value: '3.2x',
        label: 'Technical Catalog Engagement',
        context: 'Average architect dwell time on spec pages',
      },
      {
        value: '18',
        label: 'New Distribution Partnerships',
        context: 'Signed across two consecutive quarters',
      },
    ],
    beforeAfter: [
      {
        label: 'Qualified Enterprise Inquiries',
        beforeValue: '100 idx',
        afterValue: '310 idx',
        beforePct: 32,
        afterPct: 100,
        deltaLabel: '+210%',
        note: 'Inbound RFP lift from architecture studios and contractors over 5 months',
      },
      {
        label: 'Technical Catalog Engagement',
        beforeValue: '1.0x',
        afterValue: '3.2x',
        beforePct: 31,
        afterPct: 100,
        deltaLabel: '+220%',
        note: 'Average architect dwell time on structured engineering specification pages',
      },
      {
        label: 'New Distribution Partnerships',
        beforeValue: '0',
        afterValue: '18',
        beforePct: 4,
        afterPct: 100,
        deltaLabel: '+18',
        note: 'Contracts closed across the two consecutive quarters after relaunch',
      },
    ],
    challenge:
      'Ark Industrial produced high-precision architectural hardware, but its digital presence did not reflect its engineering rigor. Architects and contractors had to make manual phone calls to obtain technical specifications, weakening differentiation in major tenders.',
    architecture:
      'We repositioned the brand around engineering precision and technical transparency. We delivered a unified digital design system, a filterable technical specification catalog, and a dedicated sample and quote request pathway tailored to architecture studios.',
    outcome:
      'Within five months, Ark Industrial shifted from a traditional manufacturer to a trusted specification partner for architecture firms, driving a sustained lift in high-value inbound RFPs.',
    deliverables: [
      'B2B market positioning strategy and brand messaging architecture',
      'Digital brand identity and unified component design system',
      'Searchable online catalog with structured engineering spec sheets',
      'Dedicated inquiry pathway for architects and enterprise contractors',
    ],
    quote: {
      text: 'We used to spend half of every first meeting proving our engineering credibility. Today, our website and technical identity establish that trust before the first call.',
      author: 'Elham Kiani',
      role: 'Marketing Director, Ark Industrial',
    },
  },
  'kalapro-conversion-engine': {
    title: 'B2B Checkout Architecture & Conversion Optimization for KalaPro',
    client: 'KalaPro',
    industry: 'B2B E-Commerce & Wholesale',
    year: '2025',
    duration: '5 Months',
    categoryLabel: 'Conversion & Growth',
    summary:
      'Re-engineered wholesale checkout flows, clarified tiered pricing, and aligned acquisition landing pages with buyer intent.',
    headlineMetric: '+68% B2B Cart Conversion Rate in 3 Months',
    imageAlt: 'Modern minimalist dark showroom with linear architectural lighting',
    metrics: [
      {
        value: '+68%',
        label: 'B2B Cart Conversion Rate',
        context: 'Within 3 months of funnel overhaul',
      },
      {
        value: '+39%',
        label: 'Repeat Order Value',
        context: 'Driven by the streamlined quick-reorder flow',
      },
      {
        value: '-34%',
        label: 'Customer Acquisition Cost',
        context: 'Through aligned landing pages and channel tuning',
      },
    ],
    beforeAfter: [
      {
        label: 'B2B Cart Conversion Rate',
        beforeValue: '29%',
        afterValue: '49%',
        beforePct: 29,
        afterPct: 49,
        deltaLabel: '+68%',
        note: 'Lift achieved after clarifying tiered pricing and moving to 2-step checkout',
      },
      {
        label: 'Cart Abandonment Rate',
        beforeValue: '71%',
        afterValue: '51%',
        beforePct: 71,
        afterPct: 51,
        deltaLabel: '-20 pts',
        lowerIsBetter: true,
        note: 'Reduced friction during formal invoicing and delivery scheduling steps',
      },
      {
        label: 'Repeat Order Value Index',
        beforeValue: '100 idx',
        afterValue: '139 idx',
        beforePct: 72,
        afterPct: 100,
        deltaLabel: '+39%',
        note: 'Driven by the streamlined quick-reorder workflow for wholesale accounts',
      },
      {
        label: 'Customer Acquisition Cost (CAC)',
        beforeValue: '100 idx',
        afterValue: '66 idx',
        beforePct: 100,
        afterPct: 66,
        deltaLabel: '-34%',
        lowerIsBetter: true,
        note: 'Lower blended acquisition cost from intent-aligned landing pages',
      },
    ],
    challenge:
      'KalaPro’s traffic was growing steadily, yet B2B checkout conversion remained flat. Unclear volume pricing tiers, ambiguous invoicing steps, and the absence of a fast repeat-order workflow led to a 71% cart abandonment rate.',
    architecture:
      'Grounded in real buyer behavior analysis, we rebuilt product pages with transparent volume pricing tables and clear fulfillment windows. Enterprise checkout was simplified to two steps, paired with automated reorder reminders for recurring buyers.',
    outcome:
      'Revenue per session climbed sharply, acquisition costs dropped as conversion efficiency rose, and repeat B2B orders became a predictable cash-flow engine.',
    deliverables: [
      'Behavioral funnel audit and high-impact drop-off diagnostics',
      'Redesigned wholesale product pages and 2-step enterprise checkout',
      'High-intent landing pages aligned with acquisition channels',
      'Retention and recurring reorder lifecycle automation',
    ],
    quote: {
      text: 'Combining product thinking with real unit-economics discipline helped us unlock a genuine jump in monthly revenue without increasing ad spend.',
      author: 'Sohrab Farhadi',
      role: 'Co-Founder, KalaPro',
    },
  },
  'datmed-intelligence-hub': {
    title: 'Multi-Branch Data Integration & Intelligence Layer for DatMed',
    client: 'DatMed Clinic Network',
    industry: 'Digital Health & Medical Operations',
    year: '2025',
    duration: '7 Months',
    categoryLabel: 'Data & Intelligence',
    summary:
      'Connected 12 clinic branches into one live analytical layer to optimize scheduling capacity, patient retention, and expansion planning.',
    headlineMetric: '+54% Patient Follow-Up Retention in 6 Months',
    imageAlt: 'Smoked architectural glass prisms and precision metal instruments on dark slate',
    metrics: [
      {
        value: '+54%',
        label: 'Patient Follow-Up Retention',
        context: 'Measured over 6 months across all 12 branches',
      },
      {
        value: '12 Branches',
        label: 'Unified Into Live Telemetry',
        context: 'Replaced fragmented weekly manual spreadsheets',
      },
      {
        value: '-62%',
        label: 'Capacity Planning Error',
        context: 'Demand forecasting based on live appointment history',
      },
    ],
    beforeAfter: [
      {
        label: 'Patient Follow-Up Retention',
        beforeValue: '100 idx',
        afterValue: '154 idx',
        beforePct: 65,
        afterPct: 100,
        deltaLabel: '+54%',
        note: 'Measured across all 12 branches over the first 6 months post-launch',
      },
      {
        label: 'Capacity Planning Error',
        beforeValue: '100 idx',
        afterValue: '38 idx',
        beforePct: 100,
        afterPct: 38,
        deltaLabel: '-62%',
        lowerIsBetter: true,
        note: 'Replaced manual weekly spreadsheets with live appointment demand telemetry',
      },
      {
        label: 'Branches Connected to Live Layer',
        beforeValue: '1',
        afterValue: '12',
        beforePct: 8,
        afterPct: 100,
        deltaLabel: '12x',
        note: 'All clinic branches consolidated into one standardized operational data model',
      },
    ],
    challenge:
      'Each DatMed clinic operated on disconnected scheduling and reporting tools. Executive leadership lacked a unified view of room utilization, cancellation drivers, or referral channel ROI—forcing expansion decisions to rely on guesswork.',
    architecture:
      'We established a standardized data model uniting intake systems, patient follow-up records, and financial telemetry. Executive dashboards surfaced branch-level KPIs in real time, connected directly to automated post-visit reminders.',
    outcome:
      'Clinician scheduling, peak-hour allocation, and local marketing budgets became fully data-driven, giving DatMed a repeatable operational blueprint to launch two new branches rapidly.',
    deliverables: [
      'Unified operational and intake data architecture across 12 branches',
      'Live executive KPI reporting and capacity telemetry layer',
      'Automated post-visit follow-up workflows to reduce cancellations',
      'Repeatable branch-readiness and regional expansion playbook',
    ],
    quote: {
      text: 'For the first time, we can see all twelve branches in one clear operational view and base every expansion decision on hard evidence.',
      author: 'Dr. Nahid Sharifi',
      role: 'Operations Director, DatMed Network',
    },
  },
};

export function getLocalizedCaseStudies(lang: SiteLang): readonly CaseStudy[] {
  if (lang === 'fa') return CASE_STUDIES;
  return CASE_STUDIES.map((study) => {
    const en = CASE_STUDIES_EN[study.slug];
    if (!en) return study;
    return {
      ...study,
      ...en,
    };
  });
}

export function getLocalizedCaseStudyBySlug(
  slug: string,
  lang: SiteLang,
): CaseStudy | undefined {
  return getLocalizedCaseStudies(lang).find((study) => study.slug === slug);
}

const SERVICE_STAGE_DETAILS_EN: Readonly<Record<GrowthNodeId, ServiceStageDetail>> = {
  foundation: {
    timeline: '4 to 6 Weeks',
    idealFor:
      'Organizations that need rock-solid product architecture and messaging clarity before scaling acquisition spend.',
    deliverables: [
      'Product architecture audit and prioritized bottleneck roadmap',
      'Core value proposition and market positioning definition',
      'Digital infrastructure standards and technical scale readiness',
    ],
  },
  presence: {
    timeline: '5 to 8 Weeks',
    idealFor:
      'Brands aiming for unmistakable market differentiation and an executive-grade digital identity.',
    deliverables: [
      'Cohesive visual identity and cross-channel communication language',
      'Website and key digital touchpoint architecture',
      'Foundational content architecture and technical SEO structure',
    ],
  },
  connection: {
    timeline: '4 to 6 Weeks',
    idealFor:
      'Teams focused on converting initial visibility into a loyal, high-trust audience.',
    deliverables: [
      'Complete customer journey mapping and touchpoint architecture',
      'Domain-specific content strategy and lifecycle communication',
      'Structured lead-nurturing paths through decision readiness',
    ],
  },
  conversion: {
    timeline: '4 to 6 Weeks',
    idealFor:
      'Businesses generating steady traffic whose conversion rate lags behind true market demand.',
    deliverables: [
      'Behavioral funnel diagnostics and friction-point analysis',
      'Landing page, signup, and checkout or inquiry UX redesign',
      'Controlled A/B testing program for measurable conversion lift',
    ],
  },
  optimization: {
    timeline: 'Quarterly Cadence',
    idealFor:
      'Growing teams facing operational drag, rising acquisition costs, or handoff friction.',
    deliverables: [
      'Cross-functional workflow refinement across product, sales, and support',
      'Acquisition cost reduction and customer retention uplift',
      'Bi-weekly calibration cycles tied to clear operational metrics',
    ],
  },
  expansion: {
    timeline: '6 to 10 Weeks',
    idealFor:
      'Validated brands preparing to enter new segments, channels, or adjacent product lines.',
    deliverables: [
      'Scalable growth playbook built on proven acquisition channels',
      'Adjacent market opportunity analysis and structured entry plan',
      'Architecture for complementary product lines or revenue streams',
    ],
  },
  intelligence: {
    timeline: '6 to 8 Weeks',
    idealFor:
      'Executives seeking unified cross-pillar telemetry and evidence-based decision systems.',
    deliverables: [
      'Unified KPI taxonomy spanning all seven growth disciplines',
      'Live executive dashboards and real-time operational feedback loops',
      'Documented data-driven decision governance for internal teams',
    ],
  },
};

export function getLocalizedServiceDetails(
  lang: SiteLang,
): Readonly<Record<GrowthNodeId, ServiceStageDetail>> {
  return lang === 'en' ? SERVICE_STAGE_DETAILS_EN : SERVICE_STAGE_DETAILS;
}

const ENGAGEMENT_STEPS_EN = [
  {
    index: '01',
    title: 'Root-Cause Diagnostic',
    duration: 'Weeks 1 – 2',
    description:
      'Audit product structure, sales funnel, brand positioning, and live telemetry to isolate the highest-leverage bottleneck.',
  },
  {
    index: '02',
    title: 'Architecture & Roadmap',
    duration: 'Week 3',
    description:
      'Define priority stations, establish measurable success criteria, and sequence delivery into focused, testable phases.',
  },
  {
    index: '03',
    title: 'Synchronized Execution',
    duration: '2-Week Sprints',
    description:
      'Ship coordinated design, product, content, and infrastructure improvements alongside your internal team without disrupting operations.',
  },
  {
    index: '04',
    title: 'Measurement & Calibration',
    duration: 'Monthly Cycle',
    description:
      'Review live commercial outcomes, transfer documented ownership to your team, and calibrate the next growth horizon on hard data.',
  },
] as const;

export function getLocalizedEngagementSteps(lang: SiteLang) {
  return lang === 'en' ? ENGAGEMENT_STEPS_EN : ENGAGEMENT_STEPS;
}

const TEAM_MEMBERS_EN = [
  {
    index: '01',
    name: 'Amir Aghajani',
    role: 'Tech',
    focus:
      'Technical architecture, product engineering, scalable web infrastructure, and intelligent system integration.',
    avatar: '/assets/team/amir-aghajani.jpg',
    initials: 'AA',
  },
  {
    index: '02',
    name: 'Aynaz Nouri',
    role: 'Sales',
    focus:
      'Sales development, conversion funnel design, commercial partnerships, and client growth management.',
    avatar: '/assets/team/aynaz-nouri.jpg',
    initials: 'AN',
  },
  {
    index: '03',
    name: 'Arian Nouri',
    role: 'Marketing',
    focus:
      'Marketing strategy, brand positioning, targeted acquisition, and performance growth campaigns.',
    avatar: null,
    initials: 'AN',
  },
] as const;

export function getLocalizedTeamMembers(lang: SiteLang) {
  return lang === 'en' ? TEAM_MEMBERS_EN : TEAM_MEMBERS;
}

const ABOUT_STANDARDS_EN = [
  {
    title: 'Structure Before Speed',
    detail:
      'We never scale ad spend or acquisition channels before confirming that product infrastructure and conversion paths are ready.',
  },
  {
    title: 'Measurable Standards',
    detail:
      'Every engagement is anchored to concrete numerical benchmarks and clear timelines—never vague vanity promises.',
  },
  {
    title: 'Internal Ownership Transfer',
    detail:
      'Deliverables are not static decks or isolated sites; they are documented operating systems your team owns and evolves.',
  },
  {
    title: 'Focused Senior Roster',
    detail:
      'We partner with a selective number of organizations each quarter so senior leads stay directly hands-on in delivery.',
  },
] as const;

export function getLocalizedAboutStandards(lang: SiteLang) {
  return lang === 'en' ? ABOUT_STANDARDS_EN : ABOUT_STANDARDS;
}

const SERVICES_FAQ_EN: readonly FaqItem[] = [
  {
    id: 'faq-single-stage',
    question: 'Do we need to implement all seven growth stations at once?',
    answer:
      'No. The seven-stage model is a diagnostic map so structural connections are never lost. In practice, after our initial assessment, we begin directly with the 1 or 2 stations representing your highest-impact bottleneck today.',
  },
  {
    id: 'faq-team-collaboration',
    question: 'How does NOORATEAM collaborate with our internal product or marketing team?',
    answer:
      'We work alongside your internal team rather than replacing it. We lead architecture, design standards, and specialized execution while maintaining weekly syncs and clear documentation handoffs.',
  },
  {
    id: 'faq-timeline',
    question: 'When do organizations typically see measurable results?',
    answer:
      'Initial structural diagnostics and prioritized roadmaps are delivered within the first 2 weeks. Depending on scope, measurable lift in conversion, lead quality, or operational efficiency typically surfaces within 6 to 12 weeks.',
  },
  {
    id: 'faq-pricing',
    question: 'How are engagements scoped and structured?',
    answer:
      'Depending on organizational needs, partnerships are structured either as fixed-scope milestone phases or quarterly advisory and execution retainers. Transparent scoping follows our initial diagnostic call.',
  },
] as const;

const CONTACT_FAQ_EN: readonly FaqItem[] = [
  {
    id: 'contact-faq-session',
    question: 'What happens during the initial diagnostic session?',
    answer:
      'It is a focused 30–45 minute working conversation with zero sales fluff. We review your current product, acquisition channels, and primary bottlenecks, then outline clear priorities for the next quarter.',
  },
  {
    id: 'contact-faq-nda',
    question: 'Can we sign a mutual NDA before sharing internal metrics?',
    answer:
      'Yes. All organizational data, funnel metrics, and documentation are treated as strictly confidential, and a formal mutual NDA can be executed prior to our first call.',
  },
  {
    id: 'contact-faq-prep',
    question: 'What information is most helpful to include in the form?',
    answer:
      'A few concise lines describing your industry, primary growth bottleneck (such as conversion drop-off, brand repositioning, or fragmented data), and target timeframe are more than enough.',
  },
] as const;

export function getLocalizedServicesFaq(lang: SiteLang): readonly FaqItem[] {
  return lang === 'en' ? SERVICES_FAQ_EN : SERVICES_FAQ;
}

export function getLocalizedContactFaq(lang: SiteLang): readonly FaqItem[] {
  return lang === 'en' ? CONTACT_FAQ_EN : CONTACT_FAQ;
}

export const WHY_NOORATEAM_PILLARS_FA = [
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

export const WHY_NOORATEAM_PILLARS_EN = [
  {
    index: '01',
    title: 'Structure Before Acceleration',
    description:
      'Increasing marketing spend only amplifies what already exists beneath the surface. Before scaling, we harden product architecture, brand clarity, and market positioning.',
    deliverable: 'Growth architecture blueprint and prioritized bottleneck audit before scaling',
  },
  {
    index: '02',
    title: 'Connected Systems Over Isolated Tactics',
    description:
      'Brand presence, audience trust, conversion funnels, and operating workflows are engineered as one system so every channel compounds the performance of the next.',
    deliverable: 'Unified alignment across brand, product, and commercial revenue teams',
  },
  {
    index: '03',
    title: 'Continuous Data Calibration',
    description:
      'Operational intelligence feeds directly back into earlier stages so optimization and expansion into new markets rely on hard evidence rather than assumptions.',
    deliverable: 'Monthly diagnostic cycles and measurable conversion & retention uplift',
  },
] as const;

export function getWhyNoorateamPillars(lang: SiteLang) {
  return lang === 'en' ? WHY_NOORATEAM_PILLARS_EN : WHY_NOORATEAM_PILLARS_FA;
}

export const UI_COPY = {
  fa: {
    nav: {
      home: 'صفحه نخست',
      services: 'خدمات',
      portfolio: 'نمونه‌کارها',
      about: 'درباره ما',
      contact: 'تماس با ما',
      diagnostic: 'عیب‌یابی رشد',
      startConversation: 'شروع گفت‌وگو',
      mainNavAria: 'منوی اصلی',
      mobileNavAria: 'منوی موبایل',
      openMenu: 'باز کردن منو',
      closeMenu: 'بستن منو',
      switchToLight: 'تغییر به تم روشن',
      switchToDark: 'تغییر به تم تیره',
      switchLangLabel: 'EN',
      switchLangAria: 'تغییر زبان سایت به انگلیسی',
    },
    footer: {
      tagline: 'توسعه کسب‌وکار و معماری رشد دیجیتال',
      linksAria: 'لینک‌های فوتر',
      backToTop: 'بالای صفحه',
      backToTopAria: 'بازگشت به بالای صفحه',
    },
    journey: {
      sectionAria: 'مسیر سه‌بعدی تعاملی رشد کسب‌وکار در نوراتیم',
      markersAria: 'نشانگرهای ایستگاه‌های مسیر رشد',
      moveToStage: 'حرکت به ایستگاه',
      heroSub: 'معماری رشد دیجیتال',
      heroDesc:
        'با اسکرول یا کنترل‌های مسیر، هفت ایستگاه کلیدی رشد را از زیرساخت تا هوشمندی یکپارچه دنبال کنید.',
      beginJourney: 'آغاز مسیر رشد',
      skipDirect: 'مشاهده مستقیم خدمات',
      prevStage: 'ایستگاه قبلی',
      nextStage: 'ایستگاه بعدی',
      details: 'جزئیات',
      showDetailsAria: 'نمایش جزئیات ایستگاه',
      collapseDockAria: 'جمع کردن پنل مسیر',
      zenTooltip: 'نمایش کامل صحنه (H)',
      dockAria: 'پنل کنترل و اطلاعات ایستگاه فعال مسیر رشد',
      consult: 'مشاوره',
      startTalk: 'شروع گفت‌وگو',
      fullSystemTopic: 'سیستم جامع و یکپارچه رشد',
      scrubberAria: 'ایستگاه‌های مسیر رشد',
      startNodeLabel: 'نقطه آغاز',
      startNodeTitle: 'آغاز مسیر',
      summitLabel: 'اکوسیستم یکپارچه',
      servicesShort: 'خدمات',
      jumpToServices: 'پرش به خدمات',
      srStagesAria: 'مراحل مسیر رشد سه‌بعدی نوراتیم',
    },
    home: {
      servicesKicker: 'خدمات',
      servicesKickerSub: 'هفت ایستگاه متصل رشد',
      servicesHeading: 'هر تخصص برای اتصال طراحی شده است، نه فعالیت جزیره‌ای.',
      servicesIntro:
        'هر حوزهٔ خدماتی متناظر با یکی از ایستگاه‌های مسیر رشد سه‌بعدی است. می‌توانید هر ایستگاه را روی صحنه سه‌بعدی بازبینی کنید یا جزئیات کامل هر خدمت را ببینید.',
      servicesFullLink: 'مشاهدهٔ صفحهٔ کامل خدمات و فرآیند همکاری',
      inPath: 'در مسیر',
      viewInPathAria: 'مشاهده در مسیر سه‌بعدی',
      connectedTo: 'متصل به:',
      consult: 'مشاوره',
      capstoneSub: 'نقطه همگرایی کل سیستم رشد دیجیتال',
      connectedPillars: 'ارکان متصل',
      structuralLinks: 'پیوندهای ساختاری',
      consultIntelligence: 'مشاوره معماری هوشمند',
      viewInPathBtn: 'مشاهده در مسیر',
      portfolioKicker: 'نمونه‌کارها',
      portfolioKickerSub: 'مطالعات موردی منتخب',
      portfolioHeading: 'نتایج واقعی از اجرای معماری رشد در سازمان‌ها.',
      portfolioAllBtn: 'مشاهدهٔ همهٔ نمونه‌کارها',
      details: 'جزئیات',
      whyKicker: 'چرا نوراتیم',
      whyKickerSub: 'اصول معماری رشد',
      whyHeading: 'تحول واقعی از مسیر ساختار، هم‌راستایی و بهبود مستمر می‌گذرد.',
      whyIntro:
        'نوراتیم به جای ارائهٔ خدمات مقطعی و منفصل، معماری رشد دیجیتال کسب‌وکار را به شکل یک سیستم زنده، قابل سنجش و مقیاس‌پذیر طراحی و هدایت می‌کند.',
      whyFrameworkLabel: 'چارچوب اجرا',
      whyFrameworkValue: 'سیستم ۷ مرحله‌ای متصل',
      whyDecisionLabel: 'مبنای تصمیم‌گیری',
      whyDecisionValue: 'داده و حلقه بازخورد زنده',
      whyAboutLink: 'آشنایی بیشتر با تیم و رویکرد نوراتیم',
      whyDiagnosticLink: 'عیب‌یابی ۲ دقیقه‌ای ایستگاه اولویت شما',
      keyDeliverable: 'خروجی کلیدی:',
    },
    contact: {
      embeddedKicker: 'همکاری با نوراتیم',
      embeddedKickerSub: 'جلسه ارزیابی استراتژیک',
      embeddedHeading: 'مرحلهٔ بعدی مسیر رشد خود را مهندسی کنید.',
      embeddedDesc:
        'نقطهٔ فعلی سازمان خود را با ما در میان بگذارید؛ چه در مرحلهٔ پایه‌گذاری ساختار باشید، چه به دنبال افزایش نرخ تبدیل یا یکپارچه‌سازی داده‌ها و مقیاس‌پذیری.',
      standaloneHeading: 'راه‌های ارتباطی و اطلاعات جلسه',
      standaloneDesc:
        'تمامی درخواست‌ها مستقیماً توسط تیم استراتژی مطالعه می‌شود و پاسخ اولیه همراه با پیشنهاد زمان جلسه ظرف یک روز کاری ارسال می‌گردد.',
      directEmail: 'نشانی ایمیل مستقیم',
      specialties: 'حوزه‌های تخصصی',
      specialtiesVal: 'توسعه کسب‌وکار · جایگاه‌یابی برند · سیستم‌های رشد دیجیتال',
      engagementModel: 'مدل همکاری',
      engagementModelVal: 'ارزیابی ساختار · طراحی معماری یکپارچه · بهینه‌سازی مستمر',
      responseProcess: 'فرآیند پاسخ‌گویی',
      responseProcessVal: 'بررسی مستقیم توسط تیم استراتژی و هماهنگی جلسه ظرف یک روز کاری',
      submittedTitle: 'درخواست جلسه مشاوره ثبت شد.',
      submittedThanks: 'سپاس از شما،',
      submittedReceived: 'درخواست شما برای',
      submittedReceivedAfter: 'دریافت شد و تیم استراتژی از طریق',
      submittedFollowup: 'ظرف یک روز کاری با شما تماس می‌گیرد.',
      sendAnother: 'ارسال درخواست جدید',
      preselectedLabel: 'ایستگاه انتخاب‌شده:',
      dismissNoticeAria: 'بستن اعلان مرحله انتخاب‌شده',
      diagnosticAttachedLabel: 'خلاصهٔ ارزیابی ۷ مرحله‌ای پیوست شد',
      diagnosticReadinessPrefix: 'آمادگی کل:',
      diagnosticVsPeerLabel: 'نسبت به میانگین هم‌تایان:',
      diagnosticClearBtn: 'حذف پیوست ارزیابی',
      diagnosticInviteText: 'مطمئن نیستید کدام ایستگاه گلوگاه اصلی سازمان شماست؟',
      diagnosticInviteCta: 'انجام عیب‌یابی ۲ دقیقه‌ای رشد',
      referenceCodeLabel: 'کد پیگیری موقت:',
      copyReceiptBtn: 'کپی خلاصهٔ درخواست',
      copiedReceiptBtn: 'کپی شد',
      nameLabel: 'نام و نام خانوادگی',
      namePlaceholder: 'مثال: سارا محمدی',
      emailLabel: 'ایمیل کاری',
      companyLabel: 'نام سازمان یا برند',
      companyPlaceholder: 'نام شرکت یا محصول (اختیاری)',
      pillarLabel: 'ایستگاه اولویت فعلی',
      fullSystemOption: 'سیستم جامع و یکپارچه رشد',
      messageLabel: 'شرح کوتاه پروژه یا چالش رشد',
      messagePlaceholder: 'اولویت‌های فعلی، گلوگاه‌های رشد یا بازهٔ زمانی مدنظر خود را بنویسید.',
      confidentialNote: 'گفت‌وگوی محرمانه · بررسی مستقیم توسط تیم استراتژی',
      submitBtn: 'رزرو جلسهٔ مشاوره',
      formAria: 'فرم درخواست جلسه مشاوره',
      errNameRequired: 'لطفاً نام و نام خانوادگی خود را وارد کنید.',
      errNameShort: 'نام واردشده بسیار کوتاه است.',
      errEmailRequired: 'وارد کردن ایمیل کاری الزامی است.',
      errEmailInvalid: 'نشانی ایمیل معتبر نیست (مثال: name@company.com).',
      errMsgRequired: 'لطفاً شرح کوتاهی از نیاز یا چالش رشد بنویسید.',
      errMsgShort: 'حداقل ۱۵ کاراکتر برای درک بهتر نیاز شما بنویسید.',
    },
    subpages: {
      breadcrumbAria: 'مسیر صفحه',
      showing: 'نمایش',
      projectsUnit: 'پروژه',
      filterAria: 'فیلتر دسته‌بندی نمونه‌کارها',
      stationsLabel: 'ایستگاه‌ها:',
      readCaseStudy: 'مطالعهٔ موردی',
      chaptersAria: 'فصل‌های مطالعه موردی',
      fullView: 'نمای کامل',
      prevChapter: 'فصل قبلی',
      nextChapter: 'فصل بعدی',
      chapterLabels: {
        challenge: { kicker: '01 · وضعیت پیشین', title: 'چالش اصلی سازمان', short: 'چالش سازمان' },
        architecture: { kicker: '02 · طراحی و اجرا', title: 'معماری راهکار نوراتیم', short: 'معماری راهکار' },
        outcome: { kicker: '03 · دستاورد تجاری', title: 'نتیجه و اثر پایدار', short: 'نتیجه و اثر' },
      },
      portfolioPage: {
        kicker: 'نمونه‌کارها',
        kickerSub: 'مطالعات موردی و نتایج واقعی',
        title: 'پروژه‌هایی که با معماری دقیق به رشد قابل سنجش رسیدند.',
        description:
          'هر مطالعهٔ موردی نشان می‌دهد چگونه اتصال درست میان زیرساخت، برند، قیف تبدیل و داده، گلوگاه اصلی یک سازمان را برطرف کرده است.',
        caseStudiesStat: 'مطالعات موردی',
        domainsStat: 'حوزه‌های تخصصی',
        ctaTitle: 'چالش مشابهی در ساختار رشد سازمان خود دارید؟',
        ctaDesc:
          'در یک جلسهٔ ارزیابی متمرکز، وضعیت فعلی محصول و قیف رشد شما را بررسی می‌کنیم و اولویت‌های اجرایی را شفاف می‌سازیم.',
        ctaBtn: 'درخواست جلسهٔ ارزیابی',
        diagnosticBtn: 'شروع عیب‌یابی ۷ مرحله‌ای',
      },
      caseStudyDetail: {
        durationPrefix: 'مدت اجرا:',
        startSimilar: 'شروع پروژهٔ مشابه',
        allProjects: 'همه پروژه‌ها',
        deliverablesTitle: 'خروجی‌های تحویلی پروژه',
        activeStagesTitle: 'ایستگاه‌های فعال‌شده در این پروژه',
        inspectIn3D: 'مشاهده در مسیر سه‌بعدی',
        navAria: 'جابه‌جایی میان پروژه‌ها',
        prevProject: 'پروژهٔ قبلی',
        nextProject: 'پروژهٔ بعدی',
      },
      servicesPage: {
        kicker: 'خدمات نوراتیم',
        kickerSub: 'معماری هفت ایستگاه متصل رشد',
        title: 'هر خدمت قطعه‌ای از یک سیستم واحد است، نه پروژه‌ای جداافتاده.',
        description:
          'از تثبیت زیرساخت و هویت برند تا مهندسی قیف تبدیل و یکپارچه‌سازی داده؛ می‌توانید همکاری را دقیقاً از مهم‌ترین گلوگاه فعلی سازمان خود آغاز کنید.',
        ctaPrimary: 'شروع عیب‌یابی ۷ مرحله‌ای',
        ctaSecondary: 'درخواست مشاوره مستقیم',
        quickIndexAria: 'فهرست سریع ایستگاه‌های خدمات',
        srAllServices: 'جزئیات هفت ایستگاه خدمات نوراتیم',
        timelinePrefix: 'بازهٔ معمول:',
        idealForPrefix: 'مناسب برای:',
        directConnectPrefix: 'اتصال مستقیم به:',
        requestStagePrefix: 'درخواست مشاوره برای ایستگاه',
        inspectIn3D: 'مشاهده در مسیر ۳ بعدی',
        engagementKicker: 'فرآیند همکاری',
        engagementKickerSub: 'چهار گام شفاف از تشخیص تا نتیجه',
        engagementHeading: 'همکاری ساختارمند، با فازبندی روشن و خروجی قابل اندازه‌گیری.',
        faqKicker: 'پرسش‌های متداول',
        faqHeading: 'پاسخ به پرسش‌های کلیدی پیش از شروع همکاری.',
        faqDesc:
          'اگر پرسش مشخصی دربارهٔ شرایط سازمان خود دارید، مستقیم در صفحهٔ تماس با ما مطرح کنید تا تیم استراتژی پاسخ دقیق ارائه دهد.',
        faqBtn: 'پرسش مستقیم از تیم',
      },
      aboutPage: {
        kicker: 'درباره ما',
        kickerSub: 'فلسفه، ساختار و تیم نوراتیم',
        title: 'ما به جای تبلیغات مقطعی، سیستم رشد ماندگار می‌سازیم.',
        description:
          'نوراتیم یک آژانس توسعهٔ کسب‌وکار و معماری رشد دیجیتال است که استراتژی، برند، محصول و داده را حول یک مدل هفت‌مرحله‌ای منسجم به هم پیوند می‌دهد.',
        studioAlt: 'فضای استودیوی طراحی و استراتژی نوراتیم با نورپردازی خطی ملایم در غروب',
        studioTitle: 'استودیوی معماری رشد نوراتیم',
        fact1Title: 'ایستگاه متصل رشد',
        fact1Desc: 'از معماری زیرساخت تا لایهٔ هوشمندی داده‌محور',
        fact2Title: 'حوزهٔ تخصصی هم‌راستا',
        fact2Desc: 'فناوری، فروش و بازاریابی در یک تیم واحد',
        fact3Value: 'تیم ارشد',
        fact3Title: 'حضور مستقیم در اجرا',
        fact3Desc: 'تمرکز هم‌زمان بر تعداد محدودی پروژهٔ منتخب در هر فصل',
        storyKicker: 'چرا نوراتیم شکل گرفت',
        storyHeading: 'رشد پایدار از هم‌راستایی می‌آید، نه از ابزارهای پراکنده.',
        storyP1:
          'در بسیاری از سازمان‌ها، تیم طراحی یک زبان دارد، تیم فنی اولویت دیگری را دنبال می‌کند و تیم بازاریابی بودجه را صرف جذب ترافیکی می‌کند که در قیف فروش هدر می‌رود. نوراتیم برای حل همین گسست شکل گرفت.',
        storyP2:
          'ما پیش از هر اقدام اجرایی، تصویر کلان سیستم را می‌بینیم، گلوگاه واقعی را پیدا می‌کنیم و با همراهی تیم داخلی شما ساختاری می‌سازیم که پس از پایان پروژه نیز قابل توسعه و سنجش باقی بماند.',
        standardsLabel: 'استانداردهای کاری ما',
        teamKicker: 'هستهٔ مرکزی تیم',
        teamKickerSub: 'تخصص‌های هم‌راستا',
        teamHeading: 'افرادی که مستقیماً کنار تیم شما قرار می‌گیرند.',
        teamDesc:
          'هر پروژه در نوراتیم توسط راهبران همین سه حوزه (Tech، Sales و Marketing) هدایت می‌شود تا تصمیم‌های فنی، تجاری و بازاریابی از روز اول در یک جهت حرکت کنند.',
        ctaHeading: 'ببینید این رویکرد در پروژه‌های واقعی چه نتیجه‌ای ساخته است.',
        ctaDesc:
          'مطالعات موردی منتخب ما را مرور کنید یا برای گفت‌وگو دربارهٔ سازمان خود وقت ارزیابی رزرو کنید.',
        ctaPrimary: 'شروع گفت‌وگو',
        ctaSecondary: 'مشاهدهٔ نمونه‌کارها',
      },
      contactPage: {
        kicker: 'تماس با ما',
        kickerSub: 'جلسهٔ ارزیابی استراتژیک',
        title: 'مرحلهٔ بعدی مسیر رشد سازمان خود را با ما در میان بگذارید.',
        description:
          'نیاز و نقطهٔ فعلی کسب‌وکار خود را بنویسید تا تیم استراتژی پس از بررسی اولیه، برای هماهنگی جلسهٔ ارزیابی ظرف یک روز کاری با شما تماس بگیرد.',
        faqKicker: 'پیش از جلسهٔ اول',
        faqHeading: 'شفافیت کامل دربارهٔ روند گفت‌وگوی اولیه.',
        faqDesc:
          'جلسهٔ اول کاملاً متمرکز بر شناخت مسئله و تشخیص اولویت‌های واقعی سازمان شماست و هیچ تعهد قراردادی ایجاد نمی‌کند.',
      },
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      portfolio: 'Portfolio',
      about: 'About',
      contact: 'Contact',
      diagnostic: 'Diagnostic',
      startConversation: 'Start a Talk',
      mainNavAria: 'Main navigation',
      mobileNavAria: 'Mobile navigation',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      switchLangLabel: 'FA',
      switchLangAria: 'Switch language to Persian',
    },
    footer: {
      tagline: 'Business Development & Digital Growth Architecture',
      linksAria: 'Footer navigation',
      backToTop: 'Back to top',
      backToTopAria: 'Scroll back to top',
    },
    journey: {
      sectionAria: 'NOORATEAM interactive 3D business growth trajectory',
      markersAria: 'Growth trajectory stage waypoints',
      moveToStage: 'Move to stage',
      heroSub: 'Digital Growth Architecture',
      heroDesc:
        'Scroll or step along seven connected growth stations—from technical foundation to unified operational intelligence.',
      beginJourney: 'Start the Path',
      skipDirect: 'Explore Services',
      prevStage: 'Previous stage',
      nextStage: 'Next stage',
      details: 'Details',
      showDetailsAria: 'Expand stage details',
      collapseDockAria: 'Collapse journey dock',
      zenTooltip: 'Full scene view (H)',
      dockAria: 'Active growth stage controls and overview',
      consult: 'Consult',
      startTalk: 'Start a Talk',
      fullSystemTopic: 'Integrated Full Growth System',
      scrubberAria: 'Growth pathway stations',
      startNodeLabel: 'Starting point',
      startNodeTitle: 'Start of pathway',
      summitLabel: 'Integrated ecosystem',
      servicesShort: 'Services',
      jumpToServices: 'Skip to services',
      srStagesAria: 'NOORATEAM 3D growth journey stages',
    },
    home: {
      servicesKicker: 'Services',
      servicesKickerSub: 'Seven Connected Growth Stations',
      servicesHeading: 'Every discipline is engineered to connect, never operate in silos.',
      servicesIntro:
        'Each discipline maps directly to a station along the 3D growth pathway. Inspect any station inside the 3D view or explore our full service blueprint.',
      servicesFullLink: 'Explore full services & engagement process',
      inPath: 'In 3D',
      viewInPathAria: 'Inspect stage in 3D pathway',
      connectedTo: 'Connected to:',
      consult: 'Consult',
      capstoneSub: 'Convergence point of the entire digital growth system',
      connectedPillars: 'Connected Pillars',
      structuralLinks: 'Structural Links',
      consultIntelligence: 'Consult on Data & Intelligence',
      viewInPathBtn: 'Inspect in 3D',
      portfolioKicker: 'Portfolio',
      portfolioKickerSub: 'Selected Case Studies',
      portfolioHeading: 'Measured outcomes from real growth architecture engagements.',
      portfolioAllBtn: 'View All Case Studies',
      details: 'Case Study',
      whyKicker: 'Why NOORATEAM',
      whyKickerSub: 'Growth Architecture Principles',
      whyHeading: 'Real transformation comes from structure, alignment, and continuous calibration.',
      whyIntro:
        'Rather than delivering fragmented one-off campaigns, NOORATEAM designs and leads your digital growth architecture as one measurable, scalable operating system.',
      whyFrameworkLabel: 'Execution Model',
      whyFrameworkValue: '7-Stage Connected System',
      whyDecisionLabel: 'Decision Basis',
      whyDecisionValue: 'Live Data & Feedback Loops',
      whyAboutLink: 'Meet the team & our operating principles',
      whyDiagnosticLink: 'Run the 2-minute 7-stage diagnostic',
      keyDeliverable: 'Key Deliverable:',
    },
    contact: {
      embeddedKicker: 'Work With NOORATEAM',
      embeddedKickerSub: 'Strategic Diagnostic Session',
      embeddedHeading: 'Engineer the next stage of your organization’s growth.',
      embeddedDesc:
        'Share where your business stands today—whether establishing product foundations, lifting conversion rates, or unifying operational data at scale.',
      standaloneHeading: 'Direct Channels & Session Details',
      standaloneDesc:
        'Every inquiry is reviewed directly by our strategy leads, and an initial response with proposed session times arrives within one business day.',
      directEmail: 'Direct Email',
      specialties: 'Core Disciplines',
      specialtiesVal: 'Business Development · Brand Positioning · Digital Growth Systems',
      engagementModel: 'Engagement Model',
      engagementModelVal: 'Structural Audit · Unified Architecture · Continuous Optimization',
      responseProcess: 'Response Cadence',
      responseProcessVal: 'Reviewed directly by strategy leads within 1 business day',
      submittedTitle: 'Diagnostic session request received.',
      submittedThanks: 'Thank you,',
      submittedReceived: 'Your inquiry regarding',
      submittedReceivedAfter: 'has been received. Our strategy team will reach out via',
      submittedFollowup: 'within one business day.',
      sendAnother: 'Submit Another Request',
      preselectedLabel: 'Selected Station:',
      dismissNoticeAria: 'Dismiss selected stage notice',
      diagnosticAttachedLabel: '7-Stage Diagnostic Summary Attached',
      diagnosticReadinessPrefix: 'System Readiness:',
      diagnosticVsPeerLabel: 'vs Peer Median:',
      diagnosticClearBtn: 'Detach summary',
      diagnosticInviteText: 'Not sure which station is your primary constraint?',
      diagnosticInviteCta: 'Run the 2-minute 7-stage diagnostic',
      referenceCodeLabel: 'Local Reference:',
      copyReceiptBtn: 'Copy Request Summary',
      copiedReceiptBtn: 'Copied',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Sara Mohammadi',
      emailLabel: 'Work Email',
      companyLabel: 'Organization or Brand',
      companyPlaceholder: 'Company or product name (optional)',
      pillarLabel: 'Current Priority Station',
      fullSystemOption: 'Integrated Full Growth System',
      messageLabel: 'Brief Project or Growth Challenge',
      messagePlaceholder:
        'Outline your current priorities, key bottlenecks, or target timeline.',
      confidentialNote: 'Strictly confidential · Direct review by strategy leads',
      submitBtn: 'Schedule Diagnostic Call',
      formAria: 'Consultation request form',
      errNameRequired: 'Please enter your full name.',
      errNameShort: 'The name entered is too short.',
      errEmailRequired: 'Work email is required.',
      errEmailInvalid: 'Please enter a valid email address (e.g. name@company.com).',
      errMsgRequired: 'Please share a brief overview of your project or challenge.',
      errMsgShort: 'Please write at least 15 characters so we understand your context.',
    },
    subpages: {
      breadcrumbAria: 'Breadcrumb navigation',
      showing: 'Showing',
      projectsUnit: 'projects',
      filterAria: 'Filter portfolio by discipline',
      stationsLabel: 'Stations:',
      readCaseStudy: 'Read Case Study',
      chaptersAria: 'Case study chapters',
      fullView: 'Full Read',
      prevChapter: 'Previous Chapter',
      nextChapter: 'Next Chapter',
      chapterLabels: {
        challenge: { kicker: '01 · Prior State', title: 'Core Organizational Challenge', short: 'Challenge' },
        architecture: { kicker: '02 · Design & Delivery', title: 'NOORATEAM Solution Architecture', short: 'Architecture' },
        outcome: { kicker: '03 · Commercial Impact', title: 'Sustained Results & Outcomes', short: 'Outcomes' },
      },
      portfolioPage: {
        kicker: 'Portfolio',
        kickerSub: 'Case Studies & Measured Results',
        title: 'Engagements where architectural clarity unlocked measurable growth.',
        description:
          'Each case study documents how connecting infrastructure, brand positioning, conversion paths, and live data resolved an organization’s primary growth constraint.',
        caseStudiesStat: 'Case Studies',
        domainsStat: 'Core Disciplines',
        ctaTitle: 'Facing a similar constraint in your growth architecture?',
        ctaDesc:
          'In a focused diagnostic session, we review your product, funnel, and data structure to clarify the highest-leverage next steps.',
        ctaBtn: 'Request Diagnostic Session',
        diagnosticBtn: 'Run 7-Stage Diagnostic',
      },
      caseStudyDetail: {
        durationPrefix: 'Duration:',
        startSimilar: 'Start a Similar Project',
        allProjects: 'All Projects',
        deliverablesTitle: 'Key Project Deliverables',
        activeStagesTitle: 'Stations Activated in This Engagement',
        inspectIn3D: 'Inspect in 3D',
        navAria: 'Navigate between case studies',
        prevProject: 'Previous Project',
        nextProject: 'Next Project',
      },
      servicesPage: {
        kicker: 'NOORATEAM Services',
        kickerSub: 'Seven Connected Growth Stations',
        title: 'Every service operates as part of one system, never an isolated task.',
        description:
          'From core infrastructure and brand identity to conversion engineering and unified telemetry—begin directly at your organization’s primary bottleneck.',
        ctaPrimary: 'Run 7-Stage Diagnostic',
        ctaSecondary: 'Direct Consultation',
        quickIndexAria: 'Quick jump to service stations',
        srAllServices: 'Detailed breakdown of NOORATEAM seven service stations',
        timelinePrefix: 'Typical Timeline:',
        idealForPrefix: 'Ideal for:',
        directConnectPrefix: 'Connects directly to:',
        requestStagePrefix: 'Consult on',
        inspectIn3D: 'Inspect in 3D Path',
        engagementKicker: 'Engagement Process',
        engagementKickerSub: 'Four Transparent Phases from Audit to Impact',
        engagementHeading: 'Structured delivery with clear milestones and measurable outcomes.',
        faqKicker: 'Frequently Asked Questions',
        faqHeading: 'Clear answers before starting an engagement.',
        faqDesc:
          'Have a specific question about your organization’s setup? Reach out directly on our contact page and our strategy team will respond promptly.',
        faqBtn: 'Ask Our Strategy Team',
      },
      aboutPage: {
        kicker: 'About Us',
        kickerSub: 'Philosophy, Architecture & Team',
        title: 'Instead of short-lived campaigns, we build durable growth systems.',
        description:
          'NOORATEAM is a business development and digital growth architecture agency uniting strategy, brand, product, and data around a cohesive seven-stage model.',
        studioAlt: 'NOORATEAM minimalist architectural strategy studio in soft twilight lighting',
        studioTitle: 'NOORATEAM Growth Architecture Studio',
        fact1Title: 'Connected Growth Stations',
        fact1Desc: 'Spanning core infrastructure through data-driven intelligence',
        fact2Title: 'Aligned Core Disciplines',
        fact2Desc: 'Tech, sales, and marketing aligned in one team',
        fact3Value: 'Senior Team',
        fact3Title: 'Hands-On Execution',
        fact3Desc: 'Focused on a selective roster of client partnerships each quarter',
        storyKicker: 'Why NOORATEAM Exists',
        storyHeading: 'Sustainable growth comes from alignment, not scattered tools.',
        storyP1:
          'In too many organizations, design speaks one language, engineering prioritizes another, and marketing drives traffic into a leaking funnel. NOORATEAM was founded to close that gap.',
        storyP2:
          'Before executing any tactic, we map the full system, isolate the real constraint, and build alongside your internal team so the architecture remains measurable and extensible long after handoff.',
        standardsLabel: 'Our Operating Standards',
        teamKicker: 'Core Leadership',
        teamKickerSub: 'Aligned Specialties',
        teamHeading: 'The specialists working directly alongside your team.',
        teamDesc:
          'Every engagement is led directly by our three core discipline leads (Tech, Sales, and Marketing) so engineering, revenue, and acquisition move in lockstep from day one.',
        ctaHeading: 'See what this architectural discipline produces in practice.',
        ctaDesc:
          'Browse our selected case studies or schedule a focused session to discuss your organization.',
        ctaPrimary: 'Start a Conversation',
        ctaSecondary: 'Explore Portfolio',
      },
      contactPage: {
        kicker: 'Contact',
        kickerSub: 'Strategic Diagnostic Session',
        title: 'Share the next growth milestone you want to build.',
        description:
          'Outline your organization’s current stage and priorities. Our strategy team will review your note and reply within one business day to schedule an assessment.',
        faqKicker: 'Before Your First Call',
        faqHeading: 'Complete clarity on how the initial conversation works.',
        faqDesc:
          'Our first session focuses strictly on understanding your constraint and clarifying practical priorities—with zero contractual obligation.',
      },
    },
  },
} as const;
