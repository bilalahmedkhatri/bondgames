import type { MetadataRoute } from 'next';
import { absoluteUrl, isPreview } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // General search engine web crawlers (Google, Bing, DuckDuckGo, etc.)
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/games?*',
          '/news?*',
        ],
      },
      // Explicit permissions and scope for AI Search & LLM Crawlers
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-Web',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
          'Amazonbot',
          'cohere-ai',
          'CCBot',
        ],
        allow: '/',
        disallow: [
          '/api/',
          '/games?*',
          '/news?*',
        ],
      },
    ],
    ...(isPreview ? {} : { sitemap: absoluteUrl('/sitemap.xml') }),
  };
}
