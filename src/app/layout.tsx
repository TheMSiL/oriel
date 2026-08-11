import type { Metadata, Viewport } from 'next';

import './globals.css';

import { AnalyticsProvider } from '@/components/analytics/analytics-provider';
import { ToastProvider } from '@/components/ui/toast';
import { SITE } from '@/data/site';
import { fontVariables } from '@/lib/fonts';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.nameFull,
  authors: [{ name: SITE.nameFull, url: SITE.url }],
  creator: SITE.nameFull,
  publisher: SITE.nameFull,
  formatDetection: { telephone: true, address: false, email: false },
  alternates: {
    canonical: '/',
    languages: { uk: '/' },
  },
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    siteName: SITE.nameFull,
    url: SITE.url,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f4ef' },
    { media: '(prefers-color-scheme: dark)', color: '#26251f' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={SITE.lang} className={fontVariables} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <AnalyticsProvider>
          <ToastProvider>{children}</ToastProvider>
        </AnalyticsProvider>
      </body>
    </html>
  );
}
