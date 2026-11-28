import type { LicensePlanCode } from "@aegis/core";
import type { LicenseOffer } from "../storage/types";

export interface CreemProductMap {
  readonly quarterly?: string;
  readonly annual?: string;
  readonly lifetimeEarly?: string;
  readonly lifetimeRegular?: string;
}

export interface CreemProductSpec {
  readonly planCode: LicensePlanCode;
  readonly offer: LicenseOffer;
  readonly fallbackDurationDays: number | null;
}

export interface ParsedCreemWebhookEvent {
  readonly id: string;
  readonly eventType: string;
  readonly mode: "test" | "live" | "unknown";
  readonly checkoutId: string | null;
  readonly orderId: string | null;
  readonly subscriptionId: string | null;
  readonly productId: string | null;
  readonly licenseKeys: readonly string[];
  readonly periodEndMs: number | null;
}

export interface ParsedCreemCheckoutApi {
  readonly mode: "test" | "live" | "unknown";
  readonly paid: boolean;
  readonly refunded: boolean;
  readonly checkoutId: string;
  readonly orderId: string;
  readonly subscriptionId: string | null;
  readonly productId: string | null;
  readonly licenseKeys: readonly string[];
  readonly periodEndMs: number | null;
}

const LICENSE_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9-]{7,80}$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeMode(value: unknown): "test" | "live" | "unknown" {
  if (value === "test") return "test";
  if (value === "live" || value === "prod" || value === "production") return "live";
  return "unknown";
}

function extractProductId(obj: Record<string, unknown>): string | null {
  const direct = asNonEmptyString(obj["product_id"]);
  if (direct) return direct;
  const productVal = obj["product"];
  const asStr = asNonEmptyString(productVal);
  if (asStr) return asStr;
  const prodObj = asRecord(productVal);
  return prodObj ? asNonEmptyString(prodObj["id"]) : null;
}

function extractOrderId(obj: Record<string, unknown>): string | null {
  const direct = asNonEmptyString(obj["order_id"]);
  if (direct) return direct;
  const orderObj = asRecord(obj["order"]);
  if (orderObj) {
    const id = asNonEmptyString(orderObj["id"]);
    if (id) return id;
  }
  const orderStr = asNonEmptyString(obj["order"]);
  if (orderStr) return orderStr;
  const txObj = asRecord(obj["transaction"]);
  if (txObj) {
    const txOrder = asNonEmptyString(txObj["order"]);
    if (txOrder) return txOrder;
    const txOrderObj = asRecord(txObj["order"]);
    if (txOrderObj) {
      const id = asNonEmptyString(txOrderObj["id"]);
      if (id) return id;
    }
  }
  return null;
}

function extractCheckoutId(obj: Record<string, unknown>, eventType: string): string | null {
  const direct = asNonEmptyString(obj["checkout_id"]);
  if (direct) return direct;
  const checkoutObj = asRecord(obj["checkout"]);
  if (checkoutObj) {
    const id = asNonEmptyString(checkoutObj["id"]);
    if (id) return id;
  }
  const checkoutStr = asNonEmptyString(obj["checkout"]);
  if (checkoutStr) return checkoutStr;
  if (eventType === "checkout.completed" || obj["object"] === "checkout") {
    return asNonEmptyString(obj["id"]);
  }
  return null;
}

function extractSubscriptionId(obj: Record<string, unknown>, eventType: string): string | null {
  const direct = asNonEmptyString(obj["subscription_id"]);
  if (direct) return direct;
  const subVal = obj["subscription"];
  const asStr = asNonEmptyString(subVal);
  if (asStr) return asStr;
  const subObj = asRecord(subVal);
  if (subObj) {
    const id = asNonEmptyString(subObj["id"]);
    if (id) return id;
  }
  if (eventType.startsWith("subscription.") || obj["object"] === "subscription") {
    return asNonEmptyString(obj["id"]);
  }
  return null;
}

function extractLicenseKeys(obj: Record<string, unknown>): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const pushValid = (raw: unknown) => {
    const key = asNonEmptyString(raw);
    if (key && LICENSE_KEY_RE.test(key) && !seen.has(key)) {
      seen.add(key);
      found.push(key);
    }
  };

  const list = obj["license_keys"];
  if (Array.isArray(list)) {
    for (const item of list) {
      if (typeof item === "string") {
        pushValid(item);
      } else {
        const rec = asRecord(item);
        if (rec) pushValid(rec["key"]);
      }
    }
  }

  for (const field of ["license_key", "license"] as const) {
    const candidate = obj[field];
    if (typeof candidate === "string") {
      pushValid(candidate);
    } else {
      const rec = asRecord(candidate);
      if (rec) pushValid(rec["key"]);
    }
  }

  return found;
}

