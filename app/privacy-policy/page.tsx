import React from 'react';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';

import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata = pageMetadata({ "title": "Privacy Policy", "description": "Learn how BondsGame handles personal information, cookies, community submissions and privacy requests.", "path": "/privacy-policy" });

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto lg:px-0 md:px-4 p-3 space-y-8">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

      <div className="space-y-4 border-b border-brand-border pb-6">
        <h1 className="font-heading text-3xl sm:text-4xl font-black text-white">
          Privacy Policy
        </h1>
        <p className="text-sm font-mono text-brand-muted">
          BondsGame
        </p>
      </div>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm sm:text-base leading-relaxed">
        <h2 className="font-heading text-xl font-bold text-white">Information We Collect</h2>
        <p>
          If you contact us about editorial work, sponsorship or advertising, we use the details you send, including your reply address, to review the request and follow up. If you submit a comment, your display name and comment may appear publicly. When you vote in a poll, we use your selected option to calculate the results.
        </p>

        <h2 className="font-heading text-xl font-bold text-white">Analytics & Cookies</h2>
        <p>
          We use Vercel Analytics, Ahrefs Analytics and Microsoft Clarity to understand site usage and identify usability issues. These services may use cookies or similar technologies to measure visits and interactions. Retailers linked from BondsGame apply their own privacy policies.
        </p>
        <h2 className="font-heading text-xl font-bold text-white">Privacy Requests</h2>
        <p>For a question about your information or a request to correct or remove it, <Link href="/contact#contact-form" className="text-brand-cyan underline underline-offset-4">contact the BondsGame team</Link>. Include the affected page or submission if you know it. Do not include passwords or payment card details.</p>
      </div>
    </div>
  );
}
