import type { Metadata } from 'next';
import './globals.css';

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

import MobileBottomNav from './components/MobileBottomNav';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" sizes="150x150" href="/varina-favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body>
        {children}
        <MobileBottomNav />
      </body>
    </html>
  );
}
