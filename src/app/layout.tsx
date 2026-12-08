import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { JetBrains_Mono } from 'next/font/google';
import { SHOP_CONFIG } from '@/lib/config';
import { PwaRegister } from '@/components/PwaRegister';
import './globals.css';

const aleo = localFont({
  src: './fonts/Aleo-VariableFont_wght.ttf',
  variable: '--font-aleo',
  weight: '100 900',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: `${SHOP_CONFIG.name} — POS & Financial Analytics`,
  description:
    'Sistem Point of Sale (POS) modern untuk coffee shop dengan kalkulasi HPP otomatis, analitik omset, dan laporan laba rugi harian.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: SHOP_CONFIG.name,
  },
};

export const viewport: Viewport = {
  themeColor: '#601923',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${aleo.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-full bg-[#EFEBDA] text-[#3D190B] selection:bg-[#601923]/20">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
