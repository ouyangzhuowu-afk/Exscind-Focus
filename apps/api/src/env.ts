export interface Env {
  RULES_KV: KVNamespace;
  DB: D1Database;
  ENVIRONMENT?: string;
  /** Public beta keeps this "false". Only the string "true" opens license routes. */
  BILLING_ENABLED?: string;
  /** Set with `wrangler secret put`. Never commit a value. */
  LEMONSQUEEZY_WEBHOOK_SECRET?: string;
  /** Optional webhook (e.g. Feishu / Slack / Telegram relay) for user feedback alerts. */
  FEEDBACK_WEBHOOK_URL?: string;
  /** Set with `wrangler secret put MIANBAODUO_DEVELOPER_KEY`. Never commit a value. */
  MIANBAODUO_DEVELOPER_KEY?: string;
  /** Minimum Mianbaoduo order amount in CNY yuan (default 99). */
  MIANBAODUO_MIN_AMOUNT_YUAN?: string;
  /** Optional product name or urlkey substring match to guard against unrelated items. */
  MIANBAODUO_PRODUCT_MATCH?: string;
}

export const DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN = 99;

export function billingEnabledFromEnv(value: string | undefined): boolean {
  return value === "true";
}

export function minAmountYuanFromEnv(value: string | undefined): number {
  if (value === undefined) return DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN;
  const parsed = Number(value.trim());
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN;
}
