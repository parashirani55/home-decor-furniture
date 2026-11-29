import type { Metadata, Viewport } from 'next';
import './globals.css';
import MobileBottomNav from './components/MobileBottomNav';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#173F35',
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://homedecorfurniture.in';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Home Decor Furniture | We Furnish Your Dream (Since 1977)',
    template: '%s | Home Decor Furniture',
  },
  description:
    'Handcrafted luxury furniture atelier in Rajkot, Gujarat since 1977. Specializing in seasoned solid Saagwood (Teakwood), Jindal Grade 304 Stainless Steel, bespoke dining sets, royal jhullas, sofas, and bedroom suites.',
  keywords: [
    'Home Decor Furniture',
    'Rajkot furniture',
    'luxury furniture Gujarat',
    'solid Saagwood furniture',
    'solid teak wood furniture',
    'Sheesham furniture',
    'SS 304 furniture Rajkot',
    'sofa collection',
    'royal jhullas',
    'wooden swings Rajkot',
    'dining table set 6 seater',
    'custom furniture manufacturer',
    'bespoke furniture atelier',
    'homedecorfurniture.in',
  ],
  authors: [{ name: 'Home Decor Furniture Atelier' }],
  creator: 'Home Decor Furniture',
  publisher: 'Home Decor Furniture Atelier Pvt. Ltd.',
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
  alternates: {
    canonical: 'https://homedecorfurniture.in',
  },
  verification: {
    google: 'tYGfLKYs65FjbCY9h586ZKyh_dwFenY18etuGAv4Z68',
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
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
    title: 'Home Decor Furniture | We Furnish Your Dream (Since 1977)',
    description:
      'Designing timeless spaces, one piece at a time. Over 48 years of artisan woodworking excellence in Rajkot, Gujarat.',
    type: 'website',
    url: 'https://homedecorfurniture.in',
    siteName: 'Home Decor Furniture',
    locale: 'en_IN',
    images: [
      {
        url: 'https://homedecorfurniture.in/images/hero-banner.jpg',
        width: 1200,
        height: 630,
        alt: 'Home Decor Furniture Atelier Rajkot',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Home Decor Furniture | We Furnish Your Dream (Since 1977)',
    description:
      'Handcrafted luxury furniture atelier in Rajkot, Gujarat. Kiln-dried solid Saagwood, SS 304, bespoke dining, jhullas & sofas.',
    images: ['https://homedecorfurniture.in/images/hero-banner.jpg'],
  },
};

const jsonLdSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['FurnitureStore', 'LocalBusiness', 'Organization'],
      '@id': 'https://homedecorfurniture.in/#store',
      name: 'Home Decor Furniture',
      alternateName: 'Home Decor Atelier Rajkot',
      url: 'https://homedecorfurniture.in',
      logo: 'https://homedecorfurniture.in/images/home-decor-logo.png',
      image: 'https://homedecorfurniture.in/images/hero-banner.jpg',
      description:
        'Handcrafted luxury furniture atelier specializing in seasoned solid Saagwood (Teakwood) and architectural Jindal Grade 304 Stainless Steel since 1977 in Rajkot, Gujarat.',
      foundingDate: '1977',
      telephone: '+917600320003',
      email: 'contact@homedecorfurniture.in',
      priceRange: '₹₹₹',
      currenciesAccepted: 'INR',
      paymentAccepted: 'Cash, Credit Card, UPI, Net Banking, Razorpay',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '150 Feet Ring Road',
        addressLocality: 'Rajkot',
        addressRegion: 'Gujarat',
        postalCode: '360007',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 22.2858,
        longitude: 70.7744,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '10:00',
          closes: '20:30',
        },
      ],
      sameAs: [
        'https://maps.google.com/?q=Home+Decor+Furniture+Rajkot+Gujarat',
        'https://wa.me/917600320003',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://homedecorfurniture.in/#website',
      url: 'https://homedecorfurniture.in',
      name: 'Home Decor Furniture',
      publisher: {
        '@id': 'https://homedecorfurniture.in/#store',
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://homedecorfurniture.in/products?search={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="google-site-verification" content="tYGfLKYs65FjbCY9h586ZKyh_dwFenY18etuGAv4Z68" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body>
        {children}
        <MobileBottomNav />
      </body>
    </html>
  );
}
