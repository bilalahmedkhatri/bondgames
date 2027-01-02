import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { partnerLinks } from '@/lib/partner-navigation';
import { companyLinks } from '@/lib/company-navigation';

const socialLinks = [
  { platform: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/bondsgame/' },
  { platform: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/bondsgame/' },
  { platform: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/bondsgameclick' },
] as const;

type SocialPlatform = (typeof socialLinks)[number]['platform'];

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (platform === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8h2.75l.4-3h-3.15V8.08c0-.87.24-1.46 1.5-1.46h1.76V3.94a23.5 23.5 0 0 0-2.56-.13c-2.53 0-4.26 1.55-4.26 4.4V10H7.08v3h2.86v8h3.56Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5.2 3.5A2.2 2.2 0 1 0 5.2 7.9a2.2 2.2 0 0 0 0-4.4ZM3.35 9.55h3.7V21h-3.7V9.55ZM9.2 9.55h3.55v1.56h.05c.5-.95 1.7-1.95 3.5-1.95 3.75 0 4.45 2.47 4.45 5.68V21h-3.7v-5.46c0-1.3-.02-2.98-1.92-2.98-1.92 0-2.22 1.42-2.22 2.88V21H9.2V9.55Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-black border-t border-brand-border mt-20 text-brand-muted text-xs">
      <div className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-12">

        {/* Main Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3 focus:outline-none" aria-label="BondsGame Home">
                <Image
                  src="/logo.webp"
                  alt="BondsGame"
                  width={60}
                  height={38}
                  className="h-10 w-auto sm:h-11 object-contain"
                />
                <div className="flex flex-col justify-center leading-none">
                  <span className="font-heading text-lg sm:text-xl font-black tracking-tighter text-white">
                    BONDS<span className="text-brand-red">GAME</span>
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-widest text-brand-cyan uppercase mt-[-5]">
                    .click
                  </span>
                </div>
              </Link>
            </div>
            <p className="text-xs text-brand-muted leading-relaxed max-w-sm">
              BondsGame is a high-performance independent gaming journalism and review portal dedicated to unbiased evaluations, hardware benchmark teardowns, and breaking video game news.
            </p>
            <div className="pt-2 text-[11px] font-mono text-slate-400">
              Covering PC, PlayStation, Xbox & Nintendo gaming.
            </div>
            <div className="flex items-center gap-3 pt-1">
              {socialLinks.map((socialLink) => (
                <Link
                  key={socialLink.platform}
                  href={socialLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`BondsGame on ${socialLink.label}`}
                  className="text-brand-muted hover:text-white transition-colors"
                >
                  <span className="flex h-6 w-6 items-center justify-center">
                    <SocialIcon platform={socialLink.platform} />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Editorial Hub */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase font-mono text-xs tracking-wider">Editorial</h4>
            <ul className="space-y-2 text-brand-muted">
              <li><Link href="/" className="hover:text-white transition-colors">Top Stories</Link></li>
              <li><Link href="/games" className="hover:text-white transition-colors">Game Catalogue</Link></li>
              <li><Link href="/games?sort=rating" rel="nofollow" className="hover:text-white transition-colors">Game Reviews</Link></li>
              <li><Link href="/hardware" className="hover:text-white transition-colors">Hardware Benchmarks</Link></li>
              <li><Link href="/news" className="hover:text-white transition-colors">Live News Wire</Link></li>
              <li><Link href="/deals" className="hover:text-white transition-colors">Gaming Deals</Link></li>
              <li><Link href="/community" className="hover:text-white transition-colors">Community & Polls</Link></li>
            </ul>
          </div>

          {/* Monetization & Contributors */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase font-mono text-xs tracking-wider">Partners</h4>
            <ul className="space-y-2 text-brand-muted">
              {partnerLinks.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className={link.href === '/submit-post' ? 'hover:text-yellow-400 transition-colors flex items-center gap-1.5 font-semibold text-amber-300' : 'hover:text-white transition-colors'}>
                    {link.href === '/submit-post' && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase font-mono text-xs tracking-wider">Company & Legal</h4>
            <ul className="space-y-2 text-brand-muted">
              {companyLinks.map(link => <li key={link.href}><Link href={link.href} className="hover:text-white transition-colors">{link.label}</Link></li>)}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-brand-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-center md:text-left">
          <div>
            © 2026 <Link href="https://www.azeemlab.com/en">Azeemlab</Link> & BondsGame Media Network Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-6 text-brand-muted">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Support</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
