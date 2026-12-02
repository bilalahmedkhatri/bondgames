/**
 * GameCard.tsx
 * Reusable card used on Home, Catalogue, and Search pages.
 * Variants: 'default' (vertical), 'horizontal' (sidebar), 'hero' (large feature card).
 */
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Game } from '@/lib/types';
import { RatingBadge } from '@/components/ui/RatingBadge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { PlatformList } from '@/components/ui/PlatformIcon';
import { Calendar, TrendingUp } from 'lucide-react';
import { formatGameReleaseDate } from '@/lib/game-format';

interface GameCardProps {
  game: Game;
  variant?: 'default' | 'horizontal' | 'hero';
  className?: string;
  priority?: boolean;
  disableLink?: boolean;
}

/* ── Vertical Card ─────────────────────────────────────────────── */
function DefaultCard({ game, priority = false, disableLink = false }: { game: Game; priority?: boolean; disableLink?: boolean }) {
  const card = (
      <div className="h-full flex flex-col bg-brand-card border border-slate-800 rounded-xl overflow-hidden hover:border-brand-purple/60 hover:shadow-xl hover:shadow-brand-purple/10 transition-all duration-300">
        {/* Cover Image */}
        <div className="relative overflow-hidden h-48">
          <Image
            src={game.coverImage}
            alt={game.title}
            fill
            loading={priority ? 'eager' : 'lazy'}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, 300px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          {/* Rating pinned bottom-right */}
          {game.rating != null && <div className="absolute bottom-3 right-3">
            <RatingBadge rating={game.rating} variant="circle" size="sm" />
          </div>}
          {/* Platform list top-left */}
          <div className="absolute top-3 left-3">
            <PlatformList platforms={game.platforms} max={2} />
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 flex flex-1 flex-col gap-2">
          <h3 className="font-heading text-base font-bold text-white leading-tight line-clamp-2 group-hover:text-brand-cyan transition-colors">
            {game.title}
          </h3>
          <div className="flex flex-wrap gap-1">
            {game.genres.slice(0, 2).map((g) => (
              <CategoryBadge key={g} label={g} size="xs" />
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-text">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatGameReleaseDate(game.releaseDate, game.releaseWindow)}
            </span>
            {game.trending && (
              <span className="flex items-center gap-1 text-brand-red">
                <TrendingUp className="w-3 h-3" /> Trending
              </span>
            )}
          </div>
        </div>
      </div>
  );
  return disableLink ? (
    <div className="block group h-full">{card}</div>
  ) : (
    <Link href={`/games/${game.slug}`} className="block group h-full">{card}</Link>
  );
}

/* ── Horizontal Card (sidebar / list) ──────────────────────────── */
function HorizontalCard({ game }: { game: Game }) {
  return (
    <Link href={`/games/${game.slug}`} className="block group">
      <div className="flex gap-3 p-3 bg-brand-card border border-slate-800 rounded-xl hover:border-brand-purple/50 hover:bg-slate-800/60 transition-all duration-200">
        <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden">
          <Image src={game.coverImage} alt={game.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="80px" />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <h4 className="text-sm font-semibold text-white truncate group-hover:text-brand-cyan transition-colors">
            {game.title}
          </h4>
          <CategoryBadge label={game.genres[0]} size="xs" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-text">{formatGameReleaseDate(game.releaseDate, game.releaseWindow)}</span>
            {game.rating != null && <RatingBadge rating={game.rating} size="sm" />}
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ── Hero Card (large feature) ─────────────────────────────────── */
function HeroCard({ game }: { game: Game }) {
  return (
    <Link href={`/games/${game.slug}`} className="block group relative h-[480px] rounded-2xl overflow-hidden">
      <Image src={game.coverImage} alt={game.title} fill className="object-cover group-hover:scale-103 transition-transform duration-700" sizes="100vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-8 gap-4">
        <PlatformList platforms={game.platforms} />
        <div className="flex flex-wrap gap-2">
          {game.genres.map((g) => <CategoryBadge key={g} label={g} />)}
        </div>
        <h2 className="font-heading text-4xl md:text-5xl font-extrabold text-white drop-shadow-xl leading-tight">
          {game.title}
        </h2>
        <p className="text-slate-300 text-sm md:text-base line-clamp-2 max-w-2xl">{game.description}</p>
        <div className="flex items-center gap-4">
          {game.rating != null && <RatingBadge rating={game.rating} variant="circle" size="lg" />}
          <span className="font-heading text-white text-lg">Rating</span>
        </div>
      </div>
    </Link>
  );
}

export function GameCard({ game, variant = 'default', className = '', priority = false, disableLink = false }: GameCardProps) {
  return (
    <div className={className}>
      {variant === 'default' && <DefaultCard game={game} priority={priority} disableLink={disableLink} />}
      {variant === 'horizontal' && <HorizontalCard game={game} />}
      {variant === 'hero' && <HeroCard game={game} />}
    </div>
  );
}
