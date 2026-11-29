import type { CreemProductMap } from "./domain/creem";
import type { ZpayChannel } from "./domain/zpay";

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
  /** ZPAY merchant ID (PID). Public identifier sent in submit form. */
  ZPAY_PID?: string;
  /** Set with `wrangler secret put ZPAY_KEY`. Never commit a value. */
  ZPAY_KEY?: string;
  /** Defaults to https://zpayz.cn */
  ZPAY_GATEWAY_URL?: string;
  /** Optional comma-separated ZPAY channel IDs (cid). */
  ZPAY_CID?: string;
  /** Enabled ZPAY payment channels (defaults to "alipay"). */
  ZPAY_CHANNELS?: string;
  /** Public API origin used for ZPAY notify_url (defaults to https://api.exscind.app). */
  API_PUBLIC_BASE_URL?: string;
  /** Public Web origin used for ZPAY return_url (defaults to https://exscind.app). */
  WEB_PUBLIC_BASE_URL?: string;
}

export const DEFAULT_CREEM_API_BASE_URL = "https://api.creem.io";
export const DEFAULT_ZPAY_GATEWAY_URL = "https://zpayz.cn";
export const DEFAULT_API_PUBLIC_BASE_URL = "https://api.exscind.app";
export const DEFAULT_WEB_PUBLIC_BASE_URL = "https://exscind.app";
export const DEFAULT_ZPAY_CHANNELS: readonly ZpayChannel[] = ["alipay"];

export function billingEnabledFromEnv(value: string | undefined): boolean {
  return value === "true";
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

export function publicOriginFromEnv(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim().replace(/\/+$/, "") ?? "";
  return trimmed.length > 0 ? trimmed : fallback;
}
