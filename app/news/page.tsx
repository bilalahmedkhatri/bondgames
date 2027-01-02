import React from 'react';
import { pageMetadata } from '@/lib/seo';

import { listPosts, publishedCategories, publishedStoryLinks } from '@/lib/blog/queries';
import { postArticle } from '@/lib/blog/adapter';
import { blogConfig, blogPath } from '@/lib/blog/config';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

import { ArticleCard } from '@/components/ArticleCard';
import { NewsPagination } from '@/components/NewsPagination';
import { ContentDirectory } from '@/components/ContentDirectory';

import Link from 'next/link';

export async function generateMetadata({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const page = Number.parseInt(params.page || '1', 10) || 1;
  const filtered = Boolean((params.category && params.category !== 'all') || page > 1);
  const metadata = pageMetadata({ "title": "Gaming News & Industry Reports", "description": "Read gaming news, hardware reports, game previews, features and industry updates from BondsGame.", "path": "/news", noIndex: filtered });
  if (filtered) delete metadata.alternates;
  return metadata;
}

interface NewsPageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function NewsHubPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const currentCategory = params.category || 'all';
  const requestedPage = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);

  const showDirectory = currentCategory === 'all' && requestedPage === 1;
  const [result, databaseCategories, storyLinks] = await Promise.all([
    listPosts('en', requestedPage, blogConfig.pageSize, currentCategory !== 'all' ? currentCategory : undefined),
    publishedCategories('en'),
    showDirectory ? publishedStoryLinks('en') : Promise.resolve([]),
  ]);

  const allArticles = result.posts.map(post => postArticle(post));
  const visibleSlugs = new Set(allArticles.map(article => article.slug));
  const categories = [{ slug: 'all', name: 'All Dispatches' }, ...databaseCategories];

  return (
    <div className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-8">
      {/* Breadcrumb Navigation */}
      <Breadcrumbs items={[{ label: 'News & Editorial Hub' }]} />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-brand-border pb-6">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-red">
            Gaming Journalism & Dispatches
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
            Gaming News & Industry Reports
          </h1>
          <p className="text-sm text-brand-muted mt-1">
            Breaking updates, investigative reporting, hardware deep-dives, and hands-on impressions.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = currentCategory === cat.slug;
            const href = cat.slug === 'all' ? '/news' : `/news?category=${encodeURIComponent(cat.slug)}`;
            return (
              <Link
                key={cat.slug}
                href={href}
                rel={cat.slug !== 'all' ? 'nofollow' : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all border ${isActive
                  ? 'bg-brand-red text-white border-brand-red shadow-lg shadow-brand-red/20'
                  : 'bg-brand-surface text-brand-muted border-brand-border hover:text-white hover:border-slate-700'
                  }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Article Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-cyan" />
            <span>
              {currentCategory === 'all' ? 'Latest Stories' : `${currentCategory} Coverage`}
            </span>
            <span className="text-xs font-mono text-brand-muted font-normal">
              ({result.total} {result.total === 1 ? 'story' : 'stories'})
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allArticles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="feature" />
          ))}
        </div>

        {allArticles.length === 0 && (
          <div className="text-center py-16 bg-brand-surface border border-brand-border rounded-xl">
            <p className="text-brand-muted">No articles found in this category.</p>
            <Link href="/news" className="text-xs font-mono text-brand-cyan hover:underline mt-2 inline-block">
              ← View all stories
            </Link>
          </div>
        )}

        <NewsPagination page={result.page} totalPages={result.totalPages} category={currentCategory} />
      </div>
      <ContentDirectory
        title="More Stories & Guides"
        description="Explore earlier reporting, game guides and hardware coverage."
        items={storyLinks.filter(post => !visibleSlugs.has(post.slug)).map(post => ({ href: blogPath('en', post.slug), title: post.title }))}
      />
    </div>
  );
}
