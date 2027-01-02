import type { Game } from "../types";
import { INITIAL_GAMES } from "./seed-data";
import { gamesBackend, gamesBackendConfigured } from "../games-backend";
import { runQuery } from "./neon";

type ApiGame = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string;
  description: string;
  cover_image: string;
  hero_image: string | null;
  developer: string | null;
  publisher: string | null;
  genres: string[];
  platforms: string[];
  release_date: string | null;
  release_window: string | null;
  release_status: "released" | "upcoming" | "early_access";
  rating: number | null;
  metacritic_score: number | null;
  verdict: Game["verdict"] | null;
  specs: Game["specs"] | null;
  purchase_links: Game["purchaseLinks"] | null;
  seo: Game["seo"] | null;
  trending: boolean;
  is_featured: boolean;
};

const fromApi = (r: ApiGame): Game => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  subtitle: r.subtitle || undefined,
  excerpt: r.excerpt,
  description: r.description,
  coverImage: r.cover_image,
  heroImage: r.hero_image || r.cover_image,
  genres: r.genres || [],
  platforms: r.platforms || [],
  releaseDate: r.release_date,
  releaseWindow: r.release_window,
  releaseStatus: r.release_status === "early_access" ? "Early Access" : r.release_status === "upcoming" ? "Upcoming" : "Released",
  developer: r.developer || "",
  publisher: r.publisher || "",
  rating: r.rating,
  metacriticScore: r.metacritic_score || undefined,
  verdict: r.verdict || undefined,
  specs: r.specs || undefined,
  purchaseLinks: r.purchase_links || undefined,
  seo: r.seo || undefined,
  trending: r.trending,
  isFeatured: r.is_featured
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbRowToGame(r: any): Game {
  const verdict = typeof r.verdict === 'string' ? JSON.parse(r.verdict) : r.verdict;
  const specs = typeof r.specs === 'string' ? JSON.parse(r.specs) : r.specs;
  const purchaseLinks = typeof r.purchase_links === 'string' ? JSON.parse(r.purchase_links) : r.purchase_links;
  const seo = typeof r.seo === 'string' ? JSON.parse(r.seo) : r.seo;

  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle || undefined,
    excerpt: r.excerpt || '',
    description: r.description || '',
    coverImage: r.cover_image || '/game-covers/black-myth-wukong.svg',
    heroImage: r.hero_image || r.cover_image || '/game-covers/black-myth-wukong.svg',
    genres: Array.isArray(r.genres) ? r.genres : [],
    platforms: Array.isArray(r.platforms) ? r.platforms : [],
    releaseDate: r.release_date || null,
    releaseStatus: (r.release_status === 'Early Access' || r.release_status === 'Upcoming') ? r.release_status : 'Released',
    developer: r.developer || '',
    publisher: r.publisher || '',
    rating: r.rating !== null && r.rating !== undefined ? Number(r.rating) : null,
    metacriticScore: r.metacritic_score ? Number(r.metacritic_score) : undefined,
    trending: Boolean(r.trending),
    isFeatured: Boolean(r.is_featured),
    verdict: verdict || undefined,
    specs: specs || undefined,
    purchaseLinks: purchaseLinks || undefined,
    seo: seo || undefined,
  };
}

export interface GameFacets {
  genres: string[];
  platforms: string[];
}

function byFrequency(values: string[]): string[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([value]) => value);
}

export async function getGameFacets(catalogue?: Game[]): Promise<GameFacets> {
  const games = catalogue ?? await getGames();
  return {
    genres: byFrequency(games.flatMap((game) => game.genres)),
    platforms: byFrequency(games.flatMap((game) => game.platforms)),
  };
}

export interface GameFilterOptions {
  genre?: string;
  platform?: string;
  status?: string;
  minRating?: number;
  sort?: "popular" | "rating" | "newest" | string;
  query?: string;
}

export async function getGames(options: GameFilterOptions = {}): Promise<Game[]> {
  if (gamesBackendConfigured()) {
    const all: Game[] = [];
    for (let offset = 0; offset < 10000; offset += 100) {
      const q = new URLSearchParams({
        limit: "100",
        offset: String(offset),
        ...(options.genre && options.genre !== "all" ? { genre: options.genre } : {}),
        ...(options.platform && options.platform !== "all" ? { platform: options.platform } : {}),
        ...(options.status && options.status !== "all" ? { status: options.status.toLowerCase().replace(" ", "_") } : {}),
        ...(options.minRating !== undefined ? { min_rating: String(options.minRating) } : {}),
        ...(options.query ? { query: options.query } : {}),
        ...(options.sort ? { sort: options.sort } : {})
      });
      const rows = await gamesBackend<ApiGame[]>(`?${q}`);
      all.push(...rows.map(fromApi));
      if (rows.length < 100) break;
    }
    return all;
  }

  // Fetch dynamically from Supabase database
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dbRows = await runQuery<any>('SELECT * FROM games ORDER BY rating DESC NULLS LAST');
  let list: Game[] = dbRows && dbRows.length > 0 ? dbRows.map(mapDbRowToGame) : [...INITIAL_GAMES];

  if (options.genre && options.genre !== "all") {
    list = list.filter(g => g.genres.some(x => x.toLowerCase().includes(options.genre!.toLowerCase())));
  }
  if (options.platform && options.platform !== "all") {
    list = list.filter(g => g.platforms.some(x => x.toLowerCase().includes(options.platform!.toLowerCase())));
  }
  if (options.status && options.status !== "all") {
    list = list.filter(g => g.releaseStatus.toLowerCase() === options.status!.toLowerCase());
  }
  if (options.minRating !== undefined) {
    list = list.filter(g => (g.rating ?? -1) >= options.minRating!);
  }
  if (options.query) {
    const q = options.query.toLowerCase();
    list = list.filter(g => g.title.toLowerCase().includes(q) || g.excerpt.toLowerCase().includes(q));
  }
  if (options.sort === "rating") {
    list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  } else if (options.sort === "newest") {
    list.sort((a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""));
  } else {
    list.sort((a, b) => (b.metacriticScore || 0) - (a.metacriticScore || 0));
  }

  return list;
}

