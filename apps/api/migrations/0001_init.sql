-- Aegis license, feedback, and circuit-breaker tables.
-- Intentionally absent: url, html, user_id, browsing history, raw fingerprint.
-- anonymous_device_hash is a client-supplied hash used only to enforce the
-- 3-device cap. API responses never return it.

CREATE TABLE IF NOT EXISTS licenses (
  license_key TEXT PRIMARY KEY,
  tier TEXT NOT NULL CHECK (tier IN ('free', 'pro', 'pro_ai')),
  region TEXT NOT NULL CHECK (region IN ('cn', 'global')),
  offer TEXT NOT NULL CHECK (offer IN ('none', 'early_bird', 'regular', 'v25')),
  activated_at_ms INTEGER
);

CREATE TABLE IF NOT EXISTS devices (
  device_id TEXT PRIMARY KEY,
  license_key TEXT NOT NULL,
  region TEXT NOT NULL,
  label TEXT NOT NULL,
  anonymous_device_hash TEXT NOT NULL,
  last_active_date TEXT NOT NULL,
  activated_at_ms INTEGER NOT NULL,
  active INTEGER NOT NULL CHECK (active IN (0, 1)),
  UNIQUE (license_key, anonymous_device_hash)
);

CREATE TABLE IF NOT EXISTS unbind_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  license_key TEXT NOT NULL,
  device_id TEXT NOT NULL,
  at_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_unbind_license_time
  ON unbind_events (license_key, at_ms);

CREATE TABLE IF NOT EXISTS top_up_codes (
  code TEXT PRIMARY KEY,
  region TEXT NOT NULL CHECK (region = 'cn'),
  redeemed INTEGER NOT NULL CHECK (redeemed IN (0, 1)),
  redeemed_by_license_key TEXT,
  redeemed_at_ms INTEGER
);

CREATE TABLE IF NOT EXISTS pause_buckets (
  rule_id TEXT NOT NULL,
  rule_version TEXT NOT NULL,
  day_bucket TEXT NOT NULL,
  recorded_at_ms INTEGER NOT NULL,
  PRIMARY KEY (rule_id, rule_version, day_bucket)
);

CREATE TABLE IF NOT EXISTS circuit_breakers (
  rule_id TEXT NOT NULL,
  rule_version TEXT NOT NULL,
  tripped_at_ms INTEGER NOT NULL,
  PRIMARY KEY (rule_id, rule_version)
);
