import React from 'react';
import type { Metadata } from 'next';
import { 
  getCreators, 
  getLeadCreator, 
  getCreatorBenchmarks, 
  getCreatorGameReviews, 
  getCreatorBlogPosts 
} from '@/lib/db/creators';
import { CreatorProfileView } from '@/components/CreatorProfileView';

export const metadata: Metadata = {
  title: 'Editorial Creators & Staff Profiles | BondsGame',
  description: 'Meet BondsGame lead gaming journalists, hardware benchmark architects, and certified review critics.',
};

export default async function CreatorsPage() {
  const allCreators = await getCreators();
  const leadCreator = await getLeadCreator();

  // Fetch relational data strictly for lead creator from Supabase
  const [benchmarks, reviews, blogPosts] = await Promise.all([
    getCreatorBenchmarks(leadCreator.id),
    getCreatorGameReviews(leadCreator.id),
    getCreatorBlogPosts(leadCreator.id),
  ]);

  return (
    <CreatorProfileView
      creator={leadCreator}
      allCreators={allCreators}
      benchmarks={benchmarks}
      reviews={reviews}
      blogPosts={blogPosts}
    />
  );
}
