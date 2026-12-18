-- Initial SQLite / Cloudflare D1 schema for Méntämark CMS
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_user ON admin_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'AML/CFT',
  cover_url TEXT,
  cover_alt TEXT,
  cover_ratio TEXT DEFAULT '4/5',
  author TEXT,
  reading_time INTEGER,
  seo_title TEXT,
  seo_description TEXT,
  published INTEGER NOT NULL DEFAULT 0,
  published_at TEXT,
  updated_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published, published_at);

CREATE TABLE IF NOT EXISTS gallery_items (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  format TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL DEFAULT '',
  storage_key TEXT,
  event_date TEXT,
  location TEXT,
  published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_gallery_published_order ON gallery_items(published, sort_order);

CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  credentials_json TEXT NOT NULL DEFAULT '[]',
  bio TEXT NOT NULL DEFAULT '',
  focus_areas_json TEXT NOT NULL DEFAULT '[]',
  tier TEXT NOT NULL DEFAULT 'leadership',
  portrait_url TEXT,
  portrait_alt TEXT,
  portrait_key TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_team_published_order ON team_members(published, sort_order);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY NOT NULL,
  source TEXT NOT NULL DEFAULT 'contact',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  organisation TEXT,
  entity_type TEXT,
  jurisdiction TEXT,
  service TEXT,
  message TEXT NOT NULL,
  ip_hash TEXT,
  email_status TEXT NOT NULL DEFAULT 'pending',
  email_error TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enquiries_ip_created ON enquiries(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
  site_title TEXT NOT NULL DEFAULT 'Méntämark Global Consulting',
  site_description TEXT NOT NULL DEFAULT 'UAE regulatory compliance, AML/CFT/CPF and risk advisory for FIs and DNFBPs.',
  contact_recipient_email TEXT NOT NULL DEFAULT 'info@mentamark.com',
  email_provider TEXT NOT NULL DEFAULT 'disabled',
  email_config_encrypted TEXT,
  storage_provider TEXT NOT NULL DEFAULT 'local',
  storage_config_encrypted TEXT,
  gtm_id TEXT,
  ga4_id TEXT,
  google_verification TEXT,
  bing_verification TEXT,
  meta_pixel_id TEXT,
  map_embed_url TEXT,
  social_linkedin TEXT,
  social_x TEXT,
  social_instagram TEXT,
  social_youtube TEXT,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO site_settings (
  id, site_title, site_description, contact_recipient_email, email_provider, storage_provider, updated_at
) VALUES (
  1,
  'Méntämark Global Consulting',
  'UAE regulatory compliance, AML/CFT/CPF and risk advisory for FIs and DNFBPs.',
  'info@mentamark.com',
  'disabled',
  'local',
  '2026-01-01T00:00:00.000Z'
);
