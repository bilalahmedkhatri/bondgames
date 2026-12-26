import React from 'react';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { SPONSORED_PLACEMENT_POLICY } from '@/lib/contributor-guidelines';

import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata = pageMetadata({ "title": "Terms of Service & Editorial Policy", "description": "Read BondsGame terms of service, editorial guidelines, advertising disclosures and affiliate policies.", "path": "/terms" });

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto lg:px-0 md:px-4 p-3 space-y-8">
      <Breadcrumbs items={[{ label: 'Terms of Service & Editorial Policy' }]} />

      <div className="space-y-4 border-b border-brand-border pb-6">
        <h1 className="font-heading text-3xl sm:text-4xl font-black text-white">
          Terms of Service & Editorial Guidelines
        </h1>
        <p className="text-sm font-mono text-brand-muted">
          BondsGame Media Network
        </p>
      </div>

      <div className="prose prose-invert max-w-none text-slate-300 space-y-6 text-sm sm:text-base leading-relaxed">
        <h2 className="font-heading text-xl font-bold text-white">1. Editorial Independence & Review Standards</h2>
        <p>
          BondsGame controls its independent review scores, benchmark conclusions and recommendations. Review access, hardware samples, affiliate commissions and sponsorship do not buy a score, a favourable verdict or control over independent coverage.
        </p>
        <p><Link href="/editorial-guidelines" className="text-brand-cyan underline underline-offset-4">Read the full editorial guidelines</Link> for sourcing, reviews, benchmark methodology and corrections.</p>

        <h2 className="font-heading text-xl font-bold text-white">2. Affiliate Disclosures & Transparency</h2>
        <p>
          Where an affiliate arrangement applies, BondsGame may earn a commission from a qualifying purchase. We disclose that relationship near the link and mark commission-earning links with <code>rel=&quot;sponsored&quot;</code>. A retailer link alone does not indicate an affiliate relationship.
        </p>
        <p><Link href="/affiliate-policy" className="text-brand-cyan underline underline-offset-4">Read the affiliate policy</Link> for link disclosures, retailer purchases and commercial relationships.</p>

        <h2 className="font-heading text-xl font-bold text-white">3. Contributor & Sponsored Content Guidelines</h2>
        <p>
          {SPONSORED_PLACEMENT_POLICY}
        </p>
        <p>
          Before booking, confirm the package, fee, publication scope, any agreed promotion, and the applicable cancellation or refund terms in writing. Sending an inquiry does not book a placement or commit you to pay.
        </p>
        <p><Link href="/submit-post#sponsored-content" className="text-brand-cyan underline underline-offset-4">View sponsored article packages</Link>.</p>
      </div>
    </div>
  );
}
