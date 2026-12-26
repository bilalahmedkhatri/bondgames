import React, { cache } from 'react';
import { absoluteUrl, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGameBySlug, getSimilarGames } from '@/lib/db/games';
import { getCommentsByTarget } from '@/lib/db/comments';
import { getArticles } from '@/lib/db/articles';
import { formatGameReleaseDate, formatGameStatus } from '@/lib/game-format';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { RatingBadge } from '@/components/ui/RatingBadge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { PlatformList } from '@/components/ui/PlatformIcon';
import { VerdictCard } from '@/components/VerdictCard';
import { SpecsTable } from '@/components/ui/SpecsTable';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { CommentSection } from '@/components/CommentSection';
import { GameCard } from '@/components/GameCard';
import { pcRequirementsNotes } from './pc-requirements';
import {
  Calendar,
  Building,
  Monitor,
  ChevronRight,
  TrendingUp,
  Cpu,
  Newspaper,
} from 'lucide-react';

interface GamePageProps {
  params: Promise<{ slug: string }>;
}

const getGame = cache(getGameBySlug);

export async function generateMetadata({ params }: GamePageProps) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  return pageMetadata({
    title: game.seo?.meta_title || `${game.title} — Game Details & PC Requirements`,
    description: game.seo?.meta_description || game.excerpt,
    path: `/games/${game.slug}`,
    image: game.heroImage || game.coverImage,
  });
}

