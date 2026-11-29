import type {
  LicensePlanCode,
  LicenseRegion,
  LicenseTier,
  RulesManifest,
} from "@aegis/core";
import type { CnUpgradeErrorCode } from "../domain/upgrade";

export type LicenseOffer = "none" | "early_bird" | "regular" | "v25";
export type LicenseSource = "manual" | "zpay" | "creem";

export interface LicenseRecord {
  licenseKey: string;
  tier: LicenseTier;
  region: LicenseRegion;
  offer: LicenseOffer;
  /** Set on the first successful device activation. Null until then. */
  activatedAtMs: number | null;
  planCode?: LicensePlanCode;
  expiresAtMs?: number | null;
  revokedAtMs?: number | null;
  source?: LicenseSource;
}

export interface CreemOrderRecord {
  orderId: string;
  checkoutId: string;
  subscriptionId: string | null;
  productId: string;
  planCode: LicensePlanCode;
  licenseKey: string;
  status: "active" | "expired" | "revoked";
  createdAtMs: number;
  updatedAtMs: number;
}

export interface TopUpRecord {
  code: string;
  region: "cn";
  redeemed: boolean;
  redeemedByLicenseKey: string | null;
  redeemedAtMs: number | null;
}

/** Safe to return from HTTP. No hash, no timestamp finer than a calendar day. */
export interface MaskedDeviceRecord {
  deviceId: string;
  label: string;
  lastActiveDate: string;
}

export interface PauseRecord {
  ruleId: string;
  ruleVersion: string;
  dayBucket: string;
  recordedAtMs: number;
}

export interface CircuitRecord {
  ruleId: string;
  ruleVersion: string;
  trippedAtMs: number;
}

export type RecordTempPauseResult =
  | { ok: true; uniqueCount: number; degraded: boolean }
  | { ok: false; errorCode: "RATE_LIMITED" };

export interface UserFeedbackRecord {
  id: string;
  kind: "leak" | "false_positive" | "ux_suggestion" | "uninstall";
  site:
    | "bilibili"
    | "youtube"
    | "zhihu"
    | "x"
    | "xiaohongshu"
    | "douyin"
    | "reddit"
    | "instagram"
    | "linkedin"
    | "tiktok"
    | "other";
  route: string;
  message: string;
  extensionVersion: string;
  clientSurface: "extension" | "web";
  createdAtMs: number;
}

export type RecordUserFeedbackResult =
  | { ok: true; id: string }
  | { ok: false; errorCode: "RATE_LIMITED" };

export type ActivateDeviceResult =
  | { ok: true; device: MaskedDeviceRecord }
  | { ok: false; errorCode: "DEVICE_LIMIT_REACHED"; devices: readonly MaskedDeviceRecord[] }
  | { ok: false; errorCode: "INVALID_LICENSE" }
  | { ok: false; errorCode: "LICENSE_REVOKED" }
  | { ok: false; errorCode: "LICENSE_EXPIRED" };

export type LicenseStatusResult =
  | {
      ok: true;
      valid: boolean;
      tier: LicenseTier;
      region: LicenseRegion;
      planCode: LicensePlanCode;
      expiresAtMs: number | null;
      revoked: boolean;
      deviceActive: boolean;
    }
  | { ok: false; errorCode: "INVALID_LICENSE" | "REGION_MISMATCH" };

export type UnbindDeviceResult =
  | { ok: true; unbindsRemaining: number }
  | { ok: false; errorCode: "UNKNOWN_DEVICE" }
  | { ok: false; errorCode: "UNBIND_QUOTA_EXCEEDED"; unbindsRemaining: 0 };

export type CnUpgradeResult =
  | { ok: true; tier: "pro_ai" }
  | { ok: false; errorCode: CnUpgradeErrorCode };

export interface ZpayOrderRecord {
  outTradeNo: string;
  tradeNo: string | null;
  channel: "alipay" | "wxpay";
  planCode: LicensePlanCode;
  amountFen: number;
  money: string;
  productName: string;
  status: "pending" | "paid" | "refunded" | "expired";
  issuedLicenseKey: string | null;
  createdAtMs: number;
  paidAtMs: number | null;
  expiresAtMs: number;
}