function extractPeriodEndMs(obj: Record<string, unknown>): number | null {
  for (const key of ["current_period_end_date", "current_period_end", "expires_at"] as const) {
    const ts = parseTimestampMs(obj[key]);
    if (ts !== null) return ts;
  }
  const subObj = asRecord(obj["subscription"]);
  if (subObj) {
    for (const key of ["current_period_end_date", "current_period_end", "expires_at"] as const) {
      const ts = parseTimestampMs(subObj[key]);
      if (ts !== null) return ts;
    }
  }
  return null;
}

/**
 * Resolves a Creem `product_id` against the configured allowlist.
 * Returns `null` when the product is unknown or not configured.
 */
export function resolveCreemProduct(
  productId: string | null,
  map: CreemProductMap,
): CreemProductSpec | null {
  const id = productId?.trim() ?? "";
  if (id.length === 0) return null;
  if (map.quarterly && map.quarterly.trim() === id) {
    return { planCode: "pro_quarterly", offer: "regular", fallbackDurationDays: 93 };
  }
  if (map.annual && map.annual.trim() === id) {
    return { planCode: "pro_annual", offer: "regular", fallbackDurationDays: 368 };
  }
  if (map.lifetimeEarly && map.lifetimeEarly.trim() === id) {
    return { planCode: "pro_lifetime_early", offer: "early_bird", fallbackDurationDays: null };
  }
  if (map.lifetimeRegular && map.lifetimeRegular.trim() === id) {
    return { planCode: "pro_lifetime_regular", offer: "regular", fallbackDurationDays: null };
  }
  return null;
}

/** Parses ISO timestamps, Unix seconds, or Unix milliseconds into epoch ms. */
export function parseTimestampMs(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value < 1_000_000_000_000 ? Math.round(value * 1000) : Math.round(value);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      if (Number.isFinite(num) && num > 0) {
        return num < 1_000_000_000_000 ? Math.round(num * 1000) : Math.round(num);
      }
    }
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

/**
 * Extracts strictly non-PII fields from a Creem webhook payload.
 * Customer email, name, and billing address are intentionally ignored.
 */
export function parseCreemWebhookEvent(payload: unknown): ParsedCreemWebhookEvent | null {
  const root = asRecord(payload);
  if (!root) return null;
  const id = asNonEmptyString(root["id"]);
  const eventType = asNonEmptyString(root["eventType"] ?? root["event_type"]);
  const obj = asRecord(root["object"]);
  if (!id || !eventType || !obj) return null;

  const rootMode = normalizeMode(root["mode"]);
  const objMode = normalizeMode(obj["mode"]);
  const mode = rootMode !== "unknown" ? rootMode : objMode;

  return {
    id,
    eventType,
    mode,
    checkoutId: extractCheckoutId(obj, eventType),
    orderId: extractOrderId(obj),
    subscriptionId: extractSubscriptionId(obj, eventType),
    productId: extractProductId(obj),
    licenseKeys: extractLicenseKeys(obj),
    periodEndMs: extractPeriodEndMs(obj),
  };
}

/**
 * Parses `GET /v1/checkouts?checkout_id=...` into non-PII fulfillment data.
 */
export function parseCreemCheckoutApiPayload(payload: unknown): ParsedCreemCheckoutApi | null {
  const obj = asRecord(payload);
  if (!obj) return null;
  const checkoutId = asNonEmptyString(obj["id"]);
  if (!checkoutId) return null;

  const status = asNonEmptyString(obj["status"])?.toLowerCase() ?? "";
  const orderObj = asRecord(obj["order"]);
  const orderStatus = asNonEmptyString(orderObj?.["status"])?.toLowerCase() ?? "";
  const refunded = status === "refunded" || orderStatus === "refunded";
  const paid =
    !refunded &&
    (status === "completed" ||
      status === "paid" ||
      orderStatus === "paid" ||
      orderStatus === "completed");

  const orderId = extractOrderId(obj) ?? checkoutId;

  return {
    mode: normalizeMode(obj["mode"]),
    paid,
    refunded,
    checkoutId,
    orderId,
    subscriptionId: extractSubscriptionId(obj, "checkout.completed"),
    productId: extractProductId(obj),
    licenseKeys: extractLicenseKeys(obj),
    periodEndMs: extractPeriodEndMs(obj),
  };
}
