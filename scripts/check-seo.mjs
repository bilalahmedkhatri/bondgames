import assert from 'node:assert/strict';

// Run against `npm start -- --port 3100` or pass a deployed origin explicitly.
const origin = process.argv[2] || 'http://localhost:3100';
const canonicalOrigin = 'https://www.bondsgame.click';
const headers = { 'user-agent': 'Googlebot' };
const read = async path => {
  const response = await fetch(new URL(path, origin), { headers, redirect: 'manual', signal: AbortSignal.timeout(30000) });
  return { response, html: await response.text() };
};
const tags = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map(match => match[0]);
const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const meta = (html, name) => tags(html, 'meta').find(tag => attribute(tag, 'name') === name || attribute(tag, 'property') === name);
const canonicals = html => tags(html, 'link').filter(tag => attribute(tag, 'rel') === 'canonical');
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));

const { response: sitemapResponse, html: sitemap } = await read('/sitemap.xml');
assert.equal(sitemapResponse.status, 200);
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.ok(locations.length > 11, 'sitemap must include detail pages');
assert.equal(new Set(locations).size, locations.length, 'no duplicate sitemap URLs');
assert.ok(locations.every(url => url.startsWith(`${canonicalOrigin}/`) && !url.includes('?')));
assert.ok(!locations.some(url => /\/(dashboard|compare|guest-post|api)(\/|$)/.test(new URL(url).pathname)));

const titles = new Set();
const internalPaths = new Set();
for (const location of locations) {
  const path = new URL(location).pathname;
  const { response, html } = await read(path);
  assert.equal(response.status, 200, path);
  const canonical = canonicals(html);
  assert.equal(canonical.length, 1, `${path}: one canonical`);
  assert.equal(new URL(attribute(canonical[0], 'href')).href, location, path);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), `${path}: unique title`);
  titles.add(title);
  assert.ok(attribute(meta(html, 'description') || '', 'content'), `${path}: description`);
  assert.ok(!attribute(meta(html, 'robots') || '', 'content')?.includes('noindex'), path);
  assert.equal(new URL(attribute(meta(html, 'og:url') || '', 'content')).href, location, path);
  assert.ok(meta(html, 'og:image') && meta(html, 'twitter:card'), `${path}: social metadata`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${path}: one page heading`);
  const schemas = jsonLd(html);
  for (const anchor of tags(html, 'a')) {
    const href = attribute(anchor, 'href');
    if (href?.startsWith('/') && !href.startsWith('//')) internalPaths.add(new URL(href.replaceAll('&amp;', '&'), canonicalOrigin).pathname);
  }
  if (path.startsWith('/news/')) assert.ok(schemas.some(data => ['Article', 'NewsArticle'].includes(data['@type'])), path);
  if (path.startsWith('/games/')) assert.ok(schemas.some(data => data['@type'] === 'VideoGame'), path);
  if (path !== '/') assert.ok(schemas.some(data => data['@type'] === 'BreadcrumbList'), path);
}

const sitemapPaths = new Set(locations.map(location => new URL(location).pathname));
for (const path of internalPaths) {
  if (sitemapPaths.has(path)) continue;
  const { response } = await read(path);
  assert.ok([200, 307, 308].includes(response.status), `${path}: broken internal link (${response.status})`);
}

for (const path of ['/games?q=nonexistent', '/games?genre=RPG', '/games?platform=PC', '/games?status=Upcoming', '/news?category=Hardware']) {
  const { response, html } = await read(path);
  assert.equal(response.status, 200, path);
  assert.ok(attribute(meta(html, 'robots') || '', 'content')?.includes('noindex'), path);
  if (path.includes('?')) assert.equal(canonicals(html).length, 0, `${path}: no competing canonical on excluded results`);
}
const { html: sorted } = await read('/games?sort=rating');
assert.equal(attribute(canonicals(sorted)[0], 'href'), `${canonicalOrigin}/games`);
for (const [path, target] of [['/compare', '/hardware'], ['/guest-post', '/submit-post']]) {
  const { response } = await read(path);
  assert.equal(response.status, 308, path);
  assert.equal(response.headers.get('location'), target, path);
}
for (const path of ['/dashboard', '/news/missing-seo-test', '/games/missing-seo-test', '/hardware/missing-seo-test', '/missing-seo-test']) {
  const { response, html } = await read(path);
  assert.equal(response.status, 404, path);
  assert.ok(html.includes('noindex'), path);
}
const { html: robots } = await read('/robots.txt');
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
assert.ok(!robots.includes('Disallow: /dashboard'));
const image = await fetch(new URL('/social-image', origin), { signal: AbortSignal.timeout(30000) });
assert.equal(image.status, 200);
assert.ok(image.headers.get('content-type')?.includes('image/png'));
console.log(`SEO checks passed: ${locations.length} sitemap pages, metadata, schema, filters, redirects, 404s, robots and social image.`);
