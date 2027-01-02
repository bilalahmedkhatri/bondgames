# Affiliate implementation plan ? BondsGame

Prepared 2026-12-28. Planning only: no affiliate links, partner applications, pricing or public page copy changed by this task. Scope: USA/Canada as TARGET markets, not a claim about measured audience geography. AdSense excluded.

## 1. Reuse the existing foundation

| Existing surface | Proposed change |
|---|---|
| `app/deals/page.tsx` | Replace hardcoded DEALS_LIST with approved, region-specific merchant/product offers; exact product URLs rather than retailer homepages. |
| `components/VerdictCard.tsx` | Keep current editorial rating/summary; render validated offer links from a reusable purchase-links component. |
| `lib/types.ts` Game.purchaseLinks | Preserve current string links as ordinary links; add a separate typed offer model instead of changing old strings into implicit affiliate links. |
| `lib/blog/renderer.tsx`, `lib/blog/sponsorship.ts` | Reuse existing explicit sponsored link marks; verify the authoring/publishing workflow preserves the mark. Add near-link disclosure metadata/rendering for affiliate recommendations. |
| `app/affiliate-policy/page.tsx`, `lib/partner-pages.ts` | Keep canonical `/affiliate-policy`; update actual relationships after approval. No duplicate `/affiliate-disclosure` page required. |
| `app/sitemap.ts`, robots, SEO helpers | Include only published, useful new guide/category pages. Keep filters/search/reporting URLs out of indexable inventories. |
| Existing site analytics | Add commerce events; independently verify which analytics accounts are accessible and actually collecting. |

The existing article model has sponsorship support; an affiliate recommendation is a distinct relationship and should not turn every editorial article into a sponsored article.

## 2. Program approval and region matrix ? first gate

Start by evaluating one game merchant and one hardware merchant rather than integrating many at once.

- Green Man Gaming: the official page offers a Business Affiliate Program for website owners with an application link. Confirm publisher-country eligibility, legal entity, payment destination, regional offers, network acceptance, campaign/sub-ID rules, permitted feeds and commercial terms before applying/integrating. https://www.greenmangaming.com/affiliates/
- Amazon US and Canada: separate country program surfaces exist. Verify the owner's eligibility and account status for each intended market, the applicable agreement/disclosure, link creation rules, allowed image/price use, reporting and any approved cross-region linking configuration. Do not assume that a US tag monetizes Canadian purchases. https://affiliate-program.amazon.com/ and https://associates.amazon.ca/
- GOG and other brands: future candidates only. Current access/terms were not established in this review; do not promise participation or commissions.

Maintain a program register: merchant, region, application/account status, approved site/domain, owner, official terms URL, last review date, reporting access, payout currency, allowed tracking fields and price/image rules. Store secret keys only in server-side environment variables. User completes identity/tax/payment/contract steps when required. No fabricated affiliate IDs. Ordinary store links remain ordinary until approval and a verified tracking link exist.

Acceptance: a documented approved account and one tested authorized link for each enabled region/program. Commission rates and revenue remain unknown until actual account terms/reporting are available.

## 3. Minimal persistent commerce model

Use the existing PostgreSQL connection and SERIAL integer IDs/FKs. Reuse existing blog articles and creator IDs; do not build a second publishing CMS.

- `affiliate_programs`: id, merchant, region, status (pending/active/paused), allowed destination domains, terms URL, reviewed_at. Credentials stay outside tables.
- `affiliate_products`: id, slug, name, brand/model, category, licensed image/source, evidence/testing note, creator_id, active. Link from relevant existing game/guide records through integer FKs or existing article metadata as appropriate to the owning blog schema.
- `affiliate_offers`: id, product_id, program_id, merchant product URL, approved tracking URL, region, currency, optional price/list price, price_source, checked_at, expires_at, enabled. Unique merchant/product/region identity to prevent duplicate offers.
- Daily aggregate click counts by offer_id, internal page/placement ID and date. No full visitor URL/query, email or raw IP in commerce events. Keep click counts separate from confirmed affiliate conversions.
- A private earnings register imported from the network: program_id, reporting period, currency, pending commission, approved commission, reversed/refunded commission, actual payout. Use provider transaction references only if necessary for deduplication and keep them private.

RLS/private server access for internal operations. No browser-accessible program credentials or earnings tables. Prefer the existing editorial workflow for offer entry; an authorized operator can maintain an initial small offer set with validated import tooling. A dedicated commerce admin UI is a later decision based on volume.

## 4. Shared components and destination rules

