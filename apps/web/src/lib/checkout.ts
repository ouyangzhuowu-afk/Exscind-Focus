import type { LicensePlanCode } from "@aegis/core";

export type ZpayCheckoutErrorCode =
  | "PAYLOAD_REJECTED"
  | "BILLING_NOT_ACTIVE"
  | "CHECKOUT_NOT_CONFIGURED"
  | "CHANNEL_UNAVAILABLE"
  | "RATE_LIMITED";

export interface ZpaySubmitForm {
  readonly action: string;
  readonly method: "POST";
  readonly fields: Readonly<Record<string, string>>;
}

export type ZpayCheckoutOutcome =
  | { kind: "offline" }
  | {
      kind: "ok";
      orderId: string;
      planCode: LicensePlanCode;
      amountFen: number;
      money: string;
      expiresAtMs: number;
      submitForm: ZpaySubmitForm;
    }
  | { kind: "rejected"; errorCode: ZpayCheckoutErrorCode }
  | { kind: "unavailable" };

export interface RecentZpayOrder {
  readonly orderId: string;
  readonly planCode: LicensePlanCode;
  readonly money: string;
  readonly createdAtMs: number;
}

const RECENT_ZPAY_ORDER_KEY = "exscind.zpay.recent_order";
const RECENT_ORDER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const KNOWN_ERRORS = new Set<ZpayCheckoutErrorCode>([
  "PAYLOAD_REJECTED",
  "BILLING_NOT_ACTIVE",
  "CHECKOUT_NOT_CONFIGURED",
  "CHANNEL_UNAVAILABLE",
  "RATE_LIMITED",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asCheckoutError(value: unknown): ZpayCheckoutErrorCode | null {
  return typeof value === "string" && KNOWN_ERRORS.has(value as ZpayCheckoutErrorCode)
    ? (value as ZpayCheckoutErrorCode)
    : null;
}

export function saveRecentZpayOrder(order: RecentZpayOrder): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RECENT_ZPAY_ORDER_KEY, JSON.stringify(order));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function readRecentZpayOrder(nowMs = Date.now()): RecentZpayOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RECENT_ZPAY_ORDER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const orderId = typeof parsed["orderId"] === "string" ? parsed["orderId"].trim() : "";
    const planCode = parsed["planCode"];
    const money = typeof parsed["money"] === "string" ? parsed["money"] : "";
    const createdAtMs = typeof parsed["createdAtMs"] === "number" ? parsed["createdAtMs"] : 0;
    if (
      orderId.length < 12 ||
      (planCode !== "pro_quarterly" &&
        planCode !== "pro_annual" &&
        planCode !== "pro_lifetime_early" &&
        planCode !== "pro_lifetime_regular") ||
      money.length === 0 ||
      createdAtMs <= 0 ||
      nowMs - createdAtMs > RECENT_ORDER_TTL_MS
    ) {
      return null;
    }
    return { orderId, planCode, money, createdAtMs };
  } catch {
    return null;
  }
}

export async function createZpayCheckout(
  planCode: LicensePlanCode,
  base: string | null,
): Promise<ZpayCheckoutOutcome> {
  if (base === null) return { kind: "offline" };
  let response: Response;
  try {
    response = await fetch(`${base}/v1/checkout/zpay`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ planCode, channel: "alipay" }),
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

  if (
    payload["ok"] === true &&
    typeof payload["orderId"] === "string" &&
    typeof payload["money"] === "string" &&
    typeof payload["amountFen"] === "number" &&
    typeof payload["expiresAtMs"] === "number" &&
    isRecord(payload["submitForm"])
  ) {
    const form = payload["submitForm"];
    const action = typeof form["action"] === "string" ? form["action"].trim() : "";
    const method = form["method"];
    const fieldsRaw = form["fields"];
    if (!action.startsWith("https://") || method !== "POST" || !isRecord(fieldsRaw)) {
      return { kind: "unavailable" };
    }
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(fieldsRaw)) {
      if (typeof v === "string") fields[k] = v;
    }
    return {
      kind: "ok",
      orderId: payload["orderId"],
      planCode,
      amountFen: payload["amountFen"],
      money: payload["money"],
      expiresAtMs: payload["expiresAtMs"],
      submitForm: { action, method: "POST", fields },
    };
  }

  const errorCode = asCheckoutError(payload["errorCode"] ?? payload["code"]);
  if (errorCode !== null) {
    return { kind: "rejected", errorCode };
  }
  return { kind: "unavailable" };
}

export function submitZpayPostForm(submitForm: ZpaySubmitForm): boolean {
  if (typeof document === "undefined") return false;
  if (!submitForm.action.startsWith("https://") || submitForm.method !== "POST") {
    return false;
  }
  const form = document.createElement("form");
  form.method = "POST";
  form.action = submitForm.action;
  form.style.display = "none";
  for (const [name, value] of Object.entries(submitForm.fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  form.remove();
  return true;
}
