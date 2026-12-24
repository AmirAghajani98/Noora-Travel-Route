import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Vazirmatn } from 'next/font/google';
import MotionProvider from '@/components/site/MotionProvider';
import { SitePreferencesProvider } from '@/components/site/SitePreferencesProvider';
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
  icons: {
    icon: '/assets/aistudio/Premium_Logo_Design_for_NOORATEAM_de8d9edc.jpg',
    apple: '/assets/aistudio/Premium_Logo_Design_for_NOORATEAM_de8d9edc.jpg',
  },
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
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B1120' },
    { media: '(prefers-color-scheme: light)', color: '#F7F9FC' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`dark ${vazirmatn.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-canvas font-sans text-ink antialiased transition-colors duration-200 selection:bg-[#2550E5]/20 dark:selection:bg-[#6B8EFF]/25 selection:text-ink overflow-x-hidden"
      >
        <SitePreferencesProvider>
          <MotionProvider>{children}</MotionProvider>
        </SitePreferencesProvider>
      </body>
    </html>
  );
}

