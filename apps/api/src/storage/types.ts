import type { LicenseRegion, LicenseTier, RulesManifest } from "@aegis/core";
import type { CnUpgradeErrorCode, GlobalUpgradeErrorCode } from "../domain/upgrade";

export type LicenseOffer = "none" | "early_bird" | "regular" | "v25";

export interface LicenseRecord {
  licenseKey: string;
  tier: LicenseTier;
  region: LicenseRegion;
  offer: LicenseOffer;
  /** Set on the first successful device activation. Null until then. */
  activatedAtMs: number | null;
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
  kind: "leak" | "false_positive" | "ux_suggestion";
  site: "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu" | "douyin" | "other";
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
  | { ok: false; errorCode: "INVALID_LICENSE" };

export type UnbindDeviceResult =
  | { ok: true; unbindsRemaining: number }
  | { ok: false; errorCode: "UNKNOWN_DEVICE" }
  | { ok: false; errorCode: "UNBIND_QUOTA_EXCEEDED"; unbindsRemaining: 0 };

export type CnUpgradeResult =
  | { ok: true; tier: "pro_ai" }
  | { ok: false; errorCode: CnUpgradeErrorCode };

export type GlobalUpgradeResult =
  | { ok: true; tier: "pro_ai"; idempotent: boolean }
  | { ok: false; errorCode: GlobalUpgradeErrorCode };

export interface MianbaoduoOrderRecord {
  orderId: string;
  licenseKey: string;
  amountFen: number;
  productName: string;
  redeemedAtMs: number;
}

export type RedeemMianbaoduoResult =
  | { ok: true; licenseKey: string; idempotent: boolean }
  | { ok: false; errorCode: "OUT_OF_STOCK" };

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

  upgradeGlobalLicense(licenseKey: string): Promise<GlobalUpgradeResult>;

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

  redeemMianbaoduoOrder(input: {
    orderId: string;
    amountFen: number;
    productName: string;
    nowMs: number;
  }): Promise<RedeemMianbaoduoResult>;
}
