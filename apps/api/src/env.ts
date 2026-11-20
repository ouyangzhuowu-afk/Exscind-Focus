export interface Env {
  RULES_KV: KVNamespace;
  DB: D1Database;
  ENVIRONMENT?: string;
  /** Set with `wrangler secret put`. Never commit a value. */
  LEMONSQUEEZY_WEBHOOK_SECRET?: string;
}
