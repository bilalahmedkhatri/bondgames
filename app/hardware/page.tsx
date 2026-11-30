import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getHardwareDetail, getHardwareDetailSlugs } from '@/lib/db/hardware-details';
import { pageMetadata } from '@/lib/seo';
import type { HardwareDetail } from '@/lib/types';
import {
  Cpu,
  ShieldCheck,
  ArrowUpRight,
  Activity,
  CalendarDays,
} from 'lucide-react';

export const metadata: Metadata = pageMetadata({
  title: 'Gaming Hardware Comparisons & Benchmarks',
  description:
    'Compare gaming hardware specifications and explore GPU comparisons, PC performance breakdowns and game system requirements.',
  path: '/hardware',
});

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

export default function HardwareDetailHubPage() {
  const details = getHardwareDetailSlugs()
    .map((slug) => getHardwareDetail(slug))
    .filter((detail): detail is HardwareDetail => Boolean(detail));

  const [featured, ...rest] = details;
  const totalBenchmarks = details.reduce((sum, detail) => sum + detail.benchmarks.length, 0);

  return (
    <main className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Hardware Lab' },
        ]}
      />

      {/* Hero masthead */}
      <header className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-10 space-y-5 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-bl from-brand-cyan/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-gradient-to-tr from-brand-red/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/30 px-3 py-1 rounded-full">
            <Cpu className="w-3.5 h-3.5" /> Hardware Testing Lab
          </span>

          <h1 className="font-heading text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight max-w-4xl">
            Head-to-Head Hardware Breakdowns
          </h1>

          <p className="text-sm sm:text-base text-brand-muted max-w-3xl leading-relaxed">
            Every flagship showdown gets its own deep-dive dossier: real in-game frame rates,
            synthetic graphics indices, memory bandwidth telemetry, and the staff rigs behind the
            numbers. No publisher influence, no cherry-picked charts.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="text-[11px] font-mono font-semibold text-white bg-black/40 border border-brand-border px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-brand-cyan" />
              {details.length} Deep-Dive Breakdown{details.length === 1 ? '' : 's'}
            </span>
            <span className="text-[11px] font-mono font-semibold text-white bg-black/40 border border-brand-border px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-brand-purple" />
              {totalBenchmarks} Benchmarked Titles
            </span>
            <span className="text-[11px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Zero Publisher Influence
            </span>
          </div>
        </div>
      </header>

      {/* Featured breakdown */}
      {featured && (
        <section className="space-y-6">
          <SectionHeader
            title="Featured Showdown"
            subtitle="The latest comparison to leave the benchmark chamber."
            accent="red"
          />

          <Link
            href={`/hardware/${featured.slug}`}
            className="group block relative overflow-hidden rounded-3xl border border-brand-border bg-brand-surface p-5 sm:p-8 space-y-6 hover:border-brand-cyan/50 focus-visible:border-brand-cyan transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-brand-red/10 to-transparent rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/30 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <Cpu className="w-3 h-3" /> {featured.eyebrow}
              </span>
              <span className="text-[11px] font-mono text-brand-muted flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" /> Updated {formatDate(featured.updatedAt)}
              </span>
            </div>

            <div className="space-y-2 relative z-10">
              <h2 className="font-heading text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight line-clamp-2 group-hover:text-brand-cyan transition-colors">
                {featured.title}
              </h2>
              <p className="text-sm text-brand-muted max-w-3xl leading-relaxed line-clamp-2">
                {featured.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-2xl bg-black/40 border border-brand-border p-5 relative z-10">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-brand-red">
                  {featured.comparison.deviceA.tag}
                </span>
                <div className="font-heading text-xl sm:text-2xl font-black text-white leading-tight">
                  {featured.comparison.deviceA.shortName}
                </div>
                <div className="text-xs font-mono text-brand-muted">
                  {featured.comparison.deviceA.price}
                </div>
              </div>

              <div className="justify-self-center w-12 h-12 rounded-full border border-brand-border bg-brand-bg flex items-center justify-center font-heading text-xs font-black text-brand-muted">
                VS
              </div>

              <div className="space-y-1 sm:text-right">
                <span className="text-[10px] font-mono uppercase font-bold text-brand-cyan">
                  {featured.comparison.deviceB.tag}
                </span>
                <div className="font-heading text-xl sm:text-2xl font-black text-white leading-tight">
                  {featured.comparison.deviceB.shortName}
                </div>
                <div className="text-xs font-mono text-brand-muted">
                  {featured.comparison.deviceB.price}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
              {featured.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-black/30 border border-brand-border rounded-xl p-3 text-center"
                >
                  <div className="font-heading font-black text-base sm:text-lg text-white">
                    {kpi.value}
                  </div>
                  <div className="text-[10px] font-mono text-brand-muted uppercase tracking-wider mt-0.5">
                    {kpi.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-brand-border/60 relative z-10">
              <span className="text-[11px] font-mono text-brand-muted flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                {featured.benchmarks.length} benchmarked titles • {featured.faqs.length} lab FAQs
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono font-bold text-brand-cyan">
                Read Full Breakdown
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* Archive grid */}
      {rest.length > 0 && (
        <section>
          <SectionHeader
            title="Breakdown Archive"
            subtitle="Previous component showdowns from the laboratory archive."
            accent="cyan"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rest.map((detail) => (
              <Link
                key={detail.slug}
                href={`/hardware/${detail.slug}`}
                className="group flex flex-col p-5 rounded-2xl bg-brand-surface border border-brand-border hover:border-brand-cyan/50 transition-all duration-300 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-cyan">
                    {detail.eyebrow}
                  </span>
                  <span className="text-[10px] font-mono text-brand-muted">
                    {formatDate(detail.updatedAt)}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-black text-white leading-snug line-clamp-2 group-hover:text-brand-cyan transition-colors">
                  {detail.title}
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">
                  {detail.description}
                </p>
                <div className="flex items-center gap-2 pt-3 border-t border-brand-border/60 mt-auto text-xs font-mono">
                  <span className="text-brand-red font-bold">{detail.comparison.deviceA.shortName}</span>
                  <span className="text-brand-muted">vs</span>
                  <span className="text-brand-cyan font-bold">{detail.comparison.deviceB.shortName}</span>
                  <span className="ml-auto text-brand-muted flex items-center gap-1">
                    {detail.benchmarks.length} titles
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Editorial standards */}
      <div className="p-4 rounded-xl bg-brand-surface border border-brand-border flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-xs font-mono text-brand-muted leading-relaxed">
          <strong className="text-white">Laboratory Standards:</strong> every breakdown is built from
          five reproducible 60-second in-game passes on calibrated test benches, with 0.1% frametime
          lows captured directly from the GPU pipeline. Coverage is never sponsored or reviewed by
          hardware vendors before publication.
        </p>
      </div>
    </main>
  );
}
