#!/usr/bin/env node
/**
 * Upserts researched games from a JSON file into the `games` table.
 *
 * Usage: node scripts/games-import.mjs <games.json> [--dry-run]
 *   --dry-run  validate + report, touch no database
 *
 * JSON shape: { "games": [ { slug, title, ..., seo: { ... } } ] }
 * Existing cover_image / hero_image are preserved when the JSON omits them.
 * DB: DATABASE_URL from the environment, else from .env.local in the cwd.
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import postgres from 'postgres';
import { loadB2Config } from './lib/b2.mjs';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUSES = new Set(['Released', 'Upcoming', 'Early Access']);
const BADGES = new Set(['Must Play', "Editors' Choice", 'Recommended', 'Skip It']);
const KNOWN_PLATFORMS = new Set(['PC', 'PS5', 'Xbox Series X', 'Nintendo Switch', 'Mobile']);
const SPEC_KEYS = ['os', 'cpu', 'gpu', 'ram', 'storage'];

const warnings = [];
const errors = [];
const warn = (msg) => warnings.push(msg);
const fail = (msg) => errors.push(msg);

const args = process.argv.slice(2).filter((a) => a !== '--dry-run');
const dryRun = process.argv.includes('--dry-run');
const input = args[0];

if (!input) {
  console.error('Usage: node scripts/games-import.mjs <games.json> [--dry-run]');
  process.exit(1);
}
if (!existsSync(input)) {
  console.error(`JSON file not found: ${input}`);
  process.exit(1);
}

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const str = (value, field, slug, { required = false } = {}) => {
  if (value == null) {
    if (required) fail(`${slug}: ${field} is required`);
    return null;
  }
  if (typeof value !== 'string') {
    fail(`${slug}: ${field} must be a string`);
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed && required) fail(`${slug}: ${field} is empty`);
  return trimmed || null;
};

const strArray = (value, field, slug) => {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    fail(`${slug}: ${field} must be an array of strings`);
    return [];
  }
  const cleaned = value
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
  if (cleaned.length !== value.length) warn(`${slug}: ${field} had empty/non-string entries (removed)`);
  const unique = [...new Set(cleaned)];
  if (unique.length !== cleaned.length) warn(`${slug}: ${field} had duplicates (removed)`);
  return unique;
};

const numberOrNull = (value, field, slug, { min, max, integer = false } = {}) => {
  if (value == null || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    fail(`${slug}: ${field} must be a number or null`);
    return null;
  }
  if (integer && !Number.isInteger(num)) warn(`${slug}: ${field} rounded to integer`);
  if (min !== undefined && num < min) fail(`${slug}: ${field} must be >= ${min}`);
  if (max !== undefined && num > max) fail(`${slug}: ${field} must be <= ${max}`);
  return integer ? Math.round(num) : Math.round(num * 10) / 10;
};

const bool = (value, fallback = false) => (typeof value === 'boolean' ? value : fallback);

function normalizeSpecs(value, slug) {
  if (value == null) return null;
  if (typeof value !== 'object' || Array.isArray(value)) {
    fail(`${slug}: specs must be an object with min/recommended`);
    return null;
  }
  const build = (label) => {
    const block = value[label];
    if (!block || typeof block !== 'object') {
      fail(`${slug}: specs.${label} is missing`);
      return null;
    }
    const out = {};
    for (const key of SPEC_KEYS) {
      out[key] = str(block[key], `specs.${label}.${key}`, slug) || '';
      if (!out[key]) fail(`${slug}: specs.${label}.${key} is required`);
    }
    return out;
  };
  const min = build('min');
  const recommended = build('recommended');
  return min && recommended ? { min, recommended } : null;
}

function normalizeVerdict(value, slug) {
  if (value == null) return null;
  if (typeof value !== 'object' || Array.isArray(value)) {
    fail(`${slug}: verdict must be an object`);
    return null;
  }
  const summary = str(value.summary, 'verdict.summary', slug, { required: true });
  const badge = str(value.badge, 'verdict.badge', slug, { required: true });
  if (badge && !BADGES.has(badge)) warn(`${slug}: verdict.badge "${badge}" is not one of ${[...BADGES].join(', ')}`);
  const pros = strArray(value.pros, 'verdict.pros', slug);
  const cons = strArray(value.cons, 'verdict.cons', slug);
  if (pros.length < 2) warn(`${slug}: verdict.pros should have at least 2 items`);
  if (cons.length < 1) warn(`${slug}: verdict.cons should have at least 1 item`);
  return summary && badge ? { summary, badge, pros, cons } : null;
}

function normalizePurchaseLinks(value, slug) {
  if (value == null) return null;
  if (typeof value !== 'object' || Array.isArray(value)) {
    fail(`${slug}: purchase_links must be an object`);
    return null;
  }
  const out = {};
  for (const key of ['steam', 'playstation', 'xbox', 'epic']) {
    const url = str(value[key], `purchase_links.${key}`, slug);
    if (!url) continue;
    if (!/^https:\/\//i.test(url)) {
      fail(`${slug}: purchase_links.${key} must be an https URL`);
      continue;
    }
    out[key] = url;
  }
  return Object.keys(out).length > 0 ? out : null;
}

function normalizeSeo(value, slug) {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${slug}: seo object is required (meta_title, meta_description, tldr, ai_summary, faqs)`);
    return null;
  }
  const meta_title = str(value.meta_title, 'seo.meta_title', slug, { required: true });
  const meta_description = str(value.meta_description, 'seo.meta_description', slug, { required: true });
  const tldr = str(value.tldr, 'seo.tldr', slug, { required: true });
  const ai_summary = str(value.ai_summary, 'seo.ai_summary', slug, { required: true });
  const primary_keyword = str(value.primary_keyword, 'seo.primary_keyword', slug);
  const keywords = strArray(value.keywords, 'seo.keywords', slug);
  const key_facts = strArray(value.key_facts, 'seo.key_facts', slug);
  const entities = strArray(value.entities, 'seo.entities', slug);
  const target_queries = strArray(value.target_queries, 'seo.target_queries', slug);

  if (meta_title && meta_title.length > 65) warn(`${slug}: seo.meta_title is ${meta_title.length} chars (aim <= 60)`);
  if (meta_description) {
    const len = meta_description.length;
    if (len < 110 || len > 165) warn(`${slug}: seo.meta_description is ${len} chars (aim 120-160)`);
  }
  if (keywords.length < 3) warn(`${slug}: seo.keywords should have 3+ items`);
  if (key_facts.length < 3) warn(`${slug}: seo.key_facts should have 3+ items`);
  if (entities.length < 3) warn(`${slug}: seo.entities should have 3+ items`);
  if (target_queries.length < 3) warn(`${slug}: seo.target_queries should have 3+ items`);

  const faqs = [];
  if (Array.isArray(value.faqs)) {
    for (const [i, faq] of value.faqs.entries()) {
      if (!faq || typeof faq !== 'object') {
        fail(`${slug}: seo.faqs[${i}] must be an object`);
        continue;
      }
      const question = str(faq.question, `seo.faqs[${i}].question`, slug, { required: true });
      const answer = str(faq.answer, `seo.faqs[${i}].answer`, slug, { required: true });
      if (question && answer) faqs.push({ question, answer });
    }
  } else {
    fail(`${slug}: seo.faqs must be an array`);
  }
  if (faqs.length < 3) warn(`${slug}: seo.faqs should have 3-8 Q&A pairs`);

  return meta_title && meta_description && tldr && ai_summary
    ? { meta_title, meta_description, primary_keyword, keywords, ai_summary, tldr, key_facts, entities, target_queries, faqs }
    : null;
}

function normalizeGame(raw, index) {
  const label = `#${index + 1}`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    fail(`${label}: entry must be an object`);
    return null;
  }
  const slug = (str(raw.slug, 'slug', label) || slugify(raw.title) || label).toLowerCase();
  const validSlug = SLUG_RE.test(slug);
  if (!validSlug) fail(`${label}: slug "${slug}" is invalid (lowercase letters, numbers, hyphens)`);

  const title = str(raw.title, 'title', slug, { required: true });
  const excerpt = str(raw.excerpt, 'excerpt', slug, { required: true });
  const description = str(raw.description, 'description', slug, { required: true });
  if (excerpt && excerpt.length > 200) warn(`${slug}: excerpt is ${excerpt.length} chars (aim <= 200)`);
  if (description && description.length < 120) warn(`${slug}: description is short (aim 2-3 paragraphs)`);

  const release_status = str(raw.release_status, 'release_status', slug) || 'Released';
  if (!STATUSES.has(release_status)) fail(`${slug}: release_status must be one of ${[...STATUSES].join(', ')}`);

  const release_date = str(raw.release_date, 'release_date', slug);
  if (release_date && !/^\d{4}-\d{2}-\d{2}$/.test(release_date)) {
    fail(`${slug}: release_date must be YYYY-MM-DD`);
  }

  const created_at = str(raw.created_at, 'created_at', slug);
  if (created_at && Number.isNaN(Date.parse(created_at))) {
    fail(`${slug}: created_at must be an ISO date/time`);
  }

  const genres = strArray(raw.genres, 'genres', slug);
  if (genres.length === 0) fail(`${slug}: genres must have at least one item`);
  const platforms = strArray(raw.platforms, 'platforms', slug);
  if (platforms.length === 0) fail(`${slug}: platforms must have at least one item`);
  for (const platform of platforms) {
    if (!KNOWN_PLATFORMS.has(platform)) warn(`${slug}: platform "${platform}" is not a known site platform`);
  }

  const rating = numberOrNull(raw.rating, 'rating', slug, { min: 0, max: 10 });
  const metacritic_score = numberOrNull(raw.metacritic_score, 'metacritic_score', slug, { min: 0, max: 100, integer: true });

  const game = {
    slug,
    title,
    subtitle: str(raw.subtitle, 'subtitle', slug),
    excerpt,
    description,
    cover_image: str(raw.cover_image, 'cover_image', slug),
    hero_image: str(raw.hero_image, 'hero_image', slug),
    genres,
    platforms,
    release_date,
    release_status,
    created_at,
    developer: str(raw.developer, 'developer', slug),
    publisher: str(raw.publisher, 'publisher', slug),
    rating,
    metacritic_score,
    trending: bool(raw.trending),
    is_featured: bool(raw.is_featured),
    verdict: normalizeVerdict(raw.verdict, slug),
    specs: normalizeSpecs(raw.specs, slug),
    purchase_links: normalizePurchaseLinks(raw.purchase_links, slug),
    seo: normalizeSeo(raw.seo, slug),
  };

  if (!validSlug || !game.title || !game.excerpt || !game.description || !game.seo) return null;
  return game;
}

let raw;
try {
  raw = JSON.parse((await readFile(input, 'utf8')).replace(/^\uFEFF/, ''));
} catch (error) {
  console.error(`Invalid JSON in ${input}: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
const list = Array.isArray(raw) ? raw : raw.games;
if (!Array.isArray(list) || list.length === 0) {
  console.error('JSON must be { "games": [...] } with at least one entry.');
  process.exit(1);
}

const games = list.map(normalizeGame).filter(Boolean);
const seen = new Set();
for (const game of games) {
  if (seen.has(game.slug)) fail(`Duplicate slug in file: ${game.slug}`);
  seen.add(game.slug);
}

async function checkRemoteImage(slug, field, url) {
  if (!url?.startsWith('https://')) return;
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      warn(`${slug}: ${field} returned HTTP ${res.status}: ${url}`);
      return;
    }
    const type = res.headers.get('content-type') || '';
    if (!type.startsWith('image/')) warn(`${slug}: ${field} is "${type}", expected an image: ${url}`);
  } catch (error) {
    warn(`${slug}: ${field} could not be checked (${error instanceof Error ? error.message : error}): ${url}`);
  }
}

for (const game of games) {
  await checkRemoteImage(game.slug, 'cover_image', game.cover_image);
  await checkRemoteImage(game.slug, 'hero_image', game.hero_image);
}

const b2 = await loadB2Config();
if (b2) {
  for (const game of games) {
    if (!game.cover_image || !game.hero_image) {
      warn(`${game.slug}: image URL omitted; existing rows keep DB images, new rows need: npm run images:game -- <art> ${game.slug}`);
    }
  }
}

for (const msg of warnings) console.warn(`WARN  ${msg}`);
for (const msg of errors) console.error(`ERROR ${msg}`);
console.log(`\nValidated ${games.length}/${list.length} games (${warnings.length} warnings, ${errors.length} errors).`);

if (errors.length > 0) {
  console.error('Aborted: fix the errors above and rerun.');
  process.exit(1);
}

if (dryRun) {
  for (const game of games) console.log(`DRY   ${game.slug} — ${game.title} (${game.genres.join(', ')})`);
  process.exit(0);
}

async function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!existsSync('.env.local')) return null;
  const line = (await readFile('.env.local', 'utf8'))
    .split(/\r?\n/)
    .find((l) => l.trim().startsWith('DATABASE_URL='));
  if (!line) return null;
  return line.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
}

const databaseUrl = await loadDatabaseUrl();
if (!databaseUrl) {
  console.error('DATABASE_URL not set and not found in .env.local (use --dry-run to only validate).');
  process.exit(1);
}

const sql = postgres(databaseUrl, { prepare: false, ssl: 'require', max: 1, connect_timeout: 8 });
try {
  await sql`SET client_min_messages = warning`;
  await sql`ALTER TABLE games ADD COLUMN IF NOT EXISTS seo JSONB`;
  await sql`ALTER TABLE games ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ`;
  await sql`UPDATE games SET created_at = COALESCE(updated_at, now()) WHERE created_at IS NULL`;
  await sql`ALTER TABLE games ALTER COLUMN created_at SET DEFAULT now()`;

  const existing = await sql`
    SELECT slug, cover_image, hero_image FROM games WHERE slug = ANY(${games.map((g) => g.slug)})
  `;
  const existingBySlug = new Map(existing.map((row) => [row.slug, row]));

  let inserted = 0;
  let updated = 0;
  for (const game of games) {
    const current = existingBySlug.get(game.slug);
    const cover_image = game.cover_image || current?.cover_image || `/game-covers/${game.slug}-cover.webp`;
    const hero_image = game.hero_image || current?.hero_image || `/game-covers/${game.slug}-hero.webp`;

    for (const image of [cover_image, hero_image]) {
      if (image.startsWith('/') && !existsSync(path.join('public', image))) {
        warn(`${game.slug}: image file missing on disk: public${image} (run scripts/game-images.mjs)`);
      }
    }

    const rows = await sql`
      INSERT INTO games (
        slug, title, subtitle, description, excerpt, cover_image, hero_image,
        genres, platforms, release_date, release_status, created_at, developer, publisher,
        rating, metacritic_score, trending, is_featured,
        verdict, specs, purchase_links, seo, updated_at
      ) VALUES (
        ${game.slug}, ${game.title}, ${game.subtitle}, ${game.description}, ${game.excerpt},
        ${cover_image}, ${hero_image}, ${game.genres}, ${game.platforms},
        ${game.release_date}, ${game.release_status}, COALESCE(${game.created_at}::timestamptz, now()), ${game.developer}, ${game.publisher},
        ${game.rating}, ${game.metacritic_score}, ${game.trending}, ${game.is_featured},
        ${game.verdict ? sql.json(game.verdict) : null},
        ${game.specs ? sql.json(game.specs) : null},
        ${game.purchase_links ? sql.json(game.purchase_links) : null},
        ${sql.json(game.seo)}, now()
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        description = EXCLUDED.description,
        excerpt = EXCLUDED.excerpt,
        cover_image = COALESCE(EXCLUDED.cover_image, games.cover_image),
        hero_image = COALESCE(EXCLUDED.hero_image, games.hero_image),
        genres = EXCLUDED.genres,
        platforms = EXCLUDED.platforms,
        release_date = EXCLUDED.release_date,
        release_status = EXCLUDED.release_status,
        created_at = COALESCE(${game.created_at}::timestamptz, games.created_at),
        developer = EXCLUDED.developer,
        publisher = EXCLUDED.publisher,
        rating = EXCLUDED.rating,
        metacritic_score = EXCLUDED.metacritic_score,
        trending = EXCLUDED.trending,
        is_featured = EXCLUDED.is_featured,
        verdict = EXCLUDED.verdict,
        specs = EXCLUDED.specs,
        purchase_links = EXCLUDED.purchase_links,
        seo = EXCLUDED.seo,
        updated_at = now()
      RETURNING id, slug, (xmax = 0) AS inserted
    `;
    const row = rows[0];
    if (row.inserted) inserted += 1;
    else updated += 1;
    console.log(`${row.inserted ? 'INSERT' : 'UPDATE'} id=${row.id} ${row.slug}`);
  }

  console.log(`\nDone: ${inserted} inserted, ${updated} updated.`);
} finally {
  await sql.end();
}
