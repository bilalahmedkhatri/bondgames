import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { BenchmarkChart } from '@/components/BenchmarkChart';
import { getHardwareDetail, getHardwareDetailSlugs } from '@/lib/db/hardware-details';
import { getCreators } from '@/lib/db/creators';
import { absoluteUrl, pageMetadata, serializeJsonLd, SITE_NAME, SITE_URL } from '@/lib/seo';
import type { BenchmarkResult } from '@/lib/types';
import {
  Cpu,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Layers,
  HardDrive,
  Activity,
  HelpCircle,
  Terminal,
  ArrowLeft,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const KPI_COLORS = ['text-white', 'text-brand-red', 'text-brand-cyan', 'text-emerald-400'];
const METHOD_ICONS = [Cpu, HardDrive, Activity];
const METHOD_COLORS = ['text-brand-cyan', 'text-brand-purple', 'text-emerald-400'];
const FAQ_COLORS = ['text-brand-red', 'text-brand-cyan', 'text-brand-purple', 'text-emerald-400'];

export function generateStaticParams() {
  return getHardwareDetailSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = getHardwareDetail(slug);
  if (!detail) return { title: 'Hardware Breakdowns | BondsGame' };

  const { seo } = detail;
  const metadata = pageMetadata({
    title: seo.metaTitle,
    description: seo.metaDescription,
    path: seo.canonicalPath,
    image: seo.ogImage,
  });
  metadata.keywords = seo.keywords;
  metadata.openGraph = {
    ...metadata.openGraph,
    type: 'article',
    title: `${seo.ogTitle} | ${SITE_NAME}`,
    description: seo.ogDescription,
    images: [{ url: absoluteUrl(seo.ogImage), alt: seo.ogTitle }],
  };
  metadata.twitter = {
    card: 'summary_large_image',
    title: `${seo.ogTitle} | ${SITE_NAME}`,
    description: seo.ogDescription,
    images: [absoluteUrl(seo.ogImage)],
  };
  return metadata;
}

export default async function HardwareDetailPage({ params }: PageProps) {
  const { slug } = await params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) redirect('/hardware');

  const detail = getHardwareDetail(slug);
  if (!detail) redirect('/hardware');

  const creators = await getCreators();
  const creatorBySlug = new Map(creators.map((creator) => [creator.slug, creator]));
  const author = creatorBySlug.get(detail.author.slug);
  const authorName = author?.name || detail.author.name;
  const authorRole = author?.role || detail.author.role;

  const { comparison, seo, sections } = detail;
  const pageUrl = `${SITE_URL}${seo.canonicalPath}`;

  const toResults = (key: 'fps4k' | 'fps1440p'): BenchmarkResult[] =>
    detail.benchmarks.map((b) => ({
      hardware: `${b.title} (${b.gpuNote})`,
      score: b[key],
      gameSlug: b.gameSlug,
    }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${pageUrl}#article`,
        headline: detail.title,
        description: seo.metaDescription,
        abstract: seo.aiSummary,
        url: pageUrl,
        inLanguage: 'en-US',
        isAccessibleForFree: true,
        articleSection: seo.articleSection,
        keywords: seo.keywords.join(', '),
        about: seo.entities.map((name) => ({ '@type': 'Thing', name })),
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.aeo-direct-answer'],
        },
        dateModified: detail.updatedAt,
        author: {
          '@type': 'Person',
          name: authorName,
          jobTitle: authorRole,
          url: `${SITE_URL}/creators/${detail.author.slug}`,
        },
        publisher: {
          '@type': 'Organization',
          name: 'BondsGame',
          url: SITE_URL,
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.webp` },
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: detail.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  };

  return (
    <main className="max-w-7xl mx-auto lg:px-0 md:px-4 p-3 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Hardware Lab', href: '/hardware' },
          { label: detail.title },
        ]}
      />

      {/* Hero masthead */}
      <header className="border-b border-brand-border pb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/30 px-3 py-1 rounded-full flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" /> {detail.eyebrow}
          </span>
          {detail.badges.map((badge) => (
            <span
              key={badge}
              className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1"
            >
              <ShieldCheck className="w-3 h-3" /> {badge}
            </span>
          ))}
        </div>

        <h1 className="font-heading text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          {detail.title}
        </h1>

        <p className="text-sm sm:text-base text-brand-muted max-w-3xl leading-relaxed">
          {detail.description}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          {detail.kpis.map((kpi, i) => (
            <div key={kpi.label} className="bg-brand-surface border border-brand-border rounded-xl p-3.5 text-center">
              <div className={`font-heading font-black text-xl ${KPI_COLORS[i % KPI_COLORS.length]}`}>
                {kpi.value}
              </div>
              <div className="text-[10px] font-mono text-brand-muted uppercase tracking-wider mt-0.5">
                {kpi.label}
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* Verdict */}
      <section className="bg-gradient-to-r from-brand-red/10 via-brand-purple/10 to-brand-cyan/10 border border-brand-border rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-brand-red tracking-wider">
          <Sparkles className="w-4 h-4 text-brand-red" />
          <span>{detail.verdict.eyebrow}</span>
        </div>
        <h2 className="text-base sm:text-lg font-heading font-bold text-white leading-snug">
          {detail.verdict.question}
        </h2>
        <p className="text-sm text-slate-300 font-sans leading-relaxed aeo-direct-answer">
          {detail.verdict.answer}
        </p>

        <div className="rounded-xl bg-black/40 border border-brand-cyan/30 p-3.5 flex items-start gap-2.5">
          <Zap className="w-4 h-4 text-brand-cyan shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-mono text-slate-200 leading-relaxed">
            <strong className="text-brand-cyan uppercase tracking-wider text-[11px]">TL;DR:</strong>{' '}
            {seo.tldr}
          </p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {seo.keyFacts.map((fact) => (
            <li key={fact} className="flex items-start gap-2 text-xs font-mono text-slate-300 leading-relaxed">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" /> {fact}
            </li>
          ))}
        </ul>
      </section>

      {/* Head-to-head showdown */}
      <section className="bg-brand-surface border border-brand-border rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-brand-red/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 pb-6 relative z-10">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-red flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-brand-red" /> Head-to-Head Architectural Showdown
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-white mt-1">
              {comparison.title}
            </h2>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg font-bold self-start sm:self-auto flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> {sections.comparisonBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          <div className="p-6 rounded-2xl bg-black/40 border border-brand-border hover:border-brand-red/50 transition-all duration-300 space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase font-bold text-brand-red">
                {comparison.deviceA.tag}
              </span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-brand-red/20 text-brand-red border border-brand-red/40 font-bold">
                {comparison.deviceA.badge}
              </span>
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-black text-white group-hover:text-brand-red transition-colors">
              {comparison.deviceA.name}
            </h3>
            <div className="flex items-center justify-between text-sm font-mono pt-3 border-t border-brand-border/60">
              <span className="text-brand-muted">Target MSRP:</span>
              <span className="text-white font-bold">{comparison.deviceA.price}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-mono">
              <span className="text-brand-muted">Synthetic Graphic Index:</span>
              <span className="text-emerald-400 font-bold">{comparison.deviceA.highlightScore}</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-black/40 border border-brand-border hover:border-brand-cyan/50 transition-all duration-300 space-y-3 relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase font-bold text-brand-cyan">
                {comparison.deviceB.tag}
              </span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/40 font-bold">
                {comparison.deviceB.badge}
              </span>
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-black text-white group-hover:text-brand-cyan transition-colors">
              {comparison.deviceB.name}
            </h3>
            <div className="flex items-center justify-between text-sm font-mono pt-3 border-t border-brand-border/60">
              <span className="text-brand-muted">Current MSRP:</span>
              <span className="text-white font-bold">{comparison.deviceB.price}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-mono">
              <span className="text-brand-muted">Synthetic Graphic Index:</span>
              <span className="text-slate-300 font-bold">{comparison.deviceB.highlightScore}</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-brand-border bg-black/40 relative z-10">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-black/80 text-xs font-mono uppercase text-brand-muted">
                <th className="py-3.5 px-5 font-semibold text-white">Specification / Architectural Metric</th>
                <th className="py-3.5 px-5 font-semibold text-brand-red">{comparison.deviceA.name}</th>
                <th className="py-3.5 px-5 font-semibold text-brand-cyan">{comparison.deviceB.name}</th>
                <th className="py-3.5 px-5 font-semibold text-center">Telemetry Advantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60 font-mono text-xs">
              {comparison.metrics.map((row, index) => (
                <tr key={index} className="hover:bg-brand-surfaceHover/60 transition-colors">
                  <td className="py-3.5 px-5 text-white font-semibold flex items-center gap-2.5">
                    <span className="text-brand-muted text-[10px] uppercase font-bold bg-brand-surface px-1.5 py-0.5 rounded border border-brand-border">
                      {row.category}
                    </span>
                    <span>{row.label}</span>
                  </td>
                  <td className={`py-3.5 px-5 ${row.winner === 'A' ? 'text-white font-bold' : 'text-brand-muted'}`}>
                    {row.valA}
                  </td>
                  <td className={`py-3.5 px-5 ${row.winner === 'B' ? 'text-white font-bold' : 'text-brand-muted'}`}>
                    {row.valB}
                  </td>
                  <td className="py-3.5 px-5 text-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        row.winner === 'A'
                          ? 'bg-brand-red/20 text-brand-red border border-brand-red/40'
                          : row.winner === 'B'
                            ? 'bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/40'
                            : 'bg-slate-700/50 text-slate-300'
                      }`}
                    >
                      {row.winner === 'A'
                        ? comparison.deviceA.shortName
                        : row.winner === 'B'
                          ? comparison.deviceB.shortName
                          : 'Tied'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Benchmarks */}
      <section className="space-y-6">
        <SectionHeader
          title={sections.benchmarks.title}
          subtitle={sections.benchmarks.subtitle}
          accent="cyan"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BenchmarkChart
            title={sections.benchmarks.chart4kTitle}
            results={toResults('fps4k')}
            unit="FPS"
          />
          <BenchmarkChart
            title={sections.benchmarks.chart1440pTitle}
            results={toResults('fps1440p')}
            unit="FPS"
          />
        </div>

        <div className="p-4 rounded-xl bg-brand-surface border border-brand-border flex items-start gap-3">
          <Terminal className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5" />
          <p className="text-xs font-mono text-brand-muted leading-relaxed">
            <strong className="text-white">Benchmarking Telemetry Note:</strong>{' '}
            {sections.benchmarks.note}
          </p>
        </div>
      </section>

      {/* Creator rigs */}
      {detail.creatorRigs.length > 0 && (
        <section className="space-y-6">
          <SectionHeader
            title={sections.creatorRigs.title}
            subtitle={sections.creatorRigs.subtitle}
            accent="purple"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {detail.creatorRigs.map((rig, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-brand-surface border border-brand-border hover:border-slate-600 transition-all duration-300 space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-brand-purple font-semibold">{creatorBySlug.get(rig.creatorSlug || '')?.name || rig.creatorName}</span>
                  <span className="text-[10px] text-brand-muted bg-black/40 px-2 py-0.5 rounded border border-brand-border">
                    {rig.resolution}
                  </span>
                </div>
                <div>
                  <h4 className="font-heading font-bold text-white text-base leading-tight">{rig.game}</h4>
                  <p className="text-xs text-brand-muted font-mono mt-1 line-clamp-1">{rig.hardware}</p>
                </div>
                <div className="pt-3 border-t border-brand-border/60 flex items-center justify-between">
                  <span className="text-xs font-mono text-brand-muted">Measured Pacing:</span>
                  <span className="text-lg font-heading font-black text-brand-cyan">
                    {rig.fps} <span className="text-xs font-normal font-mono text-slate-400">FPS</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Methodology */}
      <section className="bg-brand-surface border border-brand-border rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-brand-border/60 pb-4">
          <Layers className="w-5 h-5 text-brand-red shrink-0" />
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-white uppercase tracking-wide">
              {detail.methodology.title}
            </h2>
            <p className="text-xs font-mono text-brand-muted mt-0.5">{detail.methodology.subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {detail.methodology.cards.map((card, i) => {
            const Icon = METHOD_ICONS[i % METHOD_ICONS.length];
            return (
              <div key={card.title} className="p-4 rounded-xl bg-black/30 border border-brand-border space-y-2">
                <span className={`text-xs font-mono font-bold uppercase flex items-center gap-1.5 ${METHOD_COLORS[i % METHOD_COLORS.length]}`}>
                  <Icon className="w-4 h-4" /> {card.title}
                </span>
                <p className="text-xs font-mono text-slate-300">{card.body}</p>
              </div>
            );
          })}
        </div>

        <blockquote className="border-l-4 border-brand-red bg-black/40 p-4 rounded-r-xl italic text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
          &ldquo;{detail.methodology.quote.text}&rdquo;
          <footer className="mt-2 text-xs font-mono not-italic text-brand-muted">
            — <strong className="text-white">{detail.methodology.quote.author}</strong>, {detail.methodology.quote.role}
          </footer>
        </blockquote>
      </section>

      {/* FAQ */}
      <section className="space-y-6">
        <SectionHeader
          title={sections.faq.title}
          subtitle={sections.faq.subtitle}
          accent="red"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {detail.faqs.map((faq, i) => (
            <div key={faq.question} className="p-5 rounded-2xl bg-brand-surface border border-brand-border space-y-2">
              <h3 className="font-heading font-bold text-white text-base flex items-start gap-2">
                <HelpCircle className={`w-4 h-4 shrink-0 mt-1 ${FAQ_COLORS[i % FAQ_COLORS.length]}`} />
                {faq.question}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer nav */}
      <div className="pt-4 border-t border-brand-border flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/hardware"
          className="inline-flex items-center gap-2 text-sm font-mono font-semibold text-brand-muted hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All Hardware Breakdowns
        </Link>
        <Link
          href={`/creators/${detail.author.slug}`}
          className="text-xs font-mono text-brand-muted hover:text-brand-cyan transition-colors"
        >
          Benchmarked by <span className="text-white font-semibold">{authorName}</span>
        </Link>
      </div>
    </main>
  );
}
