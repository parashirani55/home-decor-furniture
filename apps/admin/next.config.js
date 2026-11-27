/** @type {import('next').NextConfig} */
// On Vercel or standalone domain (e.g. admin.homedecorfurniture.in), basePath is empty.
// On unified cPanel gateway (e.g. shop.homedecorfurniture.in/admin), basePath defaults to '/admin'.
const isStandalone = process.env.VERCEL === '1' || process.env.NEXT_PUBLIC_STANDALONE === 'true';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH !== undefined 
  ? process.env.NEXT_PUBLIC_BASE_PATH 
  : (isStandalone ? '' : '/admin');

const backendUrl = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

const nextConfig = {
  ...(basePath ? { basePath } : {}),
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
  ...(!basePath ? {
    async redirects() {
      return [
        {
          source: '/admin',
          destination: '/',
          permanent: false,
        },
        {
          source: '/admin/:path*',
          destination: '/:path*',
          permanent: false,
        },
      ];
    },
  } : {}),
};

export default nextConfig;
