'use client';

import React, { useEffect, useState } from 'react';
import { TopTicker } from '@/components/TopTicker';
import { Navbar } from '@/components/Navbar';
import { PlatformBar } from '@/components/PlatformBar';
import { Footer } from '@/components/Footer';
import { SearchModal } from '@/components/SearchModal';

export function ClientShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k' || event.repeat) return;
      event.preventDefault();
      setSearchOpen(open => !open);
    }
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  return (
    <>
      <TopTicker />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <PlatformBar />
      <main className="flex-1">{children}</main>
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
