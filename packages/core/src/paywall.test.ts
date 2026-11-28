import { describe, expect, it } from "vitest";
import {
  FREE_ALLOWED_CATEGORIES,
  FREE_MAX_SITES,
  LICENSE_OFFLINE_GRACE_MS,
  PRO_TRIAL_DAYS,
  PRO_TRIAL_MS,
  RULE_CATEGORIES,
  effectiveCategoriesForTier,
  effectiveSitesForTier,
  isPaidLicenseEntitled,
  isTrialActive,
  resolveLicenseLifecycle,
  trialDaysRemaining,
} from "./index";

describe("v1.5 paywall contracts", () => {
  it("evaluates 7-day Pro trial state and remaining days accurately", () => {
    const start = Date.parse("2026-11-28T00:00:00.000Z");
    const ends = start + PRO_TRIAL_MS;
    expect(PRO_TRIAL_DAYS).toBe(7);
    expect(isTrialActive(ends, start)).toBe(true);
    expect(trialDaysRemaining(ends, start)).toBe(7);
    expect(trialDaysRemaining(ends, start + 6 * 24 * 60 * 60 * 1000 + 1)).toBe(1);
    expect(isTrialActive(ends, ends)).toBe(false);
    expect(trialDaysRemaining(ends, ends)).toBe(0);
    expect(isTrialActive(null, start)).toBe(false);
    expect(isTrialActive(undefined, start)).toBe(false);
  });

  it("caps Free sites at 2 and Free scenes at home while preserving Pro access", () => {
    const sites = [
      "bilibili",
      "youtube",
      "zhihu",
      "x",
      "xiaohongshu",
      "douyin",
      "reddit",
      "instagram",
      "linkedin",
      "tiktok",
    ] as const;
    expect(FREE_MAX_SITES).toBe(2);
    expect(FREE_ALLOWED_CATEGORIES).toEqual(["home"]);

    expect(effectiveSitesForTier(sites, "free")).toEqual(["bilibili", "youtube"]);
    expect(effectiveSitesForTier(sites, "pro")).toEqual([...sites]);
    expect(effectiveSitesForTier(sites, "pro_ai")).toEqual([...sites]);

    expect(effectiveCategoriesForTier(RULE_CATEGORIES, "free")).toEqual(["home"]);
    expect(effectiveCategoriesForTier(["search", "sidebar"], "free")).toEqual([]);
    expect(effectiveCategoriesForTier(RULE_CATEGORIES, "pro")).toEqual(RULE_CATEGORIES);
  });

  it("evaluates license lifecycle across buyout, active subscription, 3-day grace, expiry, and revocation", () => {
    const now = Date.parse("2026-11-28T00:00:00.000Z");
    const expiresAtMs = now + 10_000;

    expect(resolveLicenseLifecycle({ tier: "pro", expiresAtMs: null, revoked: false }, now)).toBe("active");
    expect(isPaidLicenseEntitled({ tier: "pro", expiresAtMs: null, revoked: false }, now)).toBe(true);

    expect(resolveLicenseLifecycle({ tier: "pro", expiresAtMs, revoked: false }, now)).toBe("active");
    expect(isPaidLicenseEntitled({ tier: "pro", expiresAtMs, revoked: false }, now)).toBe(true);

    expect(resolveLicenseLifecycle({ tier: "pro", expiresAtMs, revoked: false }, expiresAtMs)).toBe("grace_period");
    expect(isPaidLicenseEntitled({ tier: "pro", expiresAtMs, revoked: false }, expiresAtMs)).toBe(true);
    expect(
      resolveLicenseLifecycle({ tier: "pro", expiresAtMs, revoked: false }, expiresAtMs + LICENSE_OFFLINE_GRACE_MS - 1),
    ).toBe("grace_period");

    expect(
      resolveLicenseLifecycle({ tier: "pro", expiresAtMs, revoked: false }, expiresAtMs + LICENSE_OFFLINE_GRACE_MS),
    ).toBe("expired");
    expect(
      isPaidLicenseEntitled({ tier: "pro", expiresAtMs, revoked: false }, expiresAtMs + LICENSE_OFFLINE_GRACE_MS),
    ).toBe(false);

    expect(resolveLicenseLifecycle({ tier: "pro", expiresAtMs: null, revoked: true }, now)).toBe("revoked");
    expect(isPaidLicenseEntitled({ tier: "pro", expiresAtMs: null, revoked: true }, now)).toBe(false);
    expect(resolveLicenseLifecycle({ tier: "free", expiresAtMs: null, revoked: false }, now)).toBe("expired");
    expect(isPaidLicenseEntitled({ tier: "free", expiresAtMs: null, revoked: false }, now)).toBe(false);
  });
});
