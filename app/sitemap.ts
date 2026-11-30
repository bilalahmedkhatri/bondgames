import type { MetadataRoute } from 'next';
import { publishedIndex } from '@/lib/blog/queries';
import { blogUrl } from '@/lib/blog/config';
import { getGames } from '@/lib/db/games';
import { getCreators } from '@/lib/db/creators';
import { getHardwareDetail, getHardwareDetailSlugs } from '@/lib/db/hardware-details';
import { absoluteUrl, isPreview } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isPreview) return [];

  const [articles, games, creators] = await Promise.all([
    publishedIndex(),
    getGames(),
    getCreators(),
  ]);

  const staticPages = [
    { path: '/', changeFrequency: 'daily' as const, priority: 1.0 },
    { path: '/news', changeFrequency: 'daily' as const, priority: 0.9 },
    { path: '/games', changeFrequency: 'daily' as const, priority: 0.9 },
    { path: '/hardware', changeFrequency: 'daily' as const, priority: 0.85 },
    { path: '/creators', changeFrequency: 'daily' as const, priority: 0.85 },
    { path: '/deals', changeFrequency: 'daily' as const, priority: 0.8 },
    { path: '/community', changeFrequency: 'daily' as const, priority: 0.75 },
    { path: '/submit-post', changeFrequency: 'monthly' as const, priority: 0.6 },
    { path: '/advertise', changeFrequency: 'monthly' as const, priority: 0.6 },
    { path: '/media-kit', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/editorial-guidelines', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/affiliate-policy', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/press', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/terms', changeFrequency: 'monthly' as const, priority: 0.3 },
    { path: '/privacy-policy', changeFrequency: 'monthly' as const, priority: 0.3 },
  ];

  return [
    // Static core pages
    ...staticPages.map(page => ({
      url: absoluteUrl(page.path),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),

    // Dynamic news and editorial dispatches
    ...articles.map(article => ({
      url: blogUrl(article.locale, article.slug),
      lastModified: new Date(article.updated_at),
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),

    // Dynamic games catalogue
    ...games.map(game => ({
      url: absoluteUrl(`/games/${game.slug}`),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),

    // Dynamic creator profiles
    ...creators.map(creator => ({
      url: absoluteUrl(`/creators/${creator.slug}`),
      lastModified: creator.updatedAt ? new Date(creator.updatedAt) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),

    // Dynamic hardware comparisons
    ...getHardwareDetailSlugs().map(slug => {
      const detail = getHardwareDetail(slug);
      return {
        url: absoluteUrl(`/hardware/${slug}`),
        lastModified: detail ? new Date(detail.updatedAt) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      };
    }),
  ];
}
