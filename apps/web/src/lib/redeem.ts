export type RedeemErrorCode =
  | "PAYLOAD_REJECTED"
  | "BILLING_NOT_ACTIVE"
  | "REDEEM_NOT_CONFIGURED"
  | "UPSTREAM_UNAVAILABLE"
  | "ORDER_NOT_FOUND"
  | "ORDER_NOT_PAID"
  | "ORDER_MISMATCH"
  | "OUT_OF_STOCK";

export type RedeemOutcome =
  | { kind: "offline" }
  | { kind: "ok"; licenseKey: string; idempotent: boolean }
  | { kind: "rejected"; errorCode: RedeemErrorCode }
  | { kind: "unavailable" };

const ORDER_ID_RE = /^[A-Za-z0-9]{32}$/;

const KNOWN_ERRORS = new Set<RedeemErrorCode>([
  "PAYLOAD_REJECTED",
  "BILLING_NOT_ACTIVE",
  "REDEEM_NOT_CONFIGURED",
  "UPSTREAM_UNAVAILABLE",
  "ORDER_NOT_FOUND",
  "ORDER_NOT_PAID",
  "ORDER_MISMATCH",
  "OUT_OF_STOCK",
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

export async function submitMianbaoduoRedeem(
  orderId: string,
  base: string | null,
): Promise<RedeemOutcome> {
  if (base === null) return { kind: "offline" };
  let response: Response;
  try {
    response = await fetch(`${base}/v1/redeem/mianbaoduo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ orderId: orderId.trim() }),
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
    return {
      kind: "ok",
      licenseKey: payload["licenseKey"],
      idempotent: payload["idempotent"] === true,
    };
  }
  const errorCode = asRedeemError(payload["errorCode"] ?? payload["code"]);
  if (errorCode !== null) {
    return { kind: "rejected", errorCode };
  }
  return { kind: "unavailable" };
}