Create reusable `PurchaseLinks`, `OfferCard` and `AffiliateDisclosure` components, following the existing site design. All program-enabled offers should:

1. Use an approved tracking URL for the exact product and explicit region. Validate HTTPS, no URL credentials and merchant/network allowlisted domains on entry.
2. Have a nearby plain-language commission disclosure and `rel="sponsored noopener noreferrer"` where applicable.
3. Clearly show retailer and region/currency; region selection is user-controlled initially. Do not claim local availability from an unverified IP guess.
4. Show price/discount only when its source, refresh method and permitted use are verified. Otherwise display ?Check current price?. Hide expired offers; disable tracking when a program is paused.
5. Link directly when required by program rules. No universal redirect/cloaking service; choose tracking implementation after reviewing each program's terms. A click event must never block navigation.

Do not change ordinary source/store links into affiliate links based on hostname alone. Monetization must not change review ratings or imply first-hand tests that did not happen.

## 5. Page rollout

Phase A: improve the EXISTING deals and review purchase surfaces first. Replace generic store-homepage destinations with real relevant product pages; keep unmonetized links clearly ordinary. Add accurate offer evidence, review dates and image permissions.

Phase B: launch `/gaming-gear` only after there is a useful curated set and supporting buying advice. Initial category coverage should follow actual research/evidence: mice, keyboards, headsets or monitors as appropriate. Avoid empty filter pages. Publish individual buying guides in the existing blog system, with suitability, drawbacks, evidence and update dates. Separate hands-on testing from sourced specifications.

Phase C: expand categories/programs after reviewing click-to-conversion data. Regional landing pages require genuinely different useful content and verified regional offers; do not create duplicate SEO pages for every parameter.

## 6. Measurement and operating responsibility

Proposed event contract: affiliate_click(offer_id, page_id, placement, selected_region). Server validates IDs against active offers; report aggregates and filter obvious automated duplicates/rate spikes. Raw clicks are directional, not fraud-proof conversions. No PII or affiliate secrets in browser analytics. Review current privacy/consent implementation before enabling extra tracking.

Weekly report, owned by the Content & SEO Editor:

- Useful guide/deal pages published or materially updated, broken/expired links corrected.
- Organic impressions/clicks and the evidence source; priority queries/pages and target countries.
- Clicks by merchant/product/placement, plus network-reported confirmed sales and reversals.
- Net approved commission and actual payouts by currency, separately from sponsored publishing receipts.
- Actions for next week. No estimated earnings presented as actual revenue.

The Partnerships & Outreach Executive owns merchant application follow-ups and business relationships. The editor owns recommendations and evidence; the owner handles account identity/payout approvals. Engineering owns integration/security/deployment.

## 7. Delivery order and release gates

| Phase | Deliverable | Release gate |
|---|---|---|
| Discovery | Existing articles/links inventory and measured baseline | Accessible reporting and ownership verified |
| Accounts | Region/program matrix and applications | Active account and permitted link/feed rules |
| Foundation | Typed products/offers, validation, shared UI, disclosures | Invalid/expired offers and ordinary links handled correctly |
| First release | Small real offer set in `/deals` and selected existing reviews/guides | Exact destinations, real tags, region/currency and visible disclosures checked |
| Tracking | Validated commerce events and network reconciliation | Clicks vs conversions vs payouts clearly separated |
| Expansion | Evidence-backed gear hub and content calendar | Useful content ready and operator assigned |

An engineering estimate comes after account rules, reporting access and the content inventory are confirmed. Approval turnaround is external, so it should not be hidden inside a guaranteed implementation deadline.

## 8. Required verification

- Unit checks: unknown/disabled offer IDs, invalid destinations, expired offers, missing region links and no price evidence.
- Rendering checks: near-CTA disclosure, `rel` attributes, sponsored article labels preserved, ordinary links unchanged, mobile card layout and keyboard access.
- Tracking: analytics outage does not prevent retailer navigation; no raw email/IP/query leakage; valid offer/page IDs only; repeated clicks do not become reported sales.
- Affiliate attribution: use the provider's approved link checker/testing method; do not create self-purchases to test commissions.
- Data/SEO: no database secrets in client bundles, restricted internal tables, canonical metadata, no empty indexable pages.
- Run TypeScript and production build, then verify the deployed pages and provider reporting after release.

## 9. Dependencies before activation

Approved affiliate accounts; confirmed US/Canada scope and account eligibility; current analytics access; authorized product images/evidence; a named editor/operator; and a release target. This task creates the plan, not the affiliate implementation or applications.
