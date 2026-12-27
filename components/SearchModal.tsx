'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X, Gamepad, Newspaper, Cpu, ArrowRight } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      if (inputRef.current) inputRef.current.value = '';
    }
  }, [isOpen]);

  const popularTags = [
    { label: '#GTA6', href: '/games/gta-vi' },
    { label: '#RTX5090', href: '/hardware/rtx-5090-vs-4090' },
    { label: '#PS5Pro', href: '/games/astro-bot' },
    { label: '#EldenRing', href: '/games/elden-ring-shadow-of-the-erdtree' },
    { label: '#MonsterHunter', href: '/games/monster-hunter-wilds' },
    { label: '#Benchmarks', href: '/hardware' }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = inputRef.current?.value.trim();
    if (query) {
      onClose();
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <dialog
      id="site-search"
      ref={dialogRef}
      aria-label="Site search"
      className="fixed inset-0 mx-auto mt-16 max-h-[calc(100dvh-5rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-brand-border bg-brand-surface text-brand-text shadow-2xl backdrop:bg-black/85 backdrop:backdrop-blur-sm sm:mt-24 sm:max-h-[calc(100dvh-7rem)]"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.currentTarget === e.target) onClose(); }}
    >
      <div className="space-y-5 p-5">
        {/* Header Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex items-center justify-between border-b border-brand-border pb-3.5 gap-3">
          <div className="flex items-center gap-3 flex-1 text-white font-mono text-sm">
            <Search className="w-5 h-5 text-brand-red shrink-0" />
            <input
              ref={inputRef}
              type="search"
              aria-label="Search the game catalogue"
              placeholder="Search the game catalogue"
              className="w-full rounded border-none bg-transparent font-mono text-xs text-white placeholder:text-brand-muted focus-visible:outline-2 focus-visible:outline-brand-cyan sm:text-sm"
            />
          </div>
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="text-brand-muted hover:text-white p-1 rounded hover:bg-brand-border transition-colors font-mono text-xs flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">ESC</span>
          </button>
        </form>

        {/* Quick Trending Tags */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-brand-muted uppercase tracking-wider block">
            Instant Trending Searches:
          </span>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            {popularTags.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => {
                  onClose();
                  router.push(tag.href);
                }}
                className="bg-black/60 border border-brand-border hover:border-brand-red px-3 py-1.5 rounded text-brand-muted hover:text-white transition-all flex items-center gap-1.5"
              >
                <span>{tag.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Section Shortcuts */}
        <div className="border-t border-brand-border/60 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
          <Link
            href="/games"
            onClick={onClose}
            className="p-2.5 rounded bg-black/40 border border-brand-border hover:border-brand-red hover:bg-brand-surfaceHover transition-colors flex items-center justify-between group"
          >
            <span className="flex items-center gap-2 text-slate-300 group-hover:text-white">
              <Gamepad className="w-3.5 h-3.5 text-brand-red" />
              Catalogue
            </span>
            <ArrowRight className="w-3 h-3 text-brand-muted group-hover:text-white" />
          </Link>
          <Link
            href="/hardware"
            onClick={onClose}
            className="p-2.5 rounded bg-black/40 border border-brand-border hover:border-brand-cyan hover:bg-brand-surfaceHover transition-colors flex items-center justify-between group"
          >
            <span className="flex items-center gap-2 text-slate-300 group-hover:text-white">
              <Cpu className="w-3.5 h-3.5 text-brand-cyan" />
              Benchmarks
            </span>
            <ArrowRight className="w-3 h-3 text-brand-muted group-hover:text-white" />
          </Link>
          <Link
            href="/news"
            onClick={onClose}
            className="p-2.5 rounded bg-black/40 border border-brand-border hover:border-yellow-400 hover:bg-brand-surfaceHover transition-colors flex items-center justify-between group"
          >
            <span className="flex items-center gap-2 text-slate-300 group-hover:text-white">
              <Newspaper className="w-3.5 h-3.5 text-yellow-400" />
              News Feed
            </span>
            <ArrowRight className="w-3 h-3 text-brand-muted group-hover:text-white" />
          </Link>
        </div>

        {/* Footer Hint */}
        <div className="text-[11px] font-mono text-brand-muted text-right">
          Press <kbd className="bg-black/80 px-1 py-0.5 rounded text-white border border-brand-border">Enter</kbd> to search or <kbd className="bg-black/80 px-1 py-0.5 rounded text-white border border-brand-border">ESC</kbd> to close
        </div>
      </div>
    </dialog>
  );
}
