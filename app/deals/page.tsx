import React from 'react';
import { pageMetadata } from '@/lib/seo';

import Link from 'next/link';
import Image from 'next/image';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ArticleCard } from '@/components/ArticleCard';
import { getArticles } from '@/lib/db/articles';
import { Tag, ExternalLink, Percent, Sparkles } from 'lucide-react';

export const metadata = pageMetadata({ "title": "Gaming Deals & Store Offers", "description": "Browse featured PC and console game deals and follow store links to check current prices, availability and offers.", "path": "/deals" });

interface DealItem {
  id: string;
  title: string;
  store: 'Steam' | 'Epic Games' | 'PlayStation' | 'Xbox' | 'GOG';
  image: string;
  url: string;
  genre: string;
  gameSlug?: string;
}

const DEALS_LIST: DealItem[] = [
  {
    id: 'd-1',
    title: 'Cyberpunk 2077',
    store: 'Steam',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
    url: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/',
    genre: 'Action RPG',
    gameSlug: 'cyberpunk-2077-phantom-liberty',
  },
  {
    id: 'd-2',
    title: 'Disco Elysium - The Final Cut',
    store: 'Steam',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    url: 'https://store.steampowered.com/app/632470/Disco_Elysium__The_Final_Cut/',
    genre: 'Narrative RPG',
  },
  {
    id: 'd-3',
    title: 'Hollow Knight: Voidheart Edition',
    store: 'PlayStation',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    url: 'https://store.playstation.com',
    genre: 'Metroidvania',
  },
  {
    id: 'd-4',
    title: 'Doom Eternal Deluxe Edition',
    store: 'Xbox',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80',
    url: 'https://www.xbox.com',
    genre: 'FPS Action',
  },
  {
    id: 'd-5',
    title: 'Death Stranding Director\'s Cut',
    store: 'Epic Games',
    image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80',
    url: 'https://store.epicgames.com',
    genre: 'Action Adventure',
  },
  {
    id: 'd-6',
    title: 'Hades',
    store: 'Steam',
    image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=600&q=80',
    url: 'https://store.steampowered.com/app/1145360/Hades/',
    genre: 'Action Roguelike',
  },
];

export default async function DealsPage() {
  const dealArticles = await getArticles({ category: 'Deals' });

  return (
    <div className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-10">
      <Breadcrumbs items={[{ label: 'Gaming Deals & Loot Drops' }]} />

      {/* Header */}
      <div className="border-b border-brand-border pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <Percent className="w-3.5 h-3.5" /> Game Stores & Buying Guides
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">
            Gaming Deals, Bundles & Digital Sales
          </h1>
          <p className="text-sm text-brand-muted mt-1 max-w-2xl">
            Browse games and buying guides. Check the retailer for current prices, discounts and availability in your region.
          </p>
        </div>
      </div>

      {/* Featured Deals Grid */}
      <section className="space-y-6">
        <SectionHeader
          title="Featured Games & Stores"
          accent="red"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DEALS_LIST.map((deal) => (
            <div
              key={deal.id}
              className="group bg-brand-surface border border-brand-border rounded-2xl overflow-hidden hover:border-emerald-500/60 hover:-translate-y-1 transition-all duration-300 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                  <Image
                    src={deal.image}
                    alt={deal.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, 400px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-transparent to-transparent" />

                  {/* Store pill */}
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded border border-white/10 uppercase">
                    {deal.store}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 space-y-2">
                  <span className="text-[10px] uppercase font-mono text-brand-muted">
                    {deal.genre}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-white leading-tight group-hover:text-emerald-400 transition-colors line-clamp-1">
                    {deal.title}
                  </h3>

                </div>
              </div>

              {/* Bottom CTA */}
              <div className="px-5 pb-5 pt-2 flex items-center justify-end border-t border-brand-border/60 text-xs font-mono">
                <div className="flex items-center gap-2">
                  {deal.gameSlug && (
                    <Link
                      href={`/games/${deal.gameSlug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-surface border border-brand-border text-xs text-slate-300 hover:text-brand-cyan hover:border-brand-cyan/40 transition-colors"
                      title="Read our full editorial review"
                    >
                      Read Review
                    </Link>
                  )}
                  <a
                    href={deal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-black font-bold transition-all"
                  >
                    Visit Store <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deals News and Buying Guides */}
      {dealArticles.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-brand-border">
          <SectionHeader
            title="Deals Guides & Freebies Dispatches"
            subtitle="Editor-curated guides on what to play next without breaking the bank."
            accent="cyan"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dealArticles.map((art) => (
              <ArticleCard key={art.id} article={art} variant="feature" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
