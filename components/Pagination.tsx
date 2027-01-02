/**
 * Pagination.tsx
 * Numbered pagination bar with prev/next — purely presentational.
 */
import React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
  className?: string;
}

export function Pagination({ page, totalPages, hrefForPage, className = '' }: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = page <= 4 ? 2 : page >= totalPages - 3 ? Math.max(2, totalPages - 4) : page - 1;
  const end = page <= 4 ? Math.min(totalPages - 1, 5) : page >= totalPages - 3 ? totalPages - 1 : page + 1;
  const candidates = [1, ...Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i), totalPages];
  const pages: number[] = [];
  for (const candidate of candidates) {
    const previous = pages[pages.length - 1];
    if (candidate - previous === 2) pages.push(previous + 1);
    else if (candidate - previous > 2) pages.push(-candidate);
    pages.push(candidate);
  }

  return (
    <nav aria-label="Pagination" className={`flex items-center justify-center gap-1 ${className}`}>
      {page > 1 ? (
        <Link href={hrefForPage(page - 1)} prefetch={false} rel={hrefForPage(page - 1).includes('?') ? 'nofollow' : undefined} aria-label="Previous page" className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:border-brand-cyan hover:text-brand-cyan transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <span aria-label="Previous page" aria-disabled="true" className="p-2 rounded-lg border border-slate-700 text-slate-400 opacity-30"><ChevronLeft className="w-4 h-4" /></span>
      )}

      {pages.map((p, idx) =>
        p < 0 ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-brand-muted">…</span>
        ) : (
          <Link
            key={p}
            href={hrefForPage(p)}
            prefetch={false}
            rel={hrefForPage(p).includes('?') ? 'nofollow' : undefined}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-semibold border transition-colors ${
              p === page
                ? 'bg-brand-red border-brand-red text-white shadow-lg shadow-brand-red/30'
                : 'border-slate-700 text-slate-400 hover:border-brand-cyan hover:text-brand-cyan'
            }`}
          >
            {p}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={hrefForPage(page + 1)} prefetch={false} rel={hrefForPage(page + 1).includes('?') ? 'nofollow' : undefined} aria-label="Next page" className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:border-brand-cyan hover:text-brand-cyan transition-colors">
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span aria-label="Next page" aria-disabled="true" className="p-2 rounded-lg border border-slate-700 text-slate-400 opacity-30"><ChevronRight className="w-4 h-4" /></span>
      )}
    </nav>
  );
}
