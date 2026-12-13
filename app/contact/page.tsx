import type { Metadata } from 'next';
import ContactPageClient from '@/components/site/ContactPageClient';

export const metadata: Metadata = {
  title: 'تماس با ما و رزرو جلسهٔ مشاوره | NOORATEAM',
  description:
    'ثبت درخواست جلسهٔ ارزیابی استراتژیک با تیم نوراتیم؛ بررسی ساختار رشد، برند، تبدیل و یکپارچه‌سازی داده‌های سازمان.',
};

interface ContactPageProps {
  searchParams: Promise<{ topic?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const resolvedParams = await searchParams;
  const initialTopic =
    typeof resolvedParams.topic === 'string' ? resolvedParams.topic : undefined;

  return <ContactPageClient initialTopic={initialTopic} />;
}
