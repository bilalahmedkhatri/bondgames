import React from 'react';
import Link from 'next/link';

export function TopTicker() {
  return (
    <div className="border-b border-brand-border bg-black/90 text-xs py-2 px-4 font-mono z-30 relative">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <span className="bg-brand-red text-white px-2.5 py-0.5 font-extrabold uppercase text-[10px] tracking-widest shrink-0 flex items-center gap-1.5 rounded-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            IN FOCUS
          </span>
          <div className="overflow-hidden relative w-[280px] sm:w-[480px] md:w-[650px] lg:w-full text-brand-muted text-xs">
            <div className="animate-ticker space-x-8">
              <Link href="/games/gta-vi" className="hover:text-white transition-colors">
                Grand Theft Auto VI: game overview
              </Link>
              <span>•</span>
              <Link href="/hardware/rtx-5090-vs-4090" className="hover:text-white transition-colors">
                NVIDIA RTX 5090 Specs & Benchmarks: 32GB GDDR7 & 512-bit Bus
              </Link>
              <span>•</span>
              <Link href="/games/monster-hunter-wilds" className="hover:text-white transition-colors">
                Monster Hunter Wilds: game overview
              </Link>
              <span>•</span>
              <Link href="/games/cyberpunk-2077-phantom-liberty" className="hover:text-white transition-colors">
                Cyberpunk 2077: Phantom Liberty
              </Link>
              <span>•</span>
              <Link href="/hardware" className="hover:text-white transition-colors">
                Gaming hardware comparisons
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
