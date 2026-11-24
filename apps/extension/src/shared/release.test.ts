import { monthlyPassAllowance } from "@aegis/core";
import { describe, expect, it } from "vitest";
import { createPersisted, withLocalCapabilities, type Persisted } from "./model";
import { capabilityTier, isPublicBeta } from "./release";
import { apiBaseUrl, webBaseUrl } from "./endpoints";

describe("public beta release gate", () => {
  it("opens local capabilities without rewriting the stored license tier", () => {
    const state = createPersisted(Date.parse("2026-11-20T03:00:00.000Z"), "UTC");
    expect(isPublicBeta(undefined)).toBe(false);
    expect(capabilityTier("free", undefined)).toBe("free");
    expect(capabilityTier("pro_ai", "public_beta")).toBe("pro_ai");
    expect(withLocalCapabilities(state, undefined).focus.tier).toBe("free");

    const lifted = withLocalCapabilities(state, "public_beta");
    expect(lifted.focus.tier).toBe("pro");
    expect(lifted.license.tier).toBe("free");
    expect(lifted.focus.lock.passesRemaining).toBe(monthlyPassAllowance("pro"));
    expect(capabilityTier(lifted.license.tier, "public_beta")).toBe("pro");

    const spent = {
      ...lifted,
      focus: {
        ...lifted.focus,
        lock: { ...lifted.focus.lock, passesRemaining: 0 },
      },
    };
    expect(withLocalCapabilities(spent, "public_beta").focus.lock.passesRemaining).toBe(0);
  });

  it("reads an older license record into the current device fields", () => {
    const state = createPersisted(Date.parse("2026-11-20T03:00:00.000Z"), "UTC");
    const legacy = {
      ...state,
      license: {
        tier: "pro",
        region: "cn",
        proPlusHalfPrice: true,
        proPlusSyncEnabled: false,
        devices: [{ alias: "旧电脑", lastActiveDate: "2026-11-01", current: true }],
        unbindsRemaining: 2,
        lastError: "",
      },
    } as unknown as Persisted;
    const next = withLocalCapabilities(legacy, undefined);
    expect(next.license.licenseKey).toBe("");
    expect(next.license.proPlusDiscountEligible).toBe(true);
    expect(next.license.tier).toBe("pro");
    expect(next.license.devices).toEqual([
      { deviceId: "", label: "旧电脑", lastActiveDate: "2026-11-01", current: true },
    ]);
    expect(next.license).not.toHaveProperty("proPlusHalfPrice");
    expect(next.license.devices[0]).not.toHaveProperty("alias");
  });

  it("reads API and site origins from build-time values", () => {
    expect(apiBaseUrl(undefined)).toBe("https://api.exscind.app");
    expect(apiBaseUrl("https://aegis-api.example.workers.dev/")).toBe("https://aegis-api.example.workers.dev");
    expect(webBaseUrl(undefined)).toBe("");
    expect(webBaseUrl("https://exscind.pages.dev/")).toBe("https://exscind.pages.dev");
  });
});
