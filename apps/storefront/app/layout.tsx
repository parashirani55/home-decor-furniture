import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#173F35',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'Home Decor Furniture | We Furnish Your Dream (Since 1977)',
  description:
    'Explore handcrafted luxury furniture at Home Decor Furniture (Since 1977, Rajkot, Gujarat). Designing timeless spaces, one piece at a time.',
  keywords: [
    'Home Decor Furniture',
    'Rajkot furniture',
    'luxury furniture',
    'solid wood furniture',
    'sofa collection',
    'center table',
    'dinning set',
    'royal jhullas',
    'restaurant furniture',
    'bespoke furniture gujarat',
    'homedecorfurniture.in',
  ],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'Home Decor Furniture | We Furnish Your Dream',
    description:
      'Designing timeless spaces, one piece at a time. Over 48 years of furniture excellence in Rajkot, Gujarat.',
    type: 'website',
    url: 'https://homedecorfurniture.in',
    siteName: 'Home Decor Furniture',
    images: [
      {
        url: '/images/home-decor-logo.png',
        width: 1200,
        height: 630,
        alt: 'Home Decor Furniture',
      },
    ],
  },
};

import MobileBottomNav from './components/MobileBottomNav';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body>
        {children}
        <MobileBottomNav />
      </body>
    </html>
  );
}
