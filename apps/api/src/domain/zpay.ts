import type { LicensePlanCode } from "@aegis/core";
import type { LicenseOffer } from "../storage/types";
import { md5Hex } from "./md5";
import { timingSafeEqualString } from "./signature";

export type ZpayChannel = "alipay" | "wxpay";

export interface ZpayPlanSpec {
  readonly planCode: LicensePlanCode;
  readonly offer: LicenseOffer;
  readonly amountFen: number;
  readonly money: string;
  readonly productName: string;
  readonly durationDays: number | null;
}

export interface ZpayOrderQueryResult {
  readonly found: boolean;
  readonly paid: boolean;
  readonly outTradeNo: string | null;
  readonly tradeNo: string | null;
  readonly moneyFen: number | null;
  readonly channel: string | null;
  readonly pid: string | null;
}

export const ZPAY_ORDER_TTL_MS = 30 * 60 * 1000;
export const ZPAY_CHECKOUT_WINDOW_MS = 60 * 1000;
export const ZPAY_CHECKOUT_LIMIT_PER_WINDOW = 10;

const LICENSE_KEY_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const ZPAY_CATALOG: Record<LicensePlanCode, ZpayPlanSpec> = {
  pro_quarterly: {
    planCode: "pro_quarterly",
    offer: "regular",
    amountFen: 1990,
    money: "19.90",
    productName: "Exscind Focus 剔刃 Pro 季卡（90天软件授权）",
    durationDays: 90,
  },
  pro_annual: {
    planCode: "pro_annual",
    offer: "regular",
    amountFen: 5900,
    money: "59.00",
    productName: "Exscind Focus 剔刃 Pro 年付（365天软件授权）",
    durationDays: 365,
  },
  pro_lifetime_early: {
    planCode: "pro_lifetime_early",
    offer: "early_bird",
    amountFen: 9900,
    money: "99.00",
    productName: "Exscind Focus 剔刃 Pro V1.x 早鸟买断授权",
    durationDays: null,
  },
  pro_lifetime_regular: {
    planCode: "pro_lifetime_regular",
    offer: "regular",
    amountFen: 14900,
    money: "149.00",
    productName: "Exscind Focus 剔刃 Pro V1.x 买断授权",
    durationDays: null,
  },
};

export function parseEnabledZpayChannels(raw: string | undefined): readonly ZpayChannel[] {
  if (!raw) return ["alipay"];
  const channels: ZpayChannel[] = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim().toLowerCase();
    if ((trimmed === "alipay" || trimmed === "wxpay") && !channels.includes(trimmed)) {
      channels.push(trimmed);
    }
  }
  return channels.length > 0 ? channels : ["alipay"];
}

/**
 * ZPAY MD5 sign string:
 * Sort non-empty keys (excluding `sign` and `sign_type`) by ASCII order,
 * join as `k=v&...` without URL-encoding values.
 */
export function buildZpaySignString(params: Record<string, string | undefined | null>): string {
  const keys = Object.keys(params)
    .filter((key) => {
      if (key === "sign" || key === "sign_type") return false;
      const val = params[key];
      return val !== undefined && val !== null && val !== "";
    })
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  return keys.map((key) => `${key}=${params[key]}`).join("&");
}

export function signZpayParams(
  params: Record<string, string | undefined | null>,
  key: string,
): string {
  return md5Hex(buildZpaySignString(params) + key);
}

export function verifyZpaySign(
  params: Record<string, string | undefined | null>,
  key: string,
): boolean {
  const provided = params["sign"]?.trim().toLowerCase() ?? "";
  if (!/^[0-9a-f]{32}$/.test(provided) || key.length === 0) return false;
  const expected = signZpayParams(params, key);
  return timingSafeEqualString(expected, provided);
}

/** Parses yuan amount string/number (up to 2 decimal places) into integer fen. */
export function parseMoneyFen(raw: unknown): number | null {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw <= 0) return null;
    return Math.round(raw * 100);
  }
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * 100);
}

/** Generates a 26-digit numeric merchant order ID (`YYYYMMDDHHmmss` + 12 random digits). */
export function newZpayOutTradeNo(nowMs: number): string {
  const d = new Date(nowMs);
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const prefix =
    String(d.getUTCFullYear()) +
    pad2(d.getUTCMonth() + 1) +
    pad2(d.getUTCDate()) +
    pad2(d.getUTCHours()) +
    pad2(d.getUTCMinutes()) +
    pad2(d.getUTCSeconds());

  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let suffix = "";
  for (const b of bytes) {
    suffix += String(b % 10);
  }
  return `${prefix}${suffix}`;
}

/** Generates an unambiguous 16-char CN Pro key: `EXSCIND-CN-XXXX-XXXX-XXXX-XXXX`. */
export function newCnLicenseKey(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const chars: string[] = [];
  for (const b of bytes) {
    chars.push(LICENSE_KEY_ALPHABET[b % LICENSE_KEY_ALPHABET.length]!);
  }
  const code = chars.join("");
  return `EXSCIND-CN-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}-${code.slice(12, 16)}`;
}

function asNonEmptyScalar(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Parses `GET https://zpayz.cn/api.php?act=order` JSON response. */
export function parseZpayOrderQueryPayload(payload: unknown): ZpayOrderQueryResult {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return {
      found: false,
      paid: false,
      outTradeNo: null,
      tradeNo: null,
      moneyFen: null,
      channel: null,
      pid: null,
    };
  }
  const record = payload as Record<string, unknown>;
  const code = record["code"];
  if (code !== 1 && code !== "1") {
    return {
      found: false,
      paid: false,
      outTradeNo: null,
      tradeNo: null,
      moneyFen: null,
      channel: null,
      pid: null,
    };
  }
  const status = record["status"];
  const paid = status === 1 || status === "1";
  return {
    found: true,
    paid,
    outTradeNo: asNonEmptyScalar(record["out_trade_no"]),
    tradeNo: asNonEmptyScalar(record["trade_no"]),
    moneyFen: parseMoneyFen(record["money"]),
    channel: asNonEmptyScalar(record["type"]),
    pid: asNonEmptyScalar(record["pid"]),
  };
}
