import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose', 'mongodb'],
  experimental: {
    // Reuse visited dynamic routes during client navigation so returning to a
    // page does not request its server-rendered payload again for five minutes.
    staleTimes: { dynamic: 300 },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default nextConfig;
