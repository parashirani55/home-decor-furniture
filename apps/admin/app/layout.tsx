import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#121316',
};

export const metadata: Metadata = {
  title: 'Varina Furniture | Executive Administration Dashboard',
  description: 'Centralized administration for products, inventory, orders, staff members, and bespoke commissions.',
  icons: {
    icon: [
      { url: '/varina-favicon.png', sizes: '150x150', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/varina-favicon.png',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: '#121316', color: '#F8F6F2' }}>
        {children}
      </body>
    </html>
  );
}
