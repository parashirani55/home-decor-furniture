/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/admin',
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
        destination: 'https://varina-api.onrender.com/api/:path*',
      },
      {
        source: '/uploads/:path*',
        destination: 'https://varina-api.onrender.com/uploads/:path*',
      },
    ];
  },
};

export default nextConfig;
