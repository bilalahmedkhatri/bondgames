import React from 'react';
import { pageMetadata } from '@/lib/seo';

import Link from 'next/link';
import { getGames, getGamesPage, getGameFacets } from '@/lib/db/games';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { GameCard } from '@/components/GameCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { GamesPagination } from '@/components/GamesPagination';
import { ContentDirectory } from '@/components/ContentDirectory';
import { SlidersHorizontal, Gamepad2 } from 'lucide-react';

const PAGE_SIZE = 12;

type GamesParam = 'q' | 'genre' | 'platform' | 'status' | 'sort';

function gamesHref(
  current: Record<GamesParam, string>,
  overrides: Partial<Record<GamesParam, string>> = {},
): string {
  const merged = { ...current, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set('q', merged.q);
  if (merged.genre && merged.genre !== 'all') params.set('genre', merged.genre);
  if (merged.platform && merged.platform !== 'all') params.set('platform', merged.platform);
  if (merged.status && merged.status !== 'all') params.set('status', merged.status);
  if (merged.sort && merged.sort !== 'popular') params.set('sort', merged.sort);
  const query = params.toString();
  return query ? `/games?${query}` : '/games';
}

export async function generateMetadata({ searchParams }: GamesPageProps) {
  const params = await searchParams;
  const page = Number.parseInt(params.page || '1', 10) || 1;
  const filtered = Boolean(params.q?.trim() || [params.genre, params.platform, params.status].some(value => value && value.toLowerCase() !== 'all') || page > 1);
  const metadata = pageMetadata({ "title": "Game Reviews, Platforms & PC Requirements", "description": "Explore game details, ratings, supported platforms and PC system requirements in the BondsGame catalogue.", "path": "/games", noIndex: filtered });
  if (filtered) delete metadata.alternates;
  return metadata;
}

interface GamesPageProps {
  searchParams: Promise<{
    genre?: string;
    platform?: string;
    status?: string;
    sort?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function GameCataloguePage({ searchParams }: GamesPageProps) {
  const params = await searchParams;
  const genre = params.genre || 'all';
  const platform = params.platform || 'all';
  const status = params.status || 'all';
  const sort = params.sort || 'popular';
  const query = params.q || '';
  const requestedPage = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);

  const [result, catalogue] = await Promise.all([
    getGamesPage({
      genre: genre !== 'all' ? genre : undefined,
      platform: platform !== 'all' ? platform : undefined,
      status: status !== 'all' ? status : undefined,
      sort,
      query: query.trim() || undefined,
      page: requestedPage,
      pageSize: PAGE_SIZE,
    }),
    getGames(),
  ]);
  const facets = await getGameFacets(catalogue);

  const { games, total, page, totalPages } = result;
  const visibleSlugs = new Set(games.map(game => game.slug));
  const showDirectory = requestedPage === 1 && !query.trim() && genre.toLowerCase() === 'all' && platform.toLowerCase() === 'all' && status.toLowerCase() === 'all' && sort === 'popular';
  const currentParams = { q: query, genre, platform, status, sort };
  const genres = ['all', ...facets.genres];
  const platforms = ['all', ...facets.platforms];

  return (
    <div className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-8">
      {/* Breadcrumbs */}
      <Breadcrumbs items={[{ label: 'Game Catalogue & Reviews' }]} />

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-brand-border pb-6">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-purple flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5" /> Database & Review Vault
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
            Game Catalogue & Ratings
          </h1>
          <p className="text-sm text-brand-muted mt-1 max-w-2xl">
            Unbiased critical reviews, comprehensive system requirements, and hardware performance breakdowns.
          </p>
        </div>

        {/* Quick Filter Counters */}
        <div className="text-right">
          <span className="text-xs font-mono text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/30 px-3 py-1.5 rounded-lg font-bold">
            {total} {total === 1 ? 'Game' : 'Games'} Found
          </span>
        </div>
      </div>

      {/* Filter and Genre Tabs */}
      <div className="space-y-4">
        {/* Genre Pill Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <span className="text-xs font-mono text-brand-muted shrink-0 flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Genre:
          </span>
          {genres.map((g) => {
            const isActive = genre.toLowerCase() === g.toLowerCase();
            const href = gamesHref(currentParams, { genre: g });
            return (
              <Link
                key={g}
                href={href}
                rel={href.includes('?') ? 'nofollow' : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider shrink-0 transition-all border ${isActive
                  ? 'bg-brand-purple text-white border-brand-purple shadow-lg shadow-brand-purple/20'
                  : 'bg-brand-surface text-brand-muted border-brand-border hover:text-white hover:border-slate-700'
                  }`}
              >
                {g === 'all' ? 'All Genres' : g}
              </Link>
            );
          })}
        </div>

        {/* Platform Pill Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <span className="text-xs font-mono text-brand-muted shrink-0 mr-1">Platform:</span>
          {platforms.map((p) => {
            const isActive = platform.toLowerCase() === p.toLowerCase();
            const href = gamesHref(currentParams, { platform: p });
            return (
              <Link
                key={p}
                href={href}
                rel={href.includes('?') ? 'nofollow' : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider shrink-0 transition-all border ${isActive
                  ? 'bg-brand-cyan/20 text-brand-cyan border-brand-cyan/60 shadow-lg shadow-brand-cyan/20'
                  : 'bg-brand-surface text-brand-muted border-brand-border hover:text-white hover:border-slate-700'
                  }`}
              >
                {p === 'all' ? 'All Systems' : p}
              </Link>
            );
          })}

          {/* Reset Filters Link if active */}
          {(genre !== 'all' || platform !== 'all' || status !== 'all' || sort !== 'popular' || query) && (
            <Link
              href="/games"
              className="text-xs font-mono text-brand-red hover:underline ml-auto shrink-0"
            >
              Reset Filters ✕
            </Link>
          )}
        </div>
      </div>

      {/* Main Grid */}
      {games.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {games.map((game, index) => (
            <GameCard key={game.id} game={game} variant="default" priority={index === 0} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No Games Match Your Criteria"
          description="Try selecting a different genre or clearing your search filters to view our full catalogue."
          actionLabel="View All Games"
          actionHref="/games"
        />
      )}

      <GamesPagination page={page} totalPages={totalPages} params={currentParams} />
      <ContentDirectory
        title="More Games in the Catalogue"
        description="Find more game reviews, platform details and PC requirements."
        items={showDirectory ? catalogue.filter(game => !visibleSlugs.has(game.slug)).map(game => ({ href: `/games/${game.slug}`, title: game.title })) : []}
      />
    </div>
  );
}
