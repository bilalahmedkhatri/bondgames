#!/usr/bin/env node
/**
 * Converts one game artwork into the two sizes the site uses, uploads them to
 * Backblaze B2, and points the games table at the public URLs for the slug.
 *
 * Sizes:
 *   <slug>-cover.webp  640x400   /games grid card cover
 *   <slug>-hero.webp   1920x1080 game detail page hero
 *
 * Usage: node scripts/game-images.mjs <input-image> <slug> [--local] [--no-db] [--dry-run]
 *   --local    keep images in public/game-covers and skip B2 upload
 *   --no-db    convert/upload only, skip the games table update
 *   --dry-run  show the plan, write nothing
 *
 * B2: B2_KEY_ID, B2_APPLICATION_KEY, B2_BUCKET, B2_PREFIX, B2_PUBLIC_BASE_URL
 *     from the environment, else from .env.local in the cwd.
 * DB: DATABASE_URL from the environment, else from .env.local in the cwd.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';
import postgres from 'postgres';
import {
  authorizeB2,
  buildKey,
  contentHash,
  createUploader,
  loadB2Config,
  loadEnvFile,
  mediaOriginConfigured,
  originOf,
  verifyPublicUrl,
} from './lib/b2.mjs';

const SIZES = {
  cover: { width: 640, height: 400 },
  hero: { width: 1920, height: 1080 },
};

const flags = new Set(process.argv.slice(2).filter((arg) => arg.startsWith('--')));
const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const skipDb = flags.has('--no-db');
const localOnly = flags.has('--local');
const dryRun = flags.has('--dry-run');
const [input, slugArg] = args;

if (!input || !slugArg) {
  console.error('Usage: node scripts/game-images.mjs <input-image> <slug> [--local] [--no-db] [--dry-run]');
  process.exit(1);
}
if (!existsSync(input)) {
  console.error(`Input not found: ${input}`);
  process.exit(1);
}

const slug = slugArg.trim();

if (dryRun) {
  console.log(`DRY input=${input} slug=${slug} mode=${localOnly ? 'local' : 'b2'}`);
  for (const [name, { width, height }] of Object.entries(SIZES)) {
    console.log(`DRY ${name}: ${width}x${height} -> ${localOnly ? `/game-covers/${slug}-${name}.webp` : `B2 ${name} for ${slug}`}`);
  }
  process.exit(0);
}

const outDir = path.join('public', 'game-covers');
await mkdir(outDir, { recursive: true });

const paths = {};
for (const [name, { width, height }] of Object.entries(SIZES)) {
  const out = path.join(outDir, `${slug}-${name}.webp`);
  const info = await sharp(input)
    .resize(width, height, { fit: 'cover' })
    .webp({ quality: 82 })
    .toFile(out);
  if (info.width !== width || info.height !== height) {
    throw new Error(`${out}: expected ${width}x${height}, got ${info.width}x${info.height}`);
  }
  paths[name] = `/game-covers/${slug}-${name}.webp`;
  console.log(`${out}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
}

if (!localOnly) {
  const config = await loadB2Config();
  if (!config) {
    console.error('B2 credentials missing. Add B2_KEY_ID and B2_APPLICATION_KEY to .env.local, or pass --local.');
    process.exit(1);
  }

  const auth = await authorizeB2(config);
  const upload = createUploader(auth);
  for (const [name, { width, height }] of Object.entries(SIZES)) {
    const local = path.join(outDir, `${slug}-${name}.webp`);
    const body = await readFile(local);
    const key = buildKey({ prefix: config.prefix, slug, kind: name, hash: contentHash(body) });
    const uploaded = await upload(key, body);
    const check = await verifyPublicUrl(uploaded.url);
    paths[name] = uploaded.url;
    console.log(`B2    ${width}x${height}  ${check.contentType}  ${uploaded.url}`);
  }

  if (!mediaOriginConfigured(paths.cover, { ...(await loadEnvFile()), ...process.env })) {
    console.warn(
      `WARN  Add ${originOf(paths.cover)} to BLOG_MEDIA_ORIGINS (comma-separated), then restart the dev server or rebuild.`,
    );
  }
}

if (skipDb) {
  console.log(`Skipped games table update (--no-db).`);
  console.log(`cover_image=${paths.cover}`);
  console.log(`hero_image=${paths.hero}`);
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
  console.error('DATABASE_URL not set and not found in .env.local (use --no-db to only convert/upload).');
  process.exit(1);
}

const sql = postgres(databaseUrl, { prepare: false, ssl: 'require', max: 1, connect_timeout: 8 });
try {
  const rows = await sql`
    UPDATE games
    SET cover_image = ${paths.cover}, hero_image = ${paths.hero}, updated_at = now()
    WHERE slug = ${slug}
    RETURNING id, slug, cover_image, hero_image
  `;
  if (rows.length === 0) {
    console.error(`No games row with slug "${slug}" — images uploaded but DB not updated.`);
    process.exitCode = 1;
  } else {
    console.log(`Updated games id=${rows[0].id} (${rows[0].slug}): ${rows[0].cover_image} | ${rows[0].hero_image}`);
  }
} finally {
  await sql.end();
}
