import type { LicenseRecord, TopUpRecord } from "../storage/types";
import type { Hono } from "hono";
import { createApp } from "../app";
import type { AppEnv } from "../context";
import type { CreemProductMap } from "../domain/creem";
import {
  YOUTUBE_HOME_RULE_ID,
  YOUTUBE_HOME_RULE_V1,
} from "../domain/manifest";
import { MemoryStorage } from "../storage/memory";

export const WEBHOOK_SECRET = "test-webhook-secret";
export const T0 = Date.parse("2026-11-19T12:00:00.000Z");

export const CREEM_PRODUCTS: CreemProductMap = {
  quarterly: "prod_creem_quarterly",
  annual: "prod_creem_annual",
  lifetimeEarly: "prod_creem_lifetime_early",
  lifetimeRegular: "prod_creem_lifetime_regular",
};

export const KEYS = {
  cnEarly: "AEGIS-CN-EARLY-001",
  cnPro: "AEGIS-CN-PRO-0001",
  cnIdle: "AEGIS-CN-PRO-IDLE1",
  globalPro: "AEGIS-GL-PRO-00001",
  globalIdle: "AEGIS-GL-PRO-IDLE01",
  globalAi: "AEGIS-GL-AI-000001",
  cnAi: "AEGIS-CN-AI-000001",
  cnFree: "AEGIS-CN-FREE-0001",
} as const;

export const TOPUP = {
  fresh: "CN40-TOPUP-0001",
  spare: "CN40-TOPUP-0002",
  used: "CN40-TOPUP-USED1",
} as const;

export function dayBucket(n: number): string {
  return n.toString(16).padStart(16, "0");
}

export function deviceHash(n: number): string {
  return n.toString(16).padStart(64, "0");
}

export interface HttpResult {
  status: number;
  text: string;
  body: Record<string, unknown> | null;
  contentType: string | null;
  header(name: string): string | null;
}

/** Distinct documentation-range addresses for per-IP feedback tests. */
export function feedbackIp(index: number): Record<string, string> {
  return { "cf-connecting-ip": `203.0.113.${index}` };
}

function parseBody(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const record: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) record[key] = entry;
    return record;
  } catch {
    return null;
  }
}

export async function send(
  app: Hono<AppEnv>,
  path: string,
  init?: RequestInit,
): Promise<HttpResult> {
  const response = await app.request(path, init);
  const text = await response.text();
  return {
    status: response.status,
    text,
    body: parseBody(text),
    contentType: response.headers.get("content-type"),
    header(name: string) {
      return response.headers.get(name);
    },
  };
}

export function postJson(
  app: Hono<AppEnv>,
  path: string,
  body: unknown,
  headers?: Record<string, string>,
): Promise<HttpResult> {
  return send(app, path, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

export function harness(
  webhookSecret = WEBHOOK_SECRET,
  billingEnabled = true,
  extra?: {
    environment?: string;
    creemAllowTestEvents?: boolean;
    creemApiKey?: string;
    creemFetch?: typeof fetch;
    creemProducts?: CreemProductMap;
  },
): {
  storage: MemoryStorage;
  clock: { ms: number };
  app: Hono<AppEnv>;
} {
  const storage = new MemoryStorage();
  const clock = { ms: T0 };
  const app = createApp({
    storage,
    now: () => clock.ms,
    billingEnabled,
    environment: extra?.environment ?? "development",
    creemAllowTestEvents: extra?.creemAllowTestEvents ?? false,
    creemProducts: extra?.creemProducts ?? CREEM_PRODUCTS,
    ...(extra?.creemApiKey ? { creemApiKey: extra.creemApiKey } : {}),
    ...(extra?.creemFetch ? { creemFetch: extra.creemFetch } : {}),
    ...(webhookSecret.length > 0 ? { creemWebhookSecret: webhookSecret } : {}),
  });
  return { storage, clock, app };
}

export async function seedCatalog(storage: MemoryStorage): Promise<void> {
  const licenses: readonly LicenseRecord[] = [
    { licenseKey: KEYS.cnEarly, tier: "pro", region: "cn", offer: "early_bird", activatedAtMs: null },
    { licenseKey: KEYS.cnPro, tier: "pro", region: "cn", offer: "regular", activatedAtMs: null },
    { licenseKey: KEYS.cnIdle, tier: "pro", region: "cn", offer: "regular", activatedAtMs: null },
    { licenseKey: KEYS.globalPro, tier: "pro", region: "global", offer: "regular", activatedAtMs: null },
    { licenseKey: KEYS.globalIdle, tier: "pro", region: "global", offer: "regular", activatedAtMs: null },
    { licenseKey: KEYS.globalAi, tier: "pro_ai", region: "global", offer: "v25", activatedAtMs: null },
    { licenseKey: KEYS.cnAi, tier: "pro_ai", region: "cn", offer: "v25", activatedAtMs: null },
    { licenseKey: KEYS.cnFree, tier: "free", region: "cn", offer: "none", activatedAtMs: null },
  ];
  for (const license of licenses) await storage.putLicense(license);
  const topUps: readonly TopUpRecord[] = [
    { code: TOPUP.fresh, region: "cn", redeemed: false, redeemedByLicenseKey: null, redeemedAtMs: null },
    { code: TOPUP.spare, region: "cn", redeemed: false, redeemedByLicenseKey: null, redeemedAtMs: null },
    {
      code: TOPUP.used,
      region: "cn",
      redeemed: true,
      redeemedByLicenseKey: "AEGIS-CN-OTHER01",
      redeemedAtMs: 1,
    },
  ];
  for (const topUp of topUps) await storage.putTopUp(topUp);
}

export function pauseBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    domain: "www.youtube.com",
    pageType: "youtube.home",
    ruleId: YOUTUBE_HOME_RULE_ID,
    ruleVersion: YOUTUBE_HOME_RULE_V1,
    event: "temp_pause",
    dayBucket: dayBucket(1),
    ...overrides,
  };
}

export function stringField(body: Record<string, unknown> | null, key: string): string {
  const value = body?.[key];
  if (typeof value !== "string") {
    throw new Error(`expected string field ${key}`);
  }
  return value;
}

export async function hmacHex(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  let hex = "";
  for (const byte of new Uint8Array(mac)) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}

export function creemWebhookBody(input: {
  id?: string;
  eventType?: string;
  mode?: "test" | "live";
  object?: Record<string, unknown>;
}): string {
  return JSON.stringify({
    id: input.id ?? "evt_creem_001",
    eventType: input.eventType ?? "checkout.completed",
    created_at: T0,
    mode: input.mode ?? "live",
    object: input.object ?? {},
  });
}
