import type { CreemProductMap } from "./domain/creem";

export interface Env {
  RULES_KV: KVNamespace;
  DB: D1Database;
  ENVIRONMENT?: string;
  /** Public beta keeps this "false". Only the string "true" opens license routes. */
  BILLING_ENABLED?: string;
  /** Set with `wrangler secret put CREEM_WEBHOOK_SECRET`. Never commit a value. */
  CREEM_WEBHOOK_SECRET?: string;
  /** Set with `wrangler secret put CREEM_API_KEY` for checkout_id fallback lookup. */
  CREEM_API_KEY?: string;
  /** Defaults to https://api.creem.io (override with https://test-api.creem.io for sandbox). */
  CREEM_API_BASE_URL?: string;
  /** Only "true" allows Creem mode="test" webhooks in production environment. */
  CREEM_ALLOW_TEST_EVENTS?: string;
  CREEM_PRODUCT_QUARTERLY?: string;
  CREEM_PRODUCT_ANNUAL?: string;
  CREEM_PRODUCT_LIFETIME_EARLY?: string;
  CREEM_PRODUCT_LIFETIME_REGULAR?: string;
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
export const DEFAULT_CREEM_API_BASE_URL = "https://api.creem.io";

export function billingEnabledFromEnv(value: string | undefined): boolean {
  return value === "true";
}

export function minAmountYuanFromEnv(value: string | undefined): number {
  if (value === undefined) return DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN;
  const parsed = Number(value.trim());
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN;
}

export function creemApiBaseUrlFromEnv(value: string | undefined): string {
  const trimmed = value?.trim().replace(/\/+$/, "") ?? "";
  return trimmed.length > 0 ? trimmed : DEFAULT_CREEM_API_BASE_URL;
}

export function creemAllowTestEventsFromEnv(value: string | undefined): boolean {
  return value === "true";
}

export function creemProductMapFromEnv(env: Env): CreemProductMap {
  return {
    ...(env.CREEM_PRODUCT_QUARTERLY ? { quarterly: env.CREEM_PRODUCT_QUARTERLY } : {}),
    ...(env.CREEM_PRODUCT_ANNUAL ? { annual: env.CREEM_PRODUCT_ANNUAL } : {}),
    ...(env.CREEM_PRODUCT_LIFETIME_EARLY
      ? { lifetimeEarly: env.CREEM_PRODUCT_LIFETIME_EARLY }
      : {}),
    ...(env.CREEM_PRODUCT_LIFETIME_REGULAR
      ? { lifetimeRegular: env.CREEM_PRODUCT_LIFETIME_REGULAR }
      : {}),
  };
}
