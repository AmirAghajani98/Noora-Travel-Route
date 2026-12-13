import type { Metadata } from 'next';
import PortfolioPageClient from '@/components/site/PortfolioPageClient';

export const metadata: Metadata = {
  title: 'نمونه‌کارها و مطالعات موردی | NOORATEAM',
  description:
    'مرور پروژه‌های منتخب نوراتیم در حوزهٔ زیرساخت محصول، جایگاه‌یابی برند، مهندسی تبدیل و یکپارچه‌سازی داده‌های سازمانی.',
};

export default function PortfolioPage() {
  return <PortfolioPageClient />;
}