export interface GamePageOptions extends GameFilterOptions {
  page?: number;
  pageSize?: number;
}

export interface GamePageResult {
  games: Game[];
  total: number;
  page: number;
  totalPages: number;
}

const DEFAULT_GAME_PAGE_SIZE = 12;
const MAX_GAME_PAGE_SIZE = 48;

function gameWhere(options: GameFilterOptions): { clause: string; params: (string | number)[] } {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options.genre && options.genre !== "all") {
    params.push(options.genre.toLowerCase());
    conditions.push(`EXISTS (SELECT 1 FROM unnest(genres) AS genre WHERE position($${params.length} in lower(genre)) > 0)`);
  }
  if (options.platform && options.platform !== "all") {
    params.push(options.platform.toLowerCase());
    conditions.push(`EXISTS (SELECT 1 FROM unnest(platforms) AS platform WHERE position($${params.length} in lower(platform)) > 0)`);
  }
  if (options.status && options.status !== "all") {
    params.push(options.status);
    conditions.push(`lower(release_status) = lower($${params.length})`);
  }
  if (options.minRating !== undefined) {
    params.push(options.minRating);
    conditions.push(`rating >= $${params.length}`);
  }
  if (options.query) {
    params.push(options.query.toLowerCase());
    conditions.push(`(position($${params.length} in lower(title)) > 0 OR position($${params.length} in lower(coalesce(excerpt, ''))) > 0)`);
  }

  return { clause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", params };
}

function gameOrderBy(sort?: string): string {
  if (sort === "rating") return "rating DESC NULLS LAST, id ASC";
  if (sort === "newest") return "release_date DESC NULLS LAST, id ASC";
  return "metacritic_score DESC NULLS LAST, id ASC";
}

export async function getGamesPage(options: GamePageOptions = {}): Promise<GamePageResult> {
  const pageSize = Math.min(MAX_GAME_PAGE_SIZE, Math.max(1, options.pageSize ?? DEFAULT_GAME_PAGE_SIZE));
  const requestedPage = Math.max(1, options.page ?? 1);

  if (!gamesBackendConfigured()) {
    const where = gameWhere(options);
    const countRows = await runQuery<{ total: number }>(
      `SELECT COUNT(*)::int AS total FROM games ${where.clause}`,
      where.params
    );

    if (countRows !== null) {
      const total = Number(countRows[0]?.total ?? 0);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const page = Math.min(requestedPage, totalPages);
      const offset = (page - 1) * pageSize;
      const rows = await runQuery<Record<string, unknown>>(
        `SELECT * FROM games ${where.clause} ORDER BY ${gameOrderBy(options.sort)} LIMIT $${where.params.length + 1} OFFSET $${where.params.length + 2}`,
        [...where.params, pageSize, offset]
      );

      if (rows !== null) return { games: rows.map(mapDbRowToGame), total, page, totalPages };
    }
  }

  const all = await getGames(options);
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;
  return { games: all.slice(offset, offset + pageSize), total, page, totalPages };
}

export async function getGameBySlug(slug: string): Promise<Game | null> {
  if (gamesBackendConfigured()) {
    try {
      return fromApi(await gamesBackend<ApiGame>(`/${encodeURIComponent(slug)}`));
    } catch (e) {
      if (e instanceof Error && e.message.includes("(404)")) return null;
      throw e;
    }
  }

  // Fetch dynamically from Supabase
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dbRows = await runQuery<any>('SELECT * FROM games WHERE slug = $1 LIMIT 1', [slug]);
  if (dbRows && dbRows.length > 0) {
    return mapDbRowToGame(dbRows[0]);
  }

  return INITIAL_GAMES.find(g => g.slug === slug) || null;
}

export async function getFeaturedGames(): Promise<Game[]> {
  const games = await getGames();
  return games.filter(g => g.isFeatured || (g.rating ?? 0) >= 9);
}

export async function getTopRatedGames(limit = 6): Promise<Game[]> {
  return (await getGames({ sort: "rating" })).slice(0, limit);
}

export async function getSimilarGames(slug: string, limit = 4): Promise<Game[]> {
  if (gamesBackendConfigured()) {
    const rows = await gamesBackend<Array<{
      id: string;
      slug: string;
      title: string;
      excerpt: string;
      cover_image: string;
      hero_image: string | null;
      genres: string[];
      platforms: string[];
      release_date: string | null;
      release_status: "released" | "upcoming" | "early_access";
      rating: number | null;
    }>>(`/${encodeURIComponent(slug)}/similar?limit=${limit}`);
    return rows.map(r => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      description: r.excerpt,
      coverImage: r.cover_image,
      heroImage: r.hero_image || r.cover_image,
      genres: r.genres || [],
      platforms: r.platforms || [],
      releaseDate: r.release_date,
      releaseStatus: r.release_status === "early_access" ? "Early Access" : r.release_status === "upcoming" ? "Upcoming" : "Released",
      developer: "",
      publisher: "",
      rating: r.rating,
      verdict: undefined
    }));
  }

  const all = await getGames();
  const current = all.find(g => g.slug === slug);
  return current ? all.filter(g => g.id !== current.id && g.genres.some(x => current.genres.includes(x))).slice(0, limit) : [];
}
