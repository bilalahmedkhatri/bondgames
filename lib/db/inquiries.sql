-- Idempotent inquiry/pipeline setup. Run through npm run sales -- setup.
-- Reuses all existing inquiries; no destructive changes and no sample customers.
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


CREATE TABLE IF NOT EXISTS sales_leads (
  id SERIAL PRIMARY KEY,
  guest_post_id INT UNIQUE REFERENCES guest_posts(id),
  ad_inquiry_id INT UNIQUE REFERENCES ad_inquiries(id),
  contact_message_id INT UNIQUE REFERENCES contact_messages(id),
  source VARCHAR(32) NOT NULL CHECK (source IN ('guest_post','ad_inquiry','contact','outbound')),
  company VARCHAR(128) NOT NULL DEFAULT '',
  contact_name VARCHAR(128) NOT NULL,
  email VARCHAR(128) NOT NULL,
  subject VARCHAR(255) NOT NULL DEFAULT '',
  stage VARCHAR(32) NOT NULL DEFAULT 'new' CHECK (stage IN ('new','contacted','replied','quoted','won','lost','closed')),
  owner VARCHAR(128) NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  last_contact_at DATE,
  next_follow_up DATE,
  quoted_amount NUMERIC(12,2) CHECK (quoted_amount >= 0),
  received_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (received_amount >= 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD' CHECK (currency ~ '^[A-Z]{3}$'),
  payment_status VARCHAR(16) NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','partial','paid','refunded')),
  published_url TEXT NOT NULL DEFAULT '',
  notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (
    (source='guest_post' AND guest_post_id IS NOT NULL AND ad_inquiry_id IS NULL AND contact_message_id IS NULL) OR
    (source='ad_inquiry' AND ad_inquiry_id IS NOT NULL AND guest_post_id IS NULL AND contact_message_id IS NULL) OR
    (source='contact' AND contact_message_id IS NOT NULL AND guest_post_id IS NULL AND ad_inquiry_id IS NULL) OR
    (source='outbound' AND num_nonnulls(guest_post_id,ad_inquiry_id,contact_message_id)=0)
  )
);
ALTER TABLE sales_leads ADD COLUMN IF NOT EXISTS notification_attempts INT NOT NULL DEFAULT 0;
ALTER TABLE sales_leads ADD COLUMN IF NOT EXISTS notification_last_attempt_at TIMESTAMPTZ;
ALTER TABLE sales_leads ADD COLUMN IF NOT EXISTS notification_lease_until TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS sales_leads_notifications ON sales_leads(notification_last_attempt_at,id)
  WHERE notified_at IS NULL AND source <> 'outbound';
CREATE INDEX IF NOT EXISTS sales_leads_follow_up ON sales_leads(next_follow_up) WHERE stage NOT IN ('lost','closed');
CREATE INDEX IF NOT EXISTS sales_leads_email ON sales_leads(email);
ALTER TABLE sales_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE guest_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
-- Access is through the existing trusted server connection, never the public Data API.
REVOKE ALL ON sales_leads FROM PUBLIC;

-- Import historical inquiries once. Existing sales work is preserved on rerun.
INSERT INTO sales_leads (guest_post_id,source,contact_name,email,subject,created_at)
SELECT id,'guest_post',author_name,author_email,title,created_at FROM guest_posts ON CONFLICT (guest_post_id) DO NOTHING;
INSERT INTO sales_leads (ad_inquiry_id,source,company,contact_name,email,subject,created_at)
SELECT id,'ad_inquiry',company_name,contact_name,email,COALESCE(campaign_objective,''),created_at FROM ad_inquiries ON CONFLICT (ad_inquiry_id) DO NOTHING;
INSERT INTO sales_leads (contact_message_id,source,contact_name,email,subject,created_at)
SELECT id,'contact','' || name,email,COALESCE(subject,''),created_at FROM contact_messages ON CONFLICT (contact_message_id) DO NOTHING;
