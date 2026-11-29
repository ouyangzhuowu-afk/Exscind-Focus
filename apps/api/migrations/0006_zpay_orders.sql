-- ZPAY order-to-license fulfillment mapping and checkout burst guard (no PII).
CREATE TABLE IF NOT EXISTS zpay_orders (
  out_trade_no TEXT PRIMARY KEY,
  trade_no TEXT,
  channel TEXT NOT NULL CHECK (channel IN ('alipay', 'wxpay')),
  plan_code TEXT NOT NULL CHECK (plan_code IN ('pro_quarterly', 'pro_annual', 'pro_lifetime_early', 'pro_lifetime_regular')),
  amount_fen INTEGER NOT NULL,
  money TEXT NOT NULL,
  product_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'refunded', 'expired')),
  issued_license_key TEXT UNIQUE,
  created_at_ms INTEGER NOT NULL,
  paid_at_ms INTEGER,
  expires_at_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_zpay_orders_trade_no ON zpay_orders (trade_no);

CREATE TABLE IF NOT EXISTS zpay_checkout_windows (
  ip_hash TEXT PRIMARY KEY,
  window_started_at_ms INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);
