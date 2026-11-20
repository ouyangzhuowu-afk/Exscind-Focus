export interface Env {
  RULES_KV: KVNamespace;
  DB: D1Database;
  ENVIRONMENT?: string;
  /** Public beta keeps this "false". Only the string "true" opens license routes. */
  BILLING_ENABLED?: string;
  /** Set with `wrangler secret put`. Never commit a value. */
  LEMONSQUEEZY_WEBHOOK_SECRET?: string;
}

export function billingEnabledFromEnv(value: string | undefined): boolean {
  return value === "true";
}
