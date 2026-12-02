import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { getCreators } from '@/lib/db/creators';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  ShieldCheck,
  MapPin,
  Sparkles,
  Mail,
  Cpu,
  Users,
  FlaskConical,
  PenLine,
  ChevronRight,
  Star,
} from 'lucide-react';
import type { Creator } from '@/lib/types';

export const metadata: Metadata = pageMetadata({
  title: 'Team, Engineers, Critics & Creators',
  description:
    'Meet the founders, engineers, analysts, and review critics behind BondsGame - your trusted source for gaming benchmarks, dispatches, and verified game ratings.',
  path: '/creators',
});

// Map department → color accent & icon label
const DEPT_STYLES: Record<string, { accent: string; border: string; pill: string }> = {
  'Engineering & Core Platform': { accent: 'text-brand-cyan', border: 'border-brand-cyan/40', pill: 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30' },
  'Gaming Economy & M&A': { accent: 'text-brand-purple', border: 'border-brand-purple/40', pill: 'bg-brand-purple/10 text-brand-purple border-brand-purple/30' },
  'Guides & Strategy Lab': { accent: 'text-emerald-400', border: 'border-emerald-400/40', pill: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/30' },
  'Hardware Lab & Engine Tech': { accent: 'text-brand-amber', border: 'border-brand-amber/40', pill: 'bg-brand-amber/10 text-brand-amber border-brand-amber/30' },
  'Editorial Reviews & Narrative': { accent: 'text-pink-400', border: 'border-pink-400/40', pill: 'bg-pink-400/10 text-pink-400 border-pink-400/30' },
  'Hardware Lab': { accent: 'text-brand-amber', border: 'border-brand-amber/40', pill: 'bg-brand-amber/10 text-brand-amber border-brand-amber/30' },
  'Action, Fighting & Shooters': { accent: 'text-brand-red', border: 'border-brand-red/40', pill: 'bg-brand-red/10 text-brand-red border-brand-red/30' },
};

function deptStyle(dept: string) {
  return DEPT_STYLES[dept] ?? { accent: 'text-brand-muted', border: 'border-brand-border', pill: 'bg-brand-surface text-brand-muted border-brand-border' };
}

function CreatorCard({ c }: { c: Creator }) {
  const style = deptStyle(c.department);
  return (
    <Link
      href={`/creators/${c.slug}`}
      className="group flex flex-col bg-brand-surface border border-brand-border rounded-2xl overflow-hidden hover:border-slate-600 hover:shadow-xl transition-all duration-300"
    >
      {/* Avatar header */}
      <div className="relative h-20 bg-gradient-to-br from-slate-900 via-brand-surface to-brand-bg border-b border-brand-border/60">
        <div className="absolute inset-0 bg-[radial-gradient(#e63946_1px,transparent_1px)] [background-size:20px_20px] opacity-10" />
        <div className="absolute -bottom-8 left-5">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-brand-bg bg-brand-bg shadow-xl ring-2 ring-black/40">
            <Image src={c.avatar} alt={c.name} fill unoptimized className="object-cover" sizes="64px" />
          </div>
          {c.verified && (
            <span className="absolute -bottom-1.5 -right-1.5 bg-brand-red text-white p-1 rounded-full border-2 border-brand-bg shadow" title="Verified BondsGame Creator">
              <ShieldCheck className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>

      {/* Identity */}
      <div className="pt-10 px-5 pb-5 flex flex-col flex-1 space-y-3">
        <div>
          <h3 className="font-heading font-black text-white text-base group-hover:text-brand-red transition-colors leading-tight">
            {c.name}
          </h3>
          <p className="text-[11px] font-mono text-brand-cyan mt-0.5">{c.handle}</p>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-slate-300 font-semibold leading-snug flex items-start gap-1.5">
            <Sparkles className="w-3 h-3 text-brand-purple shrink-0 mt-0.5" />
            {c.role}
          </p>
          <p className="text-[11px] text-brand-muted font-mono flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" />
            {c.location}
          </p>
        </div>

        {/* Department Pill */}
        <span className={`self-start px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${style.pill}`}>
          {c.department}
        </span>

        {/* Specialties */}
        <div className="flex flex-wrap gap-1 pt-1">
          {c.specialties.slice(0, 3).map(s => (
            <span key={s} className="text-[10px] font-mono text-slate-400 bg-black/30 border border-brand-border/60 px-1.5 py-0.5 rounded">
              #{s}
            </span>
          ))}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-brand-border/50">
          <div className="text-center">
            <div className="font-heading font-black text-white text-sm">{c.stats.articlesPublished}</div>
            <div className="text-[9px] font-mono text-brand-muted uppercase tracking-wide">Articles</div>
          </div>
          <div className="text-center">
            <div className="font-heading font-black text-brand-red text-sm">{c.stats.gamesScored}</div>
            <div className="text-[9px] font-mono text-brand-muted uppercase tracking-wide">Reviews</div>
          </div>
          <div className="text-center">
            <div className="font-heading font-black text-brand-cyan text-sm">{c.stats.monthlyReaders}</div>
            <div className="text-[9px] font-mono text-brand-muted uppercase tracking-wide">Readers</div>
          </div>
        </div>

        {/* CTA */}
        <div className="pt-2 flex items-center justify-between">
          <span className="text-[11px] font-mono text-brand-muted">{c.stats.yearsActive} at BondsGame</span>
          <span className="text-[11px] font-mono font-semibold text-slate-300 group-hover:text-white flex items-center gap-0.5 transition-colors">
            View Profile <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function FounderSpotlight({ c }: { c: Creator }) {
  return (
    <Link
      href={`/creators/${c.slug}`}
      className="group relative flex flex-col sm:flex-row gap-5 bg-brand-surface border border-brand-border hover:border-brand-red rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-brand-red/10 p-5 sm:p-7"
    >
      <div className="absolute inset-0 bg-[radial-gradient(#e63946_1px,transparent_1px)] [background-size:20px_20px] opacity-5 pointer-events-none" />
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-brand-red/10 to-transparent rounded-bl-full pointer-events-none" />

      <div className="relative shrink-0 self-center sm:self-start">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-brand-red bg-brand-bg shadow-2xl ring-4 ring-black/40">
          <Image src={c.avatar} alt={c.name} fill unoptimized className="object-cover" sizes="112px" />
        </div>
        {c.verified && (
          <span className="absolute -bottom-2 -right-2 bg-brand-red text-white p-1.5 rounded-full border-2 border-brand-bg shadow-lg" title="Verified BondsGame Creator">
            <ShieldCheck className="w-4 h-4" />
          </span>
        )}
      </div>

      <div className="flex-1 space-y-3 relative z-10 min-w-0">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="font-heading text-xl sm:text-2xl font-black text-white group-hover:text-brand-red transition-colors">
              {c.name}
            </h3>
            <span className="font-mono text-xs text-brand-cyan">{c.handle}</span>
            {c.isFounder && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brand-red/15 text-brand-red border border-brand-red/40">
                <ShieldCheck className="w-3 h-3" /> Founder
              </span>
            )}
          </div>
          <p className="text-xs font-mono text-brand-muted flex flex-wrap items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-brand-purple" /> {c.role}
            <span className="mx-1">•</span>
            <MapPin className="w-3 h-3" /> {c.location}
          </p>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{c.bio}</p>

        <div className="flex flex-wrap gap-1.5">
          {c.specialties.map(s => (
            <span key={s} className="text-[11px] font-mono text-slate-300 bg-black/40 border border-brand-border px-2 py-1 rounded-md">
              #{s}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-brand-border/50">
          <div className="flex gap-4 text-xs font-mono">
            <span><span className="font-bold text-white">{c.stats.articlesPublished}</span> <span className="text-brand-muted">Articles</span></span>
            <span><span className="font-bold text-brand-red">{c.stats.gamesScored}</span> <span className="text-brand-muted">Reviews</span></span>
            <span><span className="font-bold text-brand-cyan">{c.stats.monthlyReaders}</span> <span className="text-brand-muted">Readers/mo</span></span>
          </div>
          <span className="ml-auto font-mono font-semibold text-xs text-slate-300 group-hover:text-white flex items-center gap-1 transition-colors">
            View Profile <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default async function CreatorsHubPage() {
  const allCreators = await getCreators();

  const founders = allCreators.filter(c => c.isFounder);
  const engineering = allCreators.filter(c => !c.isFounder && (c.teamGroup === 'engineer' || c.teamGroup === 'developer'));
  const marketing = allCreators.filter(c => !c.isFounder && c.teamGroup === 'marketer');
  const analysts = allCreators.filter(c => !c.isFounder && c.teamGroup === 'analyst');
  const editorial = allCreators.filter(c => c.teamGroup === 'editorial');

  const totalArticles = allCreators.reduce((s, c) => s + (c.stats?.articlesPublished ?? 0), 0);
  const totalReviews = allCreators.reduce((s, c) => s + (c.stats?.gamesScored ?? 0), 0);

  return (
    <div className="max-w-7xl mx-auto lg:px-0 md:px-4 px-3 py-6 space-y-14">
      <Breadcrumbs items={[{ label: 'Team & Creators' }]} />

      {/* ═══════════════════════════════════════════════════════
          SECTION 1 — MASTHEAD HERO
          ═══════════════════════════════════════════════════════ */}
      <section className="border-b border-brand-border pb-10 space-y-6">
        <div className="space-y-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-red flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> BondsGame Masthead
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Founders, Engineers,<br className="hidden sm:block" /> Critics &amp; Creators
          </h1>
          <p className="text-sm sm:text-base text-brand-muted max-w-3xl leading-relaxed">
            The engineers, analysts, and critics behind BondsGame&apos;s benchmarks, dispatches, and verified game ratings. Every score is earned in-lab — zero paid reviews, zero publisher bias.
          </p>
        </div>

        {/* Top Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Team Members', value: `${allCreators.length}`, color: 'text-white' },
            { label: 'Articles Published', value: `${totalArticles}+`, color: 'text-brand-cyan' },
            { label: 'Games Reviewed', value: `${totalReviews}+`, color: 'text-brand-red' },
            { label: 'Lab Independence', value: '100%', color: 'text-emerald-400' },
          ].map(m => (
            <div key={m.label} className="bg-brand-surface border border-brand-border rounded-xl p-4 text-center">
              <div className={`font-heading text-2xl font-black ${m.color}`}>{m.value}</div>
              <div className="text-[10px] font-mono text-brand-muted uppercase tracking-wider mt-0.5">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 2 — FOUNDERS & LEADERSHIP
          ═══════════════════════════════════════════════════════ */}
      <section className="space-y-6">
        <SectionHeader
          title="Founders & Leadership"
          subtitle="The people directing BondsGame's platform, editorial standards, and hardware lab."
          accent="red"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {founders.map(c => (
            <FounderSpotlight key={c.id} c={c} />
          ))}
        </div>
      </section>

      {engineering.length > 0 && (
        <section className="space-y-6">
          <SectionHeader
            title="Engineering & Product"
            subtitle="Frontend, backend, and platform engineers building the BondsGame experience."
            accent="cyan"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {engineering.map(c => (
              <CreatorCard key={c.id} c={c} />
            ))}
          </div>
        </section>
      )}

      {marketing.length > 0 && (
        <section className="space-y-6">
          <SectionHeader
            title="Marketing & Partnerships"
            subtitle="Audience growth, brand partnerships, and community outreach."
            accent="purple"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {marketing.map(c => (
              <CreatorCard key={c.id} c={c} />
            ))}
          </div>
        </section>
      )}

      {analysts.length > 0 && (
        <section className="space-y-6">
          <SectionHeader
            title="Analysis & Market Research"
            subtitle="Industry economics, studio deals, and publisher earnings coverage."
            accent="cyan"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {analysts.map(c => (
              <CreatorCard key={c.id} c={c} />
            ))}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════
          SECTION 3 — EDITORIAL & SPECIALISTS
          ═══════════════════════════════════════════════════════ */}
      <section className="space-y-6">
        <SectionHeader
          title="Editorial Critics & Specialists"
          subtitle="Select any critic to view their published dispatches, game scorecards, and hardware bench setup."
          accent="cyan"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {editorial.map(c => (
            <CreatorCard key={c.id} c={c} />
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 4 — EDITORIAL ETHICS & BENCHMARKING STANDARDS
          ═══════════════════════════════════════════════════════ */}
      <section className="bg-brand-surface border border-brand-border rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-brand-border/60 pb-5">
          <FlaskConical className="w-5 h-5 text-brand-cyan shrink-0" />
          <div>
            <h2 className="font-heading text-lg font-bold text-white uppercase tracking-wide">Editorial Independence &amp; Testing Methodology</h2>
            <p className="text-xs font-mono text-brand-muted mt-0.5">How we benchmark, review, and score games — zero publisher influence.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              icon: <Cpu className="w-4 h-4 text-brand-cyan" />,
              title: 'GPU & Hardware Benchmarks',
              body: 'All FPS benchmarks are captured from real in-game gameplay sessions — no synthetic workloads, no cherry-picked sequences. We measure frame times, 1% lows, and thermal throttle behaviour across 4K Ultra, 1440p High, and 1080p Competitive presets on reference-spec test rigs.',
            },
            {
              icon: <Star className="w-4 h-4 text-brand-red" />,
              title: '10-Point Review Scale',
              body: 'Scores run from 1–10 with one decimal. A 9.0+ demands genre-defining craft. We never accept payment, early-access gifting, or publisher sponsorships in exchange for score consideration. All review copies are logged in our transparency ledger.',
            },
            {
              icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
              title: 'Verified Staff Policy',
              body: 'Every creator on this masthead is a full-time or contracted BondsGame specialist. No anonymous bylines. Specialist verification requires passing a hardware benchmark calibration and a scored writing assessment with editorial standards review.',
            },
            {
              icon: <PenLine className="w-4 h-4 text-brand-purple" />,
              title: 'Corrections & Updates',
              body: 'Factual errors are corrected transparently with timestamps. If a game receives a major post-launch patch that substantially changes our verdict, we revisit and update our scorecard — clearly dated — without altering the original review body.',
            },
          ].map(item => (
            <div key={item.title} className="bg-black/30 border border-brand-border/60 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                {item.icon}
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 5 — CONTRIBUTOR CALLOUT CTA
          ═══════════════════════════════════════════════════════ */}
      <section className="relative rounded-2xl overflow-hidden border border-brand-border bg-brand-surface p-6 sm:p-10">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-red/10 via-transparent to-brand-purple/10 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-amber">
              Join the Team
            </span>
            <h2 className="font-heading text-xl sm:text-2xl font-black text-white">
              Freelance Writers &amp; Hardware Reviewers Welcome
            </h2>
            <p className="text-sm text-brand-muted max-w-xl">
              Covering gaming news, game reviews, or hardware benchmarks? Pitch your story or apply for a contributor spot. We review every submission with editorial standards.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/submit-post"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-red hover:bg-brand-redDark text-white text-sm font-bold rounded-xl transition-colors font-mono"
            >
              <PenLine className="w-4 h-4" /> Submit a Post
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-surface hover:bg-brand-surfaceHover border border-brand-border text-brand-muted hover:text-white text-sm font-mono rounded-xl transition-colors"
            >
              <Mail className="w-4 h-4" /> Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
