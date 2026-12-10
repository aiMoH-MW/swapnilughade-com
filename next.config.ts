import type { NextConfig } from "next";

const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://challenges.cloudflare.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: https:;
  font-src 'self' https://fonts.gstatic.com data:;
  connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.supabase.co https://*.sanity.io https://challenges.cloudflare.com;
  frame-src 'self' https://challenges.cloudflare.com;
  frame-ancestors 'self';
  form-action 'self';
  base-uri 'self';
`.replace(/\n/g, ' ').trim();

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  compress: true,
  outputFileTracingIncludes: {
    '/api/playbooks/founder-author/**': ['./src/assets/playbooks/**/*'],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
  },
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@portabletext/react',
      'clsx',
      'tailwind-merge',
    ],
  },
  async redirects() {
    return [
      {
        source: '/writing/festive-quarter-six-adjustments',
        destination: '/writing/festive-quarter-ad-account-six-adjustments-before-diwali',
        permanent: true,
      },
      {
        source: '/blog/festive-quarter-six-adjustments',
        destination: '/writing/festive-quarter-ad-account-six-adjustments-before-diwali',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/blog/:slug',
        destination: '/writing/:slug',
      },
      {
        source: '/blog',
        destination: '/writing',
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
