import type { Metadata, Viewport } from 'next';
import { Amiri, JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ToastProvider';
import { SawaBotFloating } from '@/components/SawaBotFloating';
import { PwaRegistrar } from '@/components/PwaRegistrar';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap'
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap'
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap'
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-arabic',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'SAWA ISC | Sekolah Islam Terpadu (KB & SD) - Yayasan Al Umm Tabalong',
  description:
    'Portal Resmi Sekolah Islam Terpadu SAWA ISC (Kelompok Bermain & Sekolah Dasar) di bawah Yayasan Al Umm Tabalong: Aqidah Shahihah, Adab, Tahfidz Al-Qur\'an, dan Kurikulum Terpadu.',
  manifest: '/manifest.json',
  icons: {
    icon: '/images/logo-sawa.png',
    apple: '/images/logo-sawa.png'
  }
};

export const viewport: Viewport = {
  themeColor: '#0B3B24'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`scroll-smooth ${plusJakarta.variable} ${playfair.variable} ${jetbrainsMono.variable} ${amiri.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-white text-slate-900 font-sans antialiased selection:bg-[#064E3B] selection:text-white"
      >
        <ToastProvider>
          <PwaRegistrar />
          {children}
          <SawaBotFloating />
        </ToastProvider>
      </body>
    </html>
  );
}
