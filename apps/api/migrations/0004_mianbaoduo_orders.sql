-- Mianbaoduo order-to-license redemption mapping (no PII, order_id only).
CREATE TABLE IF NOT EXISTS mianbaoduo_orders (
  order_id TEXT PRIMARY KEY,
  license_key TEXT UNIQUE NOT NULL,
  amount_fen INTEGER NOT NULL,
  product_name TEXT NOT NULL,
  redeemed_at_ms INTEGER NOT NULL
);
