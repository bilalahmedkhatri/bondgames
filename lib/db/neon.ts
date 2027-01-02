/*
 ============================================================================
  PREVIOUS NEON CODE (COMMENTED OUT AS PER PROJECT REQUIREMENTS)
 ============================================================================
 import { neon, neonConfig } from '@neondatabase/serverless';
 neonConfig.fetchConnectionCache = true;

 const databaseUrl = process.env.DATABASE_URL;
 export const isNeonConfigured = Boolean(databaseUrl && databaseUrl.trim().length > 0 && !databaseUrl.includes('placeholder'));

 export async function runNeonQuery<T = any>(sqlQuery: string, params: any[] = []): Promise<T[] | null> {
   if (!isNeonConfigured) return null;
   try {
     const sql = neon(databaseUrl!);
     const result = await (sql as any).query(sqlQuery, params);
     return result as unknown as T[];
   } catch (error) {
     console.warn('[Neon Postgres] Query failed, falling back to local store:', error);
     return null;
   }
 }
 ============================================================================
*/

import postgres from 'postgres';

const databaseUrl = process.env.DATABASE_URL;

// Check if database is configured (valid PostgreSQL / Supabase connection)
export const isDatabaseConfigured = Boolean(
  databaseUrl &&
  databaseUrl.trim().length > 0 &&
  !databaseUrl.includes('placeholder')
);

// Backward compatibility alias for modules expecting isNeonConfigured
export const isNeonConfigured = isDatabaseConfigured;

// Global singleton to prevent pool exhaustion in Next.js development / serverless functions
const globalForDb = globalThis as typeof globalThis & {
  bondsGameSql?: ReturnType<typeof postgres>;
};

function getSqlClient() {
  if (!isDatabaseConfigured) return null;
  if (globalForDb.bondsGameSql) return globalForDb.bondsGameSql;

  try {
    const url = new URL(databaseUrl!);
    const isPooler =
      process.env.BLOG_DATABASE_POOLER === 'true' ||
      /pooler|pgbouncer|-pooler/i.test(url.hostname) ||
      url.port === '6543';

    globalForDb.bondsGameSql = postgres(databaseUrl!, {
      prepare: false, // Essential for PgBouncer / Supabase transaction pooler
      max: isPooler ? 3 : 5,
      connect_timeout: 8,
      idle_timeout: 20,
      ssl: 'require',
      onnotice: () => {},
    });

    return globalForDb.bondsGameSql;
  } catch (err) {
    console.error('[Database] Failed to initialize connection pool:', err);
    return null;
  }
}

/**
 * Executes a parameterized SQL query against PostgreSQL / Supabase.
 * Returns null if database is unconfigured or if query fails (graceful fallback).
 */
export async function runQuery<T = any>(sqlQuery: string, params: any[] = []): Promise<T[] | null> {
  const sql = getSqlClient();
  if (!sql) return null;

  try {
    const result = params.length > 0
      ? await sql.unsafe(sqlQuery, params)
      : await sql.unsafe(sqlQuery);
    return result as unknown as T[];
  } catch (error) {
    console.warn('[Database / Supabase] Query failed, falling back to local store:', error);
    return null;
  }
}

// Backward compatibility alias for modules importing runNeonQuery
export const runNeonQuery = runQuery;

/** Reserve one connection for a bounded group of public profile reads. */
export async function runReadOnlyTransaction<T>(query: (sql: postgres.TransactionSql) => Promise<T>): Promise<T> {
  const sql = getSqlClient();
  if (!sql) throw new Error('Profile database is not configured.');
  return await sql.begin('read only', async transaction => {
    await transaction`SET LOCAL statement_timeout = '8s'`;
    await transaction`SET LOCAL lock_timeout = '2s'`;
    return query(transaction);
  }) as T;
}

/** Inquiries must never report success when persistence failed. */
export async function runRequiredQuery<T = Record<string, unknown>>(query: string, params: any[] = []): Promise<T[]> {
  const sql = getSqlClient();
  if (!sql) throw new Error('Inquiry database is not configured.');
  return await sql.unsafe(query, params) as unknown as T[];
}

/**
 * Initializes database tables in Supabase / PostgreSQL if connected.
 * Follows the relational model: creators (parent) -> blog_posts, game_reviews, hardware_benchmarks.
 * All tables include updated_at.
 */
