-- Schema for BondsGame on Supabase / PostgreSQL
-- All tables adhere to standard PostgreSQL conventions:
-- 1. Surrogate Primary Key: id SERIAL PRIMARY KEY (auto-incrementing integer)
-- 2. Natural / URL Routing Key: slug VARCHAR UNIQUE NOT NULL
-- 3. Foreign Keys: creator_id INT REFERENCES creators(id)
-- 4. Timestamp tracking: created_at & updated_at on all tables

-- 1. Main Parent Table: Creators & Editorial Staff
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

-- 2. Blog Posts / Articles (linked to creators via creator_id integer)
ALTER TABLE creators ADD COLUMN IF NOT EXISTS team_group VARCHAR(24) NOT NULL DEFAULT 'editorial';
ALTER TABLE creators ADD COLUMN IF NOT EXISTS is_founder BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE creators ADD COLUMN IF NOT EXISTS stats JSONB;

ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS creator_id INT REFERENCES creators(id) ON DELETE SET NULL;

-- 3. Game Reviews & Scored Games (linked to creators)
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

-- 4. Hardware Lab FPS Benchmarks (linked to creators or site-wide when creator_id IS NULL)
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

-- 5. Community Comments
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

-- 6. Sponsored Guest Posts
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

-- 7. Advertising Inquiries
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

-- 8. Editorial Contact Messages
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

-- 9. Community Poll Votes
CREATE TABLE IF NOT EXISTS poll_votes (
  id SERIAL PRIMARY KEY,
  poll_id VARCHAR(64) NOT NULL,
  option_id VARCHAR(64) NOT NULL,
  voter_ip VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. User Bookmarks
CREATE TABLE IF NOT EXISTS bookmarks (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  item_type VARCHAR(32) NOT NULL,
  item_slug VARCHAR(128) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, item_type, item_slug)
);

-- 11. Games Catalogue (Dynamic Site-wide Games)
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
  seo JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE games ADD COLUMN IF NOT EXISTS seo JSONB;

-- 12. Hardware Comparisons (Flagship Showdowns)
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

-- 13. Polls (Community Question & Options)
CREATE TABLE IF NOT EXISTS polls (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(128) UNIQUE NOT NULL,
  question VARCHAR(255) NOT NULL,
  options JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
