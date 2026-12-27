import 'server-only';

import type { Article, BenchmarkGame, Creator, Game, HardwareComparison } from './types';
import { INITIAL_ARTICLES, INITIAL_BENCHMARKS, INITIAL_GAMES, INITIAL_HARDWARE_COMPARISON } from './db/seed-data';
import { INITIAL_CREATORS } from './db/creators';
import { runQuery } from './db/neon';

const MAX_QUERY_LENGTH = 100;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 40;

export type SearchResultType = 'game' | 'article' | 'comparison' | 'benchmark' | 'creator';

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  excerpt: string;
  href: string;
  imageUrl?: string | null;
}

export interface SearchPageResult {
  query: string;
  results: SearchResult[];
  page: number;
  pageSize: number;
  hasNext: boolean;
}

interface SearchDbRow {
  type: SearchResultType;
  id: string | number;
  title: string;
  excerpt: string | null;
  href: string;
  image_url: string | null;
}

function normalizeQuery(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH);
}

function pageNumber(value: number): number {
  return Number.isSafeInteger(value) ? Math.max(1, value) : 1;
}

function pageSize(value: number | undefined): number {
  return Math.min(MAX_PAGE_SIZE, Math.max(1, Number.isSafeInteger(value) ? value! : DEFAULT_PAGE_SIZE));
}

function mapDbResult(row: SearchDbRow): SearchResult {
  return {
    type: row.type,
    id: String(row.id),
    title: row.title,
    excerpt: row.excerpt || '',
    href: row.href,
    imageUrl: row.image_url,
  };
}