export async function initializeDatabaseTables(): Promise<boolean> {
  const sql = getSqlClient();
  if (!sql) return false;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS creators (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(128) UNIQUE NOT NULL,
        name VARCHAR(128) NOT NULL,
        handle VARCHAR(64),
        role VARCHAR(128) NOT NULL,
        department VARCHAR(128),
        team_group VARCHAR(24) NOT NULL DEFAULT 'editorial'
          CHECK (team_group IN ('management','engineer','developer','marketer','analyst','editorial')),
        is_founder BOOLEAN NOT NULL DEFAULT FALSE,
        stats JSONB,
        location VARCHAR(128),
        bio TEXT,
        avatar TEXT,
        cover_image TEXT,
        hardware_rig JSONB,
        socials JSONB,
        specialties TEXT[],
        verified BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE creators ADD COLUMN IF NOT EXISTS team_group VARCHAR(24) NOT NULL DEFAULT 'editorial';
      ALTER TABLE creators ADD COLUMN IF NOT EXISTS is_founder BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE creators ADD COLUMN IF NOT EXISTS stats JSONB;

      ALTER TABLE blog_posts 
        ADD COLUMN IF NOT EXISTS creator_id INT REFERENCES creators(id) ON DELETE SET NULL;

      CREATE TABLE IF NOT EXISTS game_reviews (
        id SERIAL PRIMARY KEY,
        creator_id INT REFERENCES creators(id) ON DELETE CASCADE,
        game_title VARCHAR(255) NOT NULL,
        game_slug VARCHAR(128) NOT NULL,
        cover_image TEXT,
        hero_image TEXT,
        genres TEXT[] DEFAULT '{}',
        platforms TEXT[] DEFAULT '{}',
        release_date VARCHAR(64),
        score NUMERIC(3, 1) NOT NULL,
        verdict_summary TEXT,
        pros TEXT[] DEFAULT '{}',
        cons TEXT[] DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS hardware_benchmarks (
        id SERIAL PRIMARY KEY,
        creator_id INT REFERENCES creators(id) ON DELETE CASCADE,
        hardware_name VARCHAR(128) NOT NULL,
        game_title VARCHAR(128) NOT NULL,
        resolution VARCHAR(32) NOT NULL,
        fps_score NUMERIC(5, 1) NOT NULL,
        unit VARCHAR(16) DEFAULT 'FPS',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        target_id VARCHAR(128) NOT NULL,
        target_type VARCHAR(32) NOT NULL,
        author_name VARCHAR(128) NOT NULL,
        author_avatar TEXT,
        content TEXT NOT NULL,
        upvotes INT DEFAULT 0,
        downvotes INT DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS guest_posts (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        draft_url TEXT NOT NULL,
        author_name VARCHAR(128) NOT NULL,
        author_email VARCHAR(128) NOT NULL,
        author_bio TEXT,
        package_type VARCHAR(64) NOT NULL,
        payment_method VARCHAR(64),
        status VARCHAR(32) DEFAULT 'Pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ad_inquiries (
        id SERIAL PRIMARY KEY,
        company_name VARCHAR(128) NOT NULL,
        contact_name VARCHAR(128) NOT NULL,
        email VARCHAR(128) NOT NULL,
        budget_range VARCHAR(64),
        campaign_objective VARCHAR(128),
        message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(128) NOT NULL,
        email VARCHAR(128) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        department VARCHAR(64) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS poll_votes (
        id SERIAL PRIMARY KEY,
        poll_id VARCHAR(64) NOT NULL,
        option_id VARCHAR(64) NOT NULL,
        voter_ip VARCHAR(64),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bookmarks (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        item_type VARCHAR(32) NOT NULL,
        item_slug VARCHAR(128) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, item_type, item_slug)
      );

      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(128) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255),
        description TEXT,
        excerpt TEXT,
        cover_image TEXT,
        hero_image TEXT,
        genres TEXT[] DEFAULT '{}',
        platforms TEXT[] DEFAULT '{}',
        release_date VARCHAR(64),
        release_status VARCHAR(64) DEFAULT 'Released',
        developer VARCHAR(128),
        publisher VARCHAR(128),
        rating NUMERIC(3, 1),
        metacritic_score INT,
        trending BOOLEAN DEFAULT false,
        is_featured BOOLEAN DEFAULT false,
        verdict JSONB,
        specs JSONB,
        purchase_links JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS hardware_comparisons (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(128) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        device_a JSONB NOT NULL,
        device_b JSONB NOT NULL,
        metrics JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS polls (
        id SERIAL PRIMARY KEY,
        slug VARCHAR(128) UNIQUE NOT NULL,
        question VARCHAR(255) NOT NULL,
        options JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('[Supabase / Postgres] Tables initialized successfully');
    return true;
  } catch (error) {
    console.error('[Supabase / Postgres] Table initialization failed:', error);
    return false;
  }
}

// Backward compatibility alias
export const initializeNeonTables = initializeDatabaseTables;
