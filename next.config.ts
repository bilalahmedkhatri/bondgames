import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  async headers() {
    return [
      {
        source: '/sitemap.xml',
        headers: [
          {
            key: 'CDN-Cache-Control',
            value: 'public, s-maxage=3600, stale-while-revalidate=86400',
          },
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, s-maxage=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/hardware-2', destination: '/hardware', permanent: true },
      { source: '/hardware-detail', destination: '/hardware', permanent: true },
      { source: '/hardware-detail/:slug', destination: '/hardware/:slug', permanent: true },
      { source: '/news/astro-bot-review-joy-of-gaming', destination: '/games/astro-bot', permanent: true },
      { source: '/news/black-myth-wukong-20-million-copies-industry-shift', destination: '/games/black-myth-wukong', permanent: true },
      { source: '/news/nvidia-rtx-5090-specs-benchmark-leak', destination: '/hardware/rtx-5090-vs-4090', permanent: true },
      { source: '/news/gta-vi-leaks-ps5-pro-60fps', destination: '/games/gta-vi', permanent: true },
      { source: '/news/pc-gaming-deals-best-steam-epic-discounts', destination: '/deals', permanent: true },
      { source: '/news/steam-deck-oled-vs-rog-ally-x', destination: '/hardware', permanent: true },
      { source: '/news/monster-hunter-wilds-hands-on-preview', destination: '/games/monster-hunter-wilds', permanent: true },
      { source: '/news/helldivers-2-galactic-war-report-community-victory', destination: '/games/helldivers-2', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      ...(process.env.BLOG_MEDIA_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean).map(value => {
        const url = new URL(value);
        if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid BLOG_MEDIA_ORIGINS');
        return { protocol: 'https' as const, hostname: url.hostname, port: url.port, pathname: '/**', search: '' };
      }),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
