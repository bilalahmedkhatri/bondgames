import React, { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { absoluteUrl, isPreview } from '@/lib/seo';
import { getCreatorProfileBySlug } from '@/lib/db/creators';
import { getGames } from '@/lib/db/games';
import { CreatorProfileView } from '@/components/CreatorProfileView';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const getCreatorProfile = cache(getCreatorProfileBySlug);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return { title: 'Creator Not Found | BondsGame' };
  }

  const profile = await getCreatorProfile(slug);
  if (!profile) {
    return { title: 'Creator Not Found | BondsGame' };
  }
  const { creator } = profile;

  return {
    title: `${creator.name} - ${creator.role}`,
    description: creator.bio,
    alternates: {
      canonical: absoluteUrl(`/creators/${creator.slug}`),
    },
    robots: { index: !isPreview, follow: true },
    openGraph: {
      title: `${creator.name} | BondsGame Team`,
      description: creator.bio,
      url: absoluteUrl(`/creators/${creator.slug}`),
      images: [{ url: creator.avatar }],
    },
  };
}

export default async function CreatorIndividualPage({ params }: PageProps) {
  const { slug } = await params;

  // Strict slug validation (Security: prevents path traversal and injection)
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    notFound();
  }

  const profile = await getCreatorProfile(slug);
  if (!profile) {
    notFound();
  }
  const { creator, allCreators, benchmarks, reviews, blogPosts } = profile;
  const allGames = await getGames();

  return (
    <CreatorProfileView
      creator={creator}
      allCreators={allCreators}
      validGameSlugs={allGames.map((g) => g.slug)}
      benchmarks={benchmarks}
      reviews={reviews}
      blogPosts={blogPosts}
    />
  );
}
