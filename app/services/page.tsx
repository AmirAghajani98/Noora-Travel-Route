import type { Metadata } from 'next';
import ServicesPageClient from '@/components/site/ServicesPageClient';

export const metadata: Metadata = {
  title: 'خدمات و معماری هفت‌مرحله‌ای رشد | NOORATEAM',
  description:
    'تشریح کامل هفت ایستگاه خدمات نوراتیم از زیرساخت و حضور برند تا تبدیل، بهینه‌سازی، مقیاس‌پذیری و هوشمندی داده‌محور همراه با مدل اجرایی همکاری.',
};

export default function ServicesPage() {
  return <ServicesPageClient />;
}
