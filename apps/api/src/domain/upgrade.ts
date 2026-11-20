import type { LicenseRecord, TopUpRecord } from "../storage/types";

export type CnUpgradeErrorCode =
  | "INVALID_LICENSE"
  | "LICENSE_NOT_PRO"
  | "REGION_MISMATCH"
  | "LICENSE_NOT_ACTIVATED"
  | "ALREADY_UPGRADED"
  | "INVALID_TOP_UP"
  | "TOP_UP_ALREADY_REDEEMED";

export type GlobalUpgradeErrorCode =
  | "INVALID_LICENSE"
  | "LICENSE_NOT_PRO"
  | "REGION_MISMATCH"
  | "LICENSE_NOT_ACTIVATED";

export type CnUpgradeDecision =
  | { ok: true; license: LicenseRecord; topUp: TopUpRecord }
  | { ok: false; errorCode: CnUpgradeErrorCode };

export type GlobalUpgradeDecision =
  | { ok: true; kind: "upgrade"; license: LicenseRecord }
  | { ok: true; kind: "idempotent" }
  | { ok: false; errorCode: GlobalUpgradeErrorCode };

/**
 * Domestic ¥40 top-up. Failure leaves the code unspent.
 * Region is checked before activation so a global key is rejected cleanly.
 */
export function decideCnUpgrade(
  license: LicenseRecord | null,
  topUp: TopUpRecord | null,
): CnUpgradeDecision {
  if (!license) return { ok: false, errorCode: "INVALID_LICENSE" };
  if (license.region !== "cn") return { ok: false, errorCode: "REGION_MISMATCH" };
  switch (license.tier) {
    case "pro_ai":
      return { ok: false, errorCode: "ALREADY_UPGRADED" };
    case "free":
      return { ok: false, errorCode: "LICENSE_NOT_PRO" };
    case "pro":
      break;
    default: {
      const exhaustive: never = license.tier;
      return exhaustive;
    }
  }
  if (license.activatedAtMs === null) {
    return { ok: false, errorCode: "LICENSE_NOT_ACTIVATED" };
  }
  if (!topUp) return { ok: false, errorCode: "INVALID_TOP_UP" };
  if (topUp.redeemed) return { ok: false, errorCode: "TOP_UP_ALREADY_REDEEMED" };
  return { ok: true, license, topUp };
}

/** Overseas $10 Lemon Squeezy upgrade. Already-`pro_ai` keys succeed again. */
export function decideGlobalUpgrade(license: LicenseRecord | null): GlobalUpgradeDecision {
  if (!license) return { ok: false, errorCode: "INVALID_LICENSE" };
  if (license.region !== "global") return { ok: false, errorCode: "REGION_MISMATCH" };
  switch (license.tier) {
    case "free":
      return { ok: false, errorCode: "LICENSE_NOT_PRO" };
    case "pro_ai":
      return { ok: true, kind: "idempotent" };
    case "pro":
      if (license.activatedAtMs === null) {
        return { ok: false, errorCode: "LICENSE_NOT_ACTIVATED" };
      }
      return { ok: true, kind: "upgrade", license };
    default: {
      const exhaustive: never = license.tier;
      return exhaustive;
    }
  }
}
