import type { Metadata } from 'next';
import DiagnosticFlowClient from '@/components/site/DiagnosticFlowClient';

export const metadata: Metadata = {
  title: 'عیب‌یابی ۷ مرحله‌ای رشد کسب‌وکار | NOORATEAM',
  description:
    'ارزیابی تعاملی هفت رکن رشد دیجیتال نوراتیم برای شناسایی گلوگاه اصلی سازمان و دریافت نقشهٔ راه اجرایی سه‌مرحله‌ای.',
};

export default function DiagnosticPage() {
  return <DiagnosticFlowClient />;
}
