import type { Metadata } from 'next';
import AboutPageClient from '@/components/site/AboutPageClient';

export const metadata: Metadata = {
  title: 'درباره نوراتیم | NOORATEAM',
  description:
    'آشنایی با فلسفه، استانداردهای اجرایی و تیم رهبری نوراتیم در طراحی و پیاده‌سازی سیستم‌های یکپارچهٔ رشد دیجیتال.',
};

export default function AboutPage() {
  return <AboutPageClient />;
}
