import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CaseStudyDetailClient from '@/components/site/CaseStudyDetailClient';
import { CASE_STUDIES, getCaseStudyBySlug } from '@/lib/site-data';

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    return { title: 'پروژه یافت نشد | NOORATEAM' };
  }
  return {
    title: `${study.title} | NOORATEAM`,
    description: study.summary,
  };
}

export default async function CaseStudyDetailPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);

  if (!study) {
    notFound();
  }

  return <CaseStudyDetailClient slug={study.slug} />;
}
