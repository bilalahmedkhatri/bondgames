import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { searchPublicContent, type SearchResultType } from '@/lib/search';
import { pageMetadata } from '@/lib/seo';

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  return pageMetadata({
    title: query ? `Search results for “${query}”` : 'Search BondsGame',
    description: 'Search BondsGame games, gaming news, hardware benchmarks, comparisons and creators.',
    path: '/search',
    noIndex: true,
  });
}

const typeLabels: Record<SearchResultType, string> = {
  game: 'Game',
  article: 'News',
  comparison: 'Comparison',
  benchmark: 'Benchmark',
  creator: 'Creator',
};

const typeColors: Record<SearchResultType, string> = {
  game: 'text-brand-red border-brand-red/40',
  article: 'text-brand-amber border-brand-amber/40',
  comparison: 'text-brand-cyan border-brand-cyan/40',
  benchmark: 'text-brand-purple border-brand-purple/40',
  creator: 'text-emerald-300 border-emerald-300/40',
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : '';
  const requestedPage = Number.parseInt(params.page || '1', 10);
  const result = await searchPublicContent(query, requestedPage);

  return (
    <main className="max-w-5xl mx-auto lg:px-0 md:px-4 p-3 space-y-8">
      <header className="border-b border-brand-border pb-6">
        <div className="flex items-center gap-2 text-brand-red font-mono text-xs uppercase tracking-widest">
          <Search className="w-4 h-4" /> Site Search
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-black text-white mt-2">Search BondsGame</h1>
        {result.query ? (
          <p className="text-brand-muted mt-2">
            Results for <span className="text-white font-semibold">“{result.query}”</span>
          </p>
        ) : (
          <p className="text-brand-muted mt-2">Search games, news, benchmarks, comparisons and creators.</p>
        )}
      </header>

      {!result.query ? (
        <EmptyState
          title="Enter a search term"
          description="Use the search button in the header to search BondsGame’s public catalogue and editorial content."
          actionLabel="Browse Games"
          actionHref="/games"
        />
      ) : result.results.length === 0 ? (
        <EmptyState
          title="No matching content"
          description="Try a game title, hardware name, news topic, creator name or benchmark keyword."
          actionLabel="Browse News"
          actionHref="/news"
        />
      ) : (
        <>
          <div className="grid gap-3">
            {result.results.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={item.href}
                className="group rounded-xl border border-brand-border bg-brand-surface p-4 transition-colors hover:border-brand-border-light hover:bg-brand-surfaceHover"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className={`inline-flex rounded border px-2 py-1 text-[10px] font-mono uppercase tracking-wider ${typeColors[item.type]}`}>
                      {typeLabels[item.type]}
                    </span>
                    <h2 className="mt-2 font-heading text-lg font-bold text-white group-hover:text-brand-cyan transition-colors">
                      {item.title}
                    </h2>
                    {item.excerpt && <p className="mt-1 text-sm leading-relaxed text-brand-muted">{item.excerpt}</p>}
                  </div>
                  <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-brand-muted transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
              </Link>
            ))}
          </div>

          <nav className="flex items-center justify-between border-t border-brand-border pt-5" aria-label="Search pagination">
            {result.page > 1 ? (
              <Link href={`/search?q=${encodeURIComponent(result.query)}&page=${result.page - 1}`} className="text-sm text-brand-cyan hover:text-white">
                Previous
              </Link>
            ) : <span />}
            <span className="text-xs font-mono text-brand-muted">Page {result.page}</span>
            {result.hasNext ? (
              <Link href={`/search?q=${encodeURIComponent(result.query)}&page=${result.page + 1}`} className="text-sm text-brand-cyan hover:text-white">
                Next
              </Link>
            ) : <span />}
          </nav>
        </>
      )}
    </main>
  );
}