function includesQuery(values: Array<string | undefined | null>, query: string): boolean {
  const haystack = values.filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function fallbackSearch(query: string): SearchResult[] {
  const games: SearchResult[] = INITIAL_GAMES
    .filter(game => includesQuery([game.title, game.subtitle, game.excerpt, game.developer, game.publisher, ...game.genres, ...game.platforms], query))
    .map((game: Game) => ({ type: 'game', id: String(game.id), title: game.title, excerpt: game.excerpt, href: `/games/${game.slug}`, imageUrl: game.coverImage }));

  const articles: SearchResult[] = INITIAL_ARTICLES
    .filter(article => includesQuery([article.title, article.subtitle, article.excerpt, article.category, ...article.tags], query))
    .map((article: Article) => ({ type: 'article', id: String(article.id), title: article.title, excerpt: article.excerpt, href: `/news/${article.slug}`, imageUrl: article.coverImage }));

  const comparison: SearchResult[] = includesQuery([INITIAL_HARDWARE_COMPARISON.title, INITIAL_HARDWARE_COMPARISON.deviceA.name, INITIAL_HARDWARE_COMPARISON.deviceB.name], query)
    ? [{ type: 'comparison', id: String(INITIAL_HARDWARE_COMPARISON.id), title: INITIAL_HARDWARE_COMPARISON.title, excerpt: 'Hardware comparison and performance metrics.', href: `/hardware/${INITIAL_HARDWARE_COMPARISON.slug || 'rtx-5090-vs-4090'}` }]
    : [];

  const benchmarks: SearchResult[] = INITIAL_BENCHMARKS
    .filter(benchmark => includesQuery([benchmark.title, benchmark.gpuNote], query))
    .map((benchmark: BenchmarkGame) => ({ type: 'benchmark', id: String(benchmark.id), title: benchmark.title, excerpt: `${benchmark.gpuNote} benchmark results.`, href: '/hardware' }));

  const creators: SearchResult[] = INITIAL_CREATORS
    .filter(creator => includesQuery([creator.name, creator.handle, creator.role, creator.department, creator.bio, ...creator.specialties], query))
    .map((creator: Creator) => ({ type: 'creator', id: String(creator.id), title: creator.name, excerpt: creator.role, href: `/creators/${creator.slug}`, imageUrl: creator.avatar }));

  return [...games, ...articles, ...comparison, ...benchmarks, ...creators];
}

export async function searchPublicContent(rawQuery: string, requestedPage = 1, requestedPageSize = DEFAULT_PAGE_SIZE): Promise<SearchPageResult> {
  const query = normalizeQuery(rawQuery);
  const page = pageNumber(requestedPage);
  const size = pageSize(requestedPageSize);
  if (query.length < 2) return { query, results: [], page, pageSize: size, hasNext: false };

  const offset = (page - 1) * size;
  const rows = await runQuery<SearchDbRow>(
    `WITH search_query AS (SELECT websearch_to_tsquery('simple', $1) AS query), results AS (
      SELECT 'game'::text AS type, g.id::text AS id, g.title, coalesce(g.excerpt, '') AS excerpt,
        '/games/' || g.slug AS href, g.cover_image AS image_url,
        ts_rank_cd(to_tsvector('simple', concat_ws(' ', g.title, g.subtitle, g.excerpt, g.developer, g.publisher, array_to_string(g.genres, ' '), array_to_string(g.platforms, ' '))), search_query.query) AS rank
      FROM public.games g, search_query
      WHERE to_tsvector('simple', concat_ws(' ', g.title, g.subtitle, g.excerpt, g.developer, g.publisher, array_to_string(g.genres, ' '), array_to_string(g.platforms, ' '))) @@ search_query.query
      UNION ALL
      SELECT 'article'::text, p.id::text, p.title, p.excerpt, '/news/' || p.slug, a.public_url,
        ts_rank_cd(to_tsvector('simple', concat_ws(' ', p.title, p.excerpt, p.author_name, p.metadata_json::text)), search_query.query)
      FROM public.blog_posts p
      LEFT JOIN public.blog_assets a ON a.id = p.cover_asset_id, search_query
      WHERE p.status = 'published' AND p.locale = 'en'
        AND to_tsvector('simple', concat_ws(' ', p.title, p.excerpt, p.author_name, p.metadata_json::text)) @@ search_query.query
      UNION ALL
      SELECT 'comparison'::text, h.id::text, h.title, 'Hardware comparison and performance metrics.', '/hardware/' || h.slug, NULL,
        ts_rank_cd(to_tsvector('simple', concat_ws(' ', h.title, h.slug, h.device_a::text, h.device_b::text, h.metrics::text)), search_query.query)
      FROM public.hardware_comparisons h, search_query
      WHERE to_tsvector('simple', concat_ws(' ', h.title, h.slug, h.device_a::text, h.device_b::text, h.metrics::text)) @@ search_query.query
      UNION ALL
      SELECT 'benchmark'::text, b.id::text, b.hardware_name || ' — ' || b.game_title, b.resolution || ' benchmark results.', '/hardware', NULL,
        ts_rank_cd(to_tsvector('simple', concat_ws(' ', b.hardware_name, b.game_title, b.resolution)), search_query.query)
      FROM public.hardware_benchmarks b, search_query
      WHERE to_tsvector('simple', concat_ws(' ', b.hardware_name, b.game_title, b.resolution)) @@ search_query.query
      UNION ALL
      SELECT 'creator'::text, c.id::text, c.name, c.role, '/creators/' || c.slug, c.avatar,
        ts_rank_cd(to_tsvector('simple', concat_ws(' ', c.name, c.handle, c.role, c.department, c.bio, array_to_string(c.specialties, ' '))), search_query.query)
      FROM public.creators c, search_query
      WHERE to_tsvector('simple', concat_ws(' ', c.name, c.handle, c.role, c.department, c.bio, array_to_string(c.specialties, ' '))) @@ search_query.query
    )
    SELECT type, id, title, excerpt, href, image_url
    FROM results
    ORDER BY rank DESC, title ASC, id ASC
    LIMIT $2 OFFSET $3`,
    [query, size + 1, offset]
  );

  if (rows !== null) {
    return { query, results: rows.slice(0, size).map(mapDbResult), page, pageSize: size, hasNext: rows.length > size };
  }

  const fallback = fallbackSearch(query);
  return { query, results: fallback.slice(offset, offset + size), page, pageSize: size, hasNext: fallback.length > offset + size };
}
