import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Vazirmatn } from 'next/font/google';
import './globals.css';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-latin',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NOORATEAM — مسیر رشد و معماری توسعه دیجیتال',
  description:
    'نوراتیم؛ آژانس توسعه کسب‌وکار و رشد دیجیتال. تجربه‌ای سه‌بعدی و تعاملی از مسیر رشد کسب‌وکار در هفت مرحله از زیرساخت تا هوشمندی یکپارچه.',
  openGraph: {
    title: 'NOORATEAM — مسیر رشد و معماری توسعه دیجیتال',
    description:
      'مسیر صعودی رشد کسب‌وکار در فضایی دیجیتال، مینیمال و یکپارچه با معماری سه‌بعدی.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NOORATEAM — مسیر رشد و معماری توسعه دیجیتال',
    description:
      'مسیر صعودی رشد کسب‌وکار در فضایی دیجیتال، مینیمال و یکپارچه با معماری سه‌بعدی.',
  },
};

export const viewport: Viewport = {
  themeColor: '#070B18',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#070B18] font-sans text-[#F8FAFC] antialiased selection:bg-[#8B5CF6]/30 selection:text-[#F8FAFC] overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}

