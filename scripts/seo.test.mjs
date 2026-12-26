import assert from 'node:assert/strict';
import { test } from 'node:test';
import { absoluteUrl, createBaseMetadata, isoDate, pageMetadata, serializeJsonLd } from '../lib/seo.ts';

test('canonical and social URLs use the confirmed www production host', () => {
  const metadata = pageMetadata({ title: 'Example', description: 'Example description', path: '/news/example' });
  assert.equal(metadata.alternates.canonical, 'https://www.bondsgame.click/news/example');
  assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
  assert.equal(metadata.twitter.card, 'summary_large_image');
  assert.equal(absoluteUrl('/games'), 'https://www.bondsgame.click/games');
});

test('private and search pages can prohibit indexing without blocking discovery', () => {
  const metadata = pageMetadata({ title: 'Dashboard', description: 'Private profile', path: '/dashboard', noIndex: true });
  assert.deepEqual(metadata.robots, { index: false, follow: true });
});

test('JSON-LD cannot break out of its script element', () => {
  const payload = { headline: '</script><script>alert(1)</script>' };
  const serialized = serializeJsonLd(payload);
  assert.ok(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), payload);
});

test('dates omit missing, invalid and month-only source values', () => {
  assert.equal(isoDate(''), undefined);
  assert.equal(isoDate('invalid'), undefined);
  assert.equal(isoDate('Nov 2026'), undefined);
  assert.equal(isoDate('Oct 22, 2026'), '2026-10-22T00:00:00.000Z');
  assert.equal(isoDate('2026-10-22T10:30:00Z'), '2026-10-22T10:30:00.000Z');
});

test('base metadata keeps canonical, social and entity URLs consistent', () => {
  const { metadata, jsonLd } = createBaseMetadata({
    title: 'Dynamic title', description: 'From a database', path: '/news/example',
    canonicalPath: '/news/canonical', language: 'ur-PK',
    translations: { 'en-US': '/en/news/example', 'ur-PK': '/ur/news/example' },
  });
  assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
  assert.equal(jsonLd['@graph'][2].url, metadata.alternates.canonical);
  assert.equal(metadata.openGraph.locale, 'ur_PK');
  assert.equal(metadata.alternates.languages['en-US'], absoluteUrl('/en/news/example'));
  assert.equal(jsonLd['@graph'].length, 3);
});

test('article metadata uses supplied facts and omits missing dates and ratings', () => {
  const { metadata, jsonLd } = createBaseMetadata({
    title: 'Article', description: 'Description', path: '/news/article',
    authors: [{ name: 'Writer', url: '/team/writer' }],
    article: { type: 'NewsArticle', publishedAt: '2026-10-22', modifiedAt: 'invalid' },
    about: [{ name: 'A game', url: 'https://example.com/game' }],
  });
  const article = jsonLd['@graph'][3];
  assert.equal(metadata.openGraph.type, 'article');
  assert.equal(article['@type'], 'NewsArticle');
  assert.equal(article.datePublished, '2026-10-22T00:00:00.000Z');
  assert.ok(!('dateModified' in article));
  assert.ok(!('aggregateRating' in article));
  assert.equal(article.author[0].url, absoluteUrl('/team/writer'));
  assert.equal(article.about[0].sameAs, 'https://example.com/game');
});

test('base metadata supports noindex and omitted canonicals without weakening preview rules', () => {
  const { metadata, jsonLd } = createBaseMetadata({
    title: 'Search', description: 'Results', path: '/games?search=test',
    noIndex: true, canonicalPath: null,
  });
  assert.equal(metadata.robots.index, false);
  assert.equal(metadata.robots.follow, true);
  assert.ok(!('canonical' in metadata.alternates));
  assert.equal(jsonLd['@graph'][2].url, absoluteUrl('/games?search=test'));
});
