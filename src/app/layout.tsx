import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Source_Serif_4 } from 'next/font/google';
import './globals.css';
import { site } from '@/config/site';
import { Antet } from '@/components/Antet';
import { Subsol } from '@/components/Subsol';
import { BaraUrgenta } from '@/components/BaraUrgenta';
import { InregistrareSW } from '@/components/InregistrareSW';

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });
const serif = Source_Serif_4({ subsets: ['latin', 'latin-ext'], variable: '--font-serif', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.nume, template: `%s · ${site.nume}` },
  description: site.descriere,
  applicationName: site.nume,
  manifest: '/manifest.webmanifest',
  openGraph: { type: 'website', locale: 'ro_RO', siteName: site.nume, title: site.nume, description: site.descriere },
  icons: { icon: '/pictograma.svg', apple: '/pictograma-192.png' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf9f5' },
    { media: '(prefers-color-scheme: dark)', color: '#161918' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro" className={`${inter.variable} ${serif.variable}`}>
      <body className="min-h-dvh pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#continut" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-antracit focus:px-4 focus:py-2 focus:text-fundal">
          Sari la conținut
        </a>
        <Antet />
        <main id="continut">{children}</main>
        <Subsol />
        <BaraUrgenta />
        <InregistrareSW />
      </body>
    </html>
  );
}
