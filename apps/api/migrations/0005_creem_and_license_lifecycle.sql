ALTER TABLE licenses ADD COLUMN plan_code TEXT NOT NULL DEFAULT 'pro_lifetime_early';
ALTER TABLE licenses ADD COLUMN expires_at_ms INTEGER;
ALTER TABLE licenses ADD COLUMN revoked_at_ms INTEGER;
ALTER TABLE licenses ADD COLUMN source TEXT NOT NULL DEFAULT 'manual';

CREATE TABLE IF NOT EXISTS creem_orders (
  order_id TEXT PRIMARY KEY,
  checkout_id TEXT NOT NULL,
  subscription_id TEXT,
  product_id TEXT NOT NULL,
  plan_code TEXT NOT NULL,
  license_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'expired', 'revoked')),
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_creem_orders_checkout ON creem_orders (checkout_id);
CREATE INDEX IF NOT EXISTS idx_creem_orders_subscription ON creem_orders (subscription_id);

CREATE TABLE IF NOT EXISTS creem_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  processed_at_ms INTEGER NOT NULL
);