export default async function GameDetailPage({ params }: GamePageProps) {
  const { slug } = await params;
  const game = await getGame(slug);

  if (!game) {
    notFound();
  }

  const pcRequirements = pcRequirementsNotes[game.slug];

  const [comments, relatedGames, allArticles] = await Promise.all([
    getCommentsByTarget(game.slug, 'game'),
    getSimilarGames(game.slug, 4),
    getArticles({ limit: 48 }),
  ]);

  const gameKeywords = [
    game.slug.replace(/-/g, ' '),
    ...game.title.toLowerCase().split(/\s+/).filter(w => w.length > 3)
  ];

  const matchedArticles = allArticles.filter(art => {
    const text = `${art.title} ${art.excerpt} ${(art.tags || []).join(' ')}`.toLowerCase();
    return gameKeywords.some(kw => text.includes(kw));
  }).slice(0, 3);

  const relatedArticles = matchedArticles.length > 0 ? matchedArticles : allArticles.slice(0, 2);

  const mappedComments = comments.map((c) => ({
    id: c.id,
    author: c.authorName,
    authorAvatar: c.authorAvatar,
    content: c.content,
    createdAt: c.createdAt,
    upvotes: c.upvotes,
    downvotes: c.downvotes,
  }));

  return (
    <div className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-10">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'VideoGame',
        name: game.title, description: game.seo?.ai_summary || game.excerpt, image: game.heroImage || game.coverImage,
        url: absoluteUrl(`/games/${game.slug}`), genre: game.genres, gamePlatform: game.platforms,
        author: { '@type': 'Organization', name: game.developer },
        publisher: { '@type': 'Organization', name: game.publisher },
        ...(game.releaseDate ? { datePublished: game.releaseDate } : {}),
      }} />
      {game.seo?.faqs && game.seo.faqs.length > 0 && (
        <JsonLd data={{
          '@context': 'https://schema.org', '@type': 'FAQPage',
          mainEntity: game.seo.faqs.map((faq) => ({
            '@type': 'Question', name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }} />
      )}
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Game Catalogue', href: '/games' },
          { label: game.genres[0] || 'Games', href: game.genres[0] ? `/games?genre=${encodeURIComponent(game.genres[0])}` : '/games' },
          { label: game.title },
        ]}
      />

      {/* Hero Header Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-brand-border bg-brand-surface shadow-2xl">
        {/* Hero Background image with gradient */}
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full min-h-[380px] bg-black">
          <Image
            src={game.heroImage || game.coverImage}
            alt={game.title}
            fill
            priority
            className="object-cover opacity-75"
            sizes="(max-width: 1280px) 100vw, 1200px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-brand-surface/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-surface via-transparent to-transparent hidden sm:block" />

          {/* Overlay info */}
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6 z-10">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                {game.genres.map((g) => (
                  <CategoryBadge key={g} label={g} size="sm" />
                ))}
                {game.trending && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-red text-white text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Trending
                  </span>
                )}
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                {game.title}
              </h1>

              {game.subtitle && (
                <p className="text-base sm:text-lg text-slate-300 font-medium">
                  {game.subtitle}
                </p>
              )}

              {/* Developer / Date meta */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-brand-muted pt-1">
                <span className="flex items-center gap-1.5 text-white">
                  <Building className="w-3.5 h-3.5 text-brand-cyan" />
                  {game.developer} ({game.publisher})
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-amber" />
                  {formatGameReleaseDate(game.releaseDate, game.releaseWindow)} ({formatGameStatus(game.releaseStatus)})
                </span>
                <span>•</span>
                <PlatformList platforms={game.platforms} max={4} />
              </div>
            </div>

            {/* Rating Box */}
            <div className="flex items-center gap-4 bg-black/70 border border-brand-border px-6 py-4 rounded-2xl backdrop-blur shrink-0 shadow-xl">
              <div className="text-right">
                <p className="text-[10px] uppercase font-mono text-brand-muted">Rating</p>
                <p className="text-xs font-bold text-white uppercase tracking-wider">
                  {game.verdict?.badge || 'Reviewed'}
                </p>
                {game.metacriticScore != null && (
                  <p className="text-[10px] font-mono text-yellow-400 mt-0.5">
                    Metacritic: {game.metacriticScore}
                  </p>
                )}
              </div>
              {game.rating != null && <RatingBadge rating={game.rating} variant="circle" size="lg" />}
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Detail Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column (8 cols): Overview, Verdict, Specs, Comments */}
        <div className="lg:col-span-8 space-y-10">
          {/* Overview text */}
          <section className="space-y-4">
            <h2 className="font-heading text-2xl font-bold text-white border-l-4 border-brand-purple pl-3">
              Overview & Critical Summary
            </h2>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              {game.description}
            </p>
          </section>

          {/* AEO quick answer + GEO key facts */}
          {game.seo?.tldr && (
            <section className="rounded-2xl border border-brand-cyan/30 bg-brand-cyan/5 p-5 space-y-3">
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-brand-cyan">
                Quick Answer
              </h2>
              <p className="text-base text-slate-200 leading-relaxed">{game.seo.tldr}</p>
              {game.seo.key_facts && game.seo.key_facts.length > 0 && (
                <ul className="grid sm:grid-cols-2 gap-2 text-xs font-mono text-slate-300">
                  {game.seo.key_facts.map((fact) => (
                    <li key={fact} className="flex items-start gap-2">
                      <span className="text-brand-cyan mt-0.5">▸</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Editorial Verdict Card */}
          <section className="space-y-4">
            <VerdictCard game={game} />
          </section>

          {/* System Requirements Table */}
          {(game.specs || pcRequirements) && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className="w-5 h-5 text-brand-cyan" />
                  <h2 className="font-heading text-2xl font-bold text-white">
                    {pcRequirements?.heading ?? 'System Requirements (PC)'}
                  </h2>
                </div>
                <Link
                  href="/hardware"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-brand-cyan hover:text-white bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/30 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Cpu className="w-3.5 h-3.5" /> Hardware Lab Benchmarks →
                </Link>
              </div>
              {pcRequirements && (
                <p className="text-sm leading-relaxed text-slate-300">
                  {pcRequirements.note}{' '}
                  <a href={pcRequirements.sourceUrl} className="text-brand-cyan underline underline-offset-4 hover:text-white">
                    {pcRequirements.sourceName}
                  </a>
                </p>
              )}
              {game.specs && <SpecsTable specs={game.specs} />}

              {/* Contextual Hardware Lab Bridge Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-brand-surface via-brand-surface to-brand-bg border border-brand-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
                <div className="text-xs font-mono text-slate-300">
                  <span className="text-brand-cyan font-bold">Wondering how your rig will perform?</span> Compare RTX 4090, 4080 Super, and next-gen 4K Ultra FPS benchmarks measured in our lab.
                </div>
                <Link
                  href="/hardware"
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-brand-cyan hover:text-white bg-brand-cyan/15 hover:bg-brand-cyan/25 border border-brand-cyan/40 px-3.5 py-1.5 rounded-lg transition-colors shrink-0"
                >
                  <Cpu className="w-3.5 h-3.5" /> View GPU Benchmarks
                </Link>
              </div>
            </section>
          )}

          {/* FAQ — AEO long-tail coverage */}
          {game.seo?.faqs && game.seo.faqs.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-2xl font-bold text-white border-l-4 border-brand-cyan pl-3">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-brand-border rounded-2xl border border-brand-border bg-brand-surface overflow-hidden">
                {game.seo.faqs.map((faq) => (
                  <details key={faq.question} className="group p-4">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm font-semibold text-slate-200 hover:text-white">
                      {faq.question}
                      <ChevronRight className="w-4 h-4 shrink-0 text-brand-cyan transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="mt-3 text-sm text-brand-muted leading-relaxed">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Share & Social */}
          <div className="pt-4 border-t border-brand-border flex items-center justify-between">
            <ShareButtons title={`Check out the review for ${game.title} on BondsGame`} />
          </div>

          {/* Discussion Section */}
          <section className="pt-4 border-t border-brand-border">
            <CommentSection
              targetId={game.id}
              targetType="game"
              initialComments={mappedComments}
            />
          </section>
        </div>

        {/* Right Column (4 cols): Quick Info Box + Related Games + Related News */}
        <div className="lg:col-span-4 space-y-8">
          {/* Quick Specifications Card */}
          <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white border-b border-brand-border pb-3">
              Quick Facts
            </h3>
            <div className="space-y-3 text-xs font-mono">
              {game.developer && <div className="flex items-center justify-between py-1 border-b border-brand-border/40">
                <span className="text-brand-muted">Developer</span>
                <span className="text-white font-semibold">{game.developer}</span>
              </div>}
              {game.publisher && <div className="flex items-center justify-between py-1 border-b border-brand-border/40">
                <span className="text-brand-muted">Publisher</span>
                <span className="text-white font-semibold">{game.publisher}</span>
              </div>}
              <div className="flex items-center justify-between py-1 border-b border-brand-border/40">
                <span className="text-brand-muted">Release Date</span>
                <span className="text-white font-semibold">{formatGameReleaseDate(game.releaseDate, game.releaseWindow)}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-brand-border/40">
                <span className="text-brand-muted">Status</span>
                <span className="text-brand-cyan font-bold">{game.releaseStatus}</span>
              </div>
              {game.platforms.length > 0 && <div className="flex items-center justify-between py-1 border-b border-brand-border/40">
                <span className="text-brand-muted">Platforms</span>
                <span className="text-white">{game.platforms.join(', ')}</span>
              </div>}
              {game.genres.length > 0 && <div className="flex items-center justify-between py-1">
                <span className="text-brand-muted">Genres</span>
                <span className="text-brand-purple font-semibold">{game.genres.join(', ')}</span>
              </div>}
            </div>
          </div>

          {/* Contextual News & Editorial Dispatches Bridge */}
          {relatedArticles.length > 0 && (
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-4 shadow-xl">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white border-b border-brand-border pb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Newspaper className="w-4 h-4 text-brand-red" />
                  Related News &amp; Coverage
                </span>
                <Link href="/news" className="text-xs text-brand-cyan font-mono hover:underline">
                  All News →
                </Link>
              </h3>
              <div className="space-y-3">
                {relatedArticles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/news/${art.slug}`}
                    className="group block p-3 rounded-xl bg-black/30 border border-brand-border/60 hover:border-brand-red/50 hover:bg-brand-surfaceHover transition-all"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-brand-cyan mb-1">
                      <span className="font-bold uppercase">{art.category}</span>
                      <span className="text-brand-muted">{art.readTime} min read</span>
                    </div>
                    <h4 className="font-heading text-xs font-bold text-slate-200 group-hover:text-white transition-colors line-clamp-2 leading-snug">
                      {art.title}
                    </h4>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related Games in Same Genre */}
          {relatedGames.length > 0 && (
            <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 space-y-4 shadow-xl">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white border-b border-brand-border pb-3 flex items-center justify-between">
                <span>Similar Titles</span>
                <Link href="/games" className="text-xs text-brand-cyan font-mono hover:underline">
                  More →
                </Link>
              </h3>
              <div className="space-y-3">
                {relatedGames.map((rel) => (
                  <GameCard key={rel.id} game={rel} variant="horizontal" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
