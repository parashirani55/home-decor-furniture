import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#811812',
};

export const metadata: Metadata = {
  title: 'Varina Furniture | We Furnish Your Dream (Since 1977)',
  description:
    'Explore the latest in luxury furniture at Varina Furniture (Since 1977, Rajkot, Gujarat). Designing timeless spaces, one piece at a time.',
  keywords: [
    'Varina Furniture',
    'Rajkot furniture',
    'luxury furniture',
    'solid wood furniture',
    'sofa collection',
    'center table',
    'dinning set',
    'royal jhullas',
    'restaurant furniture',
    'bespoke furniture gujarat',
    'varinafurniture.in',
  ],
  icons: {
    icon: [
      { url: '/varina-favicon.png', sizes: '150x150', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/varina-favicon.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Varina Furniture | We Furnish Your Dream',
    description:
      'Designing timeless spaces, one piece at a time. Over 48 years of furniture excellence in Rajkot, Gujarat.',
    type: 'website',
    url: 'https://varinafurniture.in',
    siteName: 'Varina Furniture',
    images: [
      {
        url: '/images/varina-logo-dark.png',
        width: 1200,
        height: 630,
        alt: 'Varina Furniture',
      },
    ],
  },
};

import { Suspense } from 'react';
import MobileBottomNav from './components/MobileBottomNav';
import NavigationPreloader from './components/NavigationPreloader';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="theme-color" content="#811812" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="icon" type="image/png" sizes="150x150" href="/varina-favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body>
        <Suspense fallback={null}>
          <NavigationPreloader />
        </Suspense>
        {children}
        <MobileBottomNav />
      </body>
    </html>
  );
}