export type CreateZpayOrderResult =
  | { ok: true; order: ZpayOrderRecord }
  | { ok: false; errorCode: "RATE_LIMITED" };

export type FulfillZpayOrderResult =
  | {
      ok: true;
      licenseKey: string;
      planCode: LicensePlanCode;
      expiresAtMs: number | null;
      outTradeNo: string;
      idempotent: boolean;
    }
  | { ok: false; errorCode: "ORDER_NOT_FOUND" | "LICENSE_REVOKED" };

/**
 * Persistence port. HTTP handlers depend on this, not on KV or D1.
 * Pause rows store rule identity and the anonymous day bucket only.
 */
export interface Storage {
  getManifest(): Promise<RulesManifest>;
  putManifest(manifest: RulesManifest): Promise<void>;

  recordTempPause(input: {
    ruleId: string;
    ruleVersion: string;
    dayBucket: string;
    nowMs: number;
    /** SHA-256(dailySalt + clientIp + ruleId + ruleVersion). Never a raw IP. */
    voterHash: string;
    /** SHA-256(dailySalt + clientIp). Never a raw IP. */
    ipHash: string;
  }): Promise<RecordTempPauseResult>;
  listDegraded(): Promise<readonly CircuitRecord[]>;
  listPauseRecords(): Promise<readonly PauseRecord[]>;

  getLicense(licenseKey: string): Promise<LicenseRecord | null>;
  putLicense(record: LicenseRecord): Promise<void>;
  getTopUp(code: string): Promise<TopUpRecord | null>;
  putTopUp(record: TopUpRecord): Promise<void>;

  activateDevice(input: {
    licenseKey: string;
    anonymousDeviceHash: string;
    label: string;
    nowMs: number;
  }): Promise<ActivateDeviceResult>;

  getLicenseStatus(input: {
    licenseKey: string;
    anonymousDeviceHash: string;
    region: LicenseRegion;
    nowMs: number;
  }): Promise<LicenseStatusResult>;

  unbindDevice(input: {
    licenseKey: string;
    deviceId: string;
    nowMs: number;
  }): Promise<UnbindDeviceResult>;

  redeemCnTopUp(input: {
    licenseKey: string;
    topUpCode: string;
    nowMs: number;
  }): Promise<CnUpgradeResult>;

  recordUserFeedback(input: {
    kind: UserFeedbackRecord["kind"];
    site: UserFeedbackRecord["site"];
    route: string;
    message: string;
    extensionVersion: string;
    clientSurface: UserFeedbackRecord["clientSurface"];
    ipHash: string;
    nowMs: number;
  }): Promise<RecordUserFeedbackResult>;

  createZpayOrder(input: {
    outTradeNo: string;
    channel: "alipay" | "wxpay";
    planCode: LicensePlanCode;
    amountFen: number;
    money: string;
    productName: string;
    ipHash: string;
    nowMs: number;
    expiresAtMs: number;
  }): Promise<CreateZpayOrderResult>;

  getZpayOrder(orderOrTradeNo: string): Promise<ZpayOrderRecord | null>;

  fulfillZpayOrder(input: {
    outTradeNo: string;
    tradeNo: string | null;
    licenseKey: string;
    offer: LicenseOffer;
    expiresAtMs: number | null;
    nowMs: number;
  }): Promise<FulfillZpayOrderResult>;

  claimCreemWebhookEvent(input: {
    eventId: string;
    eventType: string;
    nowMs: number;
  }): Promise<boolean>;

  upsertCreemCheckout(input: {
    orderId: string;
    checkoutId: string;
    subscriptionId: string | null;
    productId: string;
    planCode: LicensePlanCode;
    offer: LicenseOffer;
    licenseKeys: readonly string[];
    expiresAtMs: number | null;
    nowMs: number;
  }): Promise<{ keysSynced: number }>;

  updateCreemSubscription(input: {
    subscriptionId: string;
    action: "paid" | "canceled" | "expired";
    expiresAtMs: number | null;
    nowMs: number;
  }): Promise<{ updated: number }>;

  revokeCreemOrder(input: {
    orderId: string | null;
    checkoutId: string | null;
    subscriptionId: string | null;
    nowMs: number;
  }): Promise<{ revoked: number }>;

  findCreemOrdersByCheckout(checkoutId: string): Promise<readonly CreemOrderRecord[]>;
}
