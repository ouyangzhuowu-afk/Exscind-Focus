import type { LicensePlanCode } from "@aegis/core";

export type RedeemErrorCode =
  | "PAYLOAD_REJECTED"
  | "BILLING_NOT_ACTIVE"
  | "REDEEM_NOT_CONFIGURED"
  | "UPSTREAM_UNAVAILABLE"
  | "ORDER_NOT_FOUND"
  | "ORDER_NOT_PAID"
  | "ORDER_MISMATCH"
  | "OUT_OF_STOCK"
  | "LICENSE_REVOKED";

export type RedeemOutcome =
  | { kind: "offline" }
  | {
      kind: "ok";
      licenseKey: string;
      licenseKeys?: readonly string[];
      planCode?: LicensePlanCode;
      expiresAtMs?: number | null;
      idempotent: boolean;
    }
  | { kind: "rejected"; errorCode: RedeemErrorCode }
  | { kind: "unavailable" };

const ORDER_ID_RE = /^[A-Za-z0-9]{32}$/;
const CREEM_CHECKOUT_ID_RE = /^[A-Za-z0-9_-]{8,80}$/;

const KNOWN_ERRORS = new Set<RedeemErrorCode>([
  "PAYLOAD_REJECTED",
  "BILLING_NOT_ACTIVE",
  "REDEEM_NOT_CONFIGURED",
  "UPSTREAM_UNAVAILABLE",
  "ORDER_NOT_FOUND",
  "ORDER_NOT_PAID",
  "ORDER_MISMATCH",
  "OUT_OF_STOCK",
  "LICENSE_REVOKED",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asRedeemError(value: unknown): RedeemErrorCode | null {
  return typeof value === "string" && KNOWN_ERRORS.has(value as RedeemErrorCode)
    ? (value as RedeemErrorCode)
    : null;
}

export function isValidMianbaoduoOrderId(value: string): boolean {
  return ORDER_ID_RE.test(value.trim());
}

export function isValidCreemCheckoutId(value: string): boolean {
  return CREEM_CHECKOUT_ID_RE.test(value.trim());
}

async function postRedeem(
  endpoint: string,
  body: Record<string, unknown>,
  base: string | null,
): Promise<RedeemOutcome> {
  if (base === null) return { kind: "offline" };
  let response: Response;
  try {
    response = await fetch(`${base}${endpoint}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { kind: "unavailable" };
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { kind: "unavailable" };
  }
  if (!isRecord(payload)) return { kind: "unavailable" };
  if (payload["ok"] === true && typeof payload["licenseKey"] === "string") {
    const keysRaw = payload["licenseKeys"];
    const licenseKeys = Array.isArray(keysRaw)
      ? keysRaw.filter((k): k is string => typeof k === "string")
      : undefined;
    return {
      kind: "ok",
      licenseKey: payload["licenseKey"],
      ...(licenseKeys && licenseKeys.length > 0 ? { licenseKeys } : {}),
      ...(typeof payload["planCode"] === "string"
        ? { planCode: payload["planCode"] as LicensePlanCode }
        : {}),
      ...(payload["expiresAtMs"] === null || typeof payload["expiresAtMs"] === "number"
        ? { expiresAtMs: payload["expiresAtMs"] }
        : {}),
      idempotent: payload["idempotent"] === true,
    };
  }
  const errorCode = asRedeemError(payload["errorCode"] ?? payload["code"]);
  if (errorCode !== null) {
    return { kind: "rejected", errorCode };
  }
  return { kind: "unavailable" };
}

export function submitMianbaoduoRedeem(
  orderId: string,
  base: string | null,
): Promise<RedeemOutcome> {
  return postRedeem("/v1/redeem/mianbaoduo", { orderId: orderId.trim() }, base);
}

export function submitCreemRedeem(
  checkoutId: string,
  base: string | null,
): Promise<RedeemOutcome> {
  return postRedeem("/v1/redeem/creem", { checkoutId: checkoutId.trim() }, base);
}
