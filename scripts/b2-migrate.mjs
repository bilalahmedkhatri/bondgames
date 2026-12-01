#!/usr/bin/env node
/**
 * Uploads existing local game artwork from public/ to Backblaze B2 and swaps
 * the games table paths to the public URLs.
 *
 * Usage: node scripts/b2-migrate.mjs [--dry-run] [--limit N]
 *   --dry-run  list what would be uploaded, touch nothing
 *   --limit N  only process the first N matching rows
 *
 * B2: B2_KEY_ID, B2_APPLICATION_KEY, B2_BUCKET, B2_PREFIX, B2_PUBLIC_BASE_URL
 *     from the environment, else from .env.local in the cwd.
 * DB: DATABASE_URL from the environment, else from .env.local in the cwd.
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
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

const flags = process.argv.slice(2).filter((arg) => arg.startsWith('--'));
const dryRun = flags.includes('--dry-run');
const limitFlag = flags.find((arg) => arg.startsWith('--limit='));
const limit = limitFlag ? Number(limitFlag.slice('--limit='.length)) : null;
if (limit !== null && (!Number.isInteger(limit) || limit < 1)) {
  console.error('--limit must be a positive integer.');
  process.exit(1);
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
  console.error('DATABASE_URL not set and not found in .env.local.');
  process.exit(1);
}

const sql = postgres(databaseUrl, { prepare: false, ssl: 'require', max: 1, connect_timeout: 8 });
try {
  const rows = limit
    ? await sql`
        SELECT id, slug, cover_image, hero_image
        FROM games
        WHERE cover_image LIKE '/game-covers/%' OR hero_image LIKE '/game-covers/%'
        ORDER BY id
        LIMIT ${limit}
      `
    : await sql`
        SELECT id, slug, cover_image, hero_image
        FROM games
        WHERE cover_image LIKE '/game-covers/%' OR hero_image LIKE '/game-covers/%'
        ORDER BY id
      `;

  if (rows.length === 0) {
    console.log('No local game images found — nothing to migrate.');
    process.exit(0);
  }

  if (dryRun) {
    for (const row of rows) {
      const images = ['cover', 'hero']
        .filter((kind) => row[`${kind}_image`]?.startsWith('/game-covers/'))
        .map((kind) => `${kind}=${row[`${kind}_image`]}`);
      console.log(`DRY   id=${row.id} ${row.slug} ${images.join(' ')}`);
    }
    console.log(`\nDry run: ${rows.length} rows would be migrated.`);
    process.exit(0);
  }

  const config = await loadB2Config();
  if (!config) {
    console.error('B2 credentials missing. Add B2_KEY_ID and B2_APPLICATION_KEY to .env.local.');
    process.exit(1);
  }

  const auth = await authorizeB2(config);
  const upload = createUploader(auth);
  const uploadedByPath = new Map();
  let migrated = 0;
  let skipped = 0;

  for (const row of rows) {
    const next = { cover: null, hero: null };
    for (const kind of ['cover', 'hero']) {
      const value = row[`${kind}_image`];
      if (!value?.startsWith('/game-covers/')) continue;

      const local = path.join('public', value);
      if (!existsSync(local)) {
        console.warn(`WARN  id=${row.id} ${row.slug}: missing ${local}`);
        continue;
      }

      const cacheKey = `${kind}:${value}`;
      let url = uploadedByPath.get(cacheKey);
      if (!url) {
        const body = await readFile(local);
        const key = buildKey({ prefix: config.prefix, slug: row.slug, kind, hash: contentHash(body) });
        const result = await upload(key, body);
        const check = await verifyPublicUrl(result.url);
        url = result.url;
        uploadedByPath.set(cacheKey, url);
        console.log(`B2    id=${row.id} ${value} -> ${url} (${check.contentType})`);
      }
      next[kind] = url;
    }

    if (!next.cover && !next.hero) {
      skipped += 1;
      continue;
    }

    await sql`
      UPDATE games
      SET cover_image = COALESCE(${next.cover}, cover_image),
          hero_image = COALESCE(${next.hero}, hero_image),
          updated_at = now()
      WHERE id = ${row.id}
    `;
    migrated += 1;
    console.log(`DB    id=${row.id} ${row.slug} updated`);
  }

  if (uploadedByPath.size > 0 && !mediaOriginConfigured([...uploadedByPath.values()][0], { ...(await loadEnvFile()), ...process.env })) {
    console.warn(
      `WARN  Add ${originOf([...uploadedByPath.values()][0])} to BLOG_MEDIA_ORIGINS (comma-separated), then restart the dev server or rebuild.`,
    );
  }
  console.log(`\nDone: ${migrated} rows migrated, ${skipped} skipped, ${uploadedByPath.size} files uploaded.`);
} finally {
  await sql.end();
}
