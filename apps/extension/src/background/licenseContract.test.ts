import {
  LICENSE_ACTIVATE_REQUEST_KEYS,
  LICENSE_OFFLINE_GRACE_MS,
  LICENSE_STATUS_REQUEST_KEYS,
  LICENSE_UNBIND_REQUEST_KEYS,
} from "@aegis/core";
import { describe, expect, it } from "vitest";
import { handleCommand, browserDeviceLabel } from "./commands";
import {
  createPersisted,
  effectiveTierForState,
  licenseLifecycleForState,
  mirrorFromState,
  type Persisted,
} from "../shared/model";
import type { ExtRequest } from "../shared/messages";

const NOW = Date.parse("2026-11-24T03:00:00.000Z");
const HASH = "ab".repeat(32);
const DEVICE_ID = `dev_${"cd".repeat(16)}`;
const OTHER_ID = `dev_${"ef".repeat(16)}`;

function stateWith(patch: Partial<Persisted["license"]> = {}): Persisted {
  const state = createPersisted(NOW, "UTC");
  return {
    ...state,
    deviceHash: HASH,
    license: { ...state.license, region: "cn", ...patch },
  };
}

function fetchImpl(responseBody: unknown): {
  fetch: typeof globalThis.fetch;
  calls: Array<{ url: string; body: Record<string, unknown> }>;
} {
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
  const client: typeof globalThis.fetch = async (input, init) => {
    calls.push({
      url: String(input),
      body: JSON.parse(String(init?.body)) as Record<string, unknown>,
    });
    return new Response(JSON.stringify(responseBody), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
  return { fetch: client, calls };
}

async function run(state: Persisted, command: ExtRequest, responseBody: unknown) {
  const client = fetchImpl(responseBody);
  const outcome = await handleCommand(state, command, {
    nowMs: NOW,
    online: true,
    fetchImpl: client.fetch,
  });
  return { outcome, calls: client.calls };
}

describe("license request contract", () => {
  it("posts an activate body that matches the strict schema keys", async () => {
    const { outcome, calls } = await run(
      stateWith(),
      { type: "activate-license", code: " AEGIS-CN-PRO-0001 ", region: "cn" },
      {
        ok: true,
        tier: "pro",
        region: "cn",
        proPlusDiscountEligible: true,
        deviceId: DEVICE_ID,
        label: "Chrome · Windows",
        lastActiveDate: "2026-11-24",
        unbindsRemaining: 3,
      },
    );
    expect(calls).toHaveLength(1);
    const body = calls[0]?.body;
    expect(body).toBeDefined();
    expect(Object.keys(body ?? {}).sort()).toEqual([...LICENSE_ACTIVATE_REQUEST_KEYS].sort());
    expect(body).toEqual({
      licenseKey: "AEGIS-CN-PRO-0001",
      anonymousDeviceHash: HASH,
      deviceLabel: browserDeviceLabel(undefined, navigator.userAgent),
      region: "cn",
    });
    expect(body).not.toHaveProperty("code");
    expect(body).not.toHaveProperty("deviceHash");
    expect(outcome.state.license.licenseKey).toBe("AEGIS-CN-PRO-0001");
    expect(outcome.state.license.proPlusDiscountEligible).toBe(true);
    expect(outcome.state.license.devices).toEqual([
      {
        deviceId: DEVICE_ID,
        label: "Chrome · Windows",
        lastActiveDate: "2026-11-24",
        current: true,
      },
    ]);
  });

  it("keeps the saved license when the code is rejected, and stores it when the device list is full", async () => {
    const kept = await run(
      stateWith({ licenseKey: "" }),
      { type: "activate-license", code: "AEGIS-NO-SUCH-01", region: "cn" },
      { ok: false, errorCode: "INVALID_LICENSE" },
    );
    expect(kept.outcome.error).toBe("没有找到这个激活码，请核对有没有输错。");
    expect(kept.outcome.state.license.licenseKey).toBe("");
    expect(kept.outcome.state.license.tier).toBe("free");

    const blocked = await run(
      stateWith(),
      { type: "activate-license", code: "AEGIS-CN-PRO-0001", region: "cn" },
      {
        ok: false,
        errorCode: "DEVICE_LIMIT_REACHED",
        devices: [{ deviceId: OTHER_ID, label: "旧电脑", lastActiveDate: "2026-11-01" }],
        unbindsRemaining: 1,
      },
    );
    expect(blocked.outcome.error).toBe("这个激活码已经绑定 3 台设备了，请先移出一台旧设备再激活。");
    expect(blocked.outcome.state.license.licenseKey).toBe("AEGIS-CN-PRO-0001");
    expect(blocked.outcome.state.license.unbindsRemaining).toBe(1);
    expect(blocked.outcome.state.license.devices.map((device) => device.deviceId)).toContain(OTHER_ID);
  });

  it("posts an unbind body that matches the strict schema keys and maps each error", async () => {
    const ready = stateWith({
      licenseKey: "AEGIS-CN-PRO-0001",
      region: "global",
      devices: [
        { deviceId: DEVICE_ID, label: "本机", lastActiveDate: "2026-11-24", current: true },
        { deviceId: OTHER_ID, label: "旧电脑", lastActiveDate: "2026-11-01", current: false },
      ],
    });
    const ok = await run(ready, { type: "unbind-device", deviceId: OTHER_ID }, {
      ok: true,
      unbindsRemaining: 2,
    });
    expect(Object.keys(ok.calls[0]?.body ?? {}).sort()).toEqual([...LICENSE_UNBIND_REQUEST_KEYS].sort());
    expect(ok.calls[0]?.body).toEqual({
      licenseKey: "AEGIS-CN-PRO-0001",
      deviceId: OTHER_ID,
      region: "global",
    });
    expect(ok.calls[0]?.body).not.toHaveProperty("deviceAlias");
    expect(ok.calls[0]?.body).not.toHaveProperty("code");
    expect(ok.outcome.state.license.devices.map((device) => device.deviceId)).toEqual([DEVICE_ID]);
    expect(ok.outcome.state.license.unbindsRemaining).toBe(2);

    const cases = [
      ["INVALID_LICENSE", "没有找到这个激活码，请检查有没有输错。"],
      ["REGION_MISMATCH", "这个激活码与所选地区不一致，请切换地区后再试。"],
      ["UNKNOWN_DEVICE", "没有找到这台已绑定设备，可能之前已经解绑过了。"],
      ["UNBIND_QUOTA_EXCEEDED", "每 30 天最多可以换绑 3 台设备，本月次数已经用完了。"],
    ] as const;
    for (const [errorCode, message] of cases) {
      const result = await run(ready, { type: "unbind-device", deviceId: OTHER_ID }, {
        ok: false,
        errorCode,
        ...(errorCode === "UNBIND_QUOTA_EXCEEDED" ? { unbindsRemaining: 0 } : {}),
      });
      expect(result.outcome.error).toBe(message);
      expect(Object.keys(result.calls[0]?.body ?? {}).sort()).toEqual([...LICENSE_UNBIND_REQUEST_KEYS].sort());
    }

    const unknown = await run(ready, { type: "unbind-device", deviceId: OTHER_ID }, {
      ok: false,
      errorCode: "UNKNOWN_DEVICE",
    });
    expect(unknown.outcome.state.license.devices.map((device) => device.deviceId)).toEqual([DEVICE_ID]);

    const quota = await run(ready, { type: "unbind-device", deviceId: OTHER_ID }, {
      ok: false,
      errorCode: "UNBIND_QUOTA_EXCEEDED",
      unbindsRemaining: 0,
    });
    expect(quota.outcome.state.license.unbindsRemaining).toBe(0);
  });

  it("names this browser without sending a fingerprint as the label", () => {
    expect(browserDeviceLabel("win", "Mozilla/5.0 Chrome/120.0.0.0")).toBe("Chrome · Windows");
    expect(browserDeviceLabel("mac", "Mozilla/5.0 Edg/120.0.0.0 Chrome/120.0.0.0")).toBe("Edge · macOS");
    expect(browserDeviceLabel(undefined, "Mozilla/5.0")).toBe("Browser · Device");
  });

  it("maps LICENSE_REVOKED and LICENSE_EXPIRED on activation without unlocking pro", async () => {
    const revoked = await run(
      stateWith({ licenseKey: "" }),
      { type: "activate-license", code: "CREEM-REV-001", region: "global" },
      { ok: false, errorCode: "LICENSE_REVOKED" },
    );
    expect(revoked.outcome.error).toContain("停用");
    expect(revoked.outcome.state.license.tier).toBe("free");

    const expired = await run(
      stateWith({ licenseKey: "" }),
      { type: "activate-license", code: "CREEM-EXP-001", region: "global" },
      { ok: false, errorCode: "LICENSE_EXPIRED" },
    );
    expect(expired.outcome.error).toContain("已到期");
    expect(expired.outcome.state.license.tier).toBe("free");
  });

  it("stores planCode and expiresAtMs, enforces 3-day grace and monotonic clock, and refreshes cleanly", async () => {
    const dayMs = 24 * 60 * 60 * 1000;
    const exp = NOW + 30 * dayMs;
    const activated = await run(
      stateWith(),
      { type: "activate-license", code: "CREEM-SUB-001", region: "global" },
      {
        ok: true,
        tier: "pro",
        region: "global",
        planCode: "pro_annual",
        expiresAtMs: exp,
        proPlusDiscountEligible: true,
        deviceId: DEVICE_ID,
        label: "Chrome · Windows",
        lastActiveDate: "2026-11-24",
        unbindsRemaining: 3,
      },
    );
    const activeState = activated.outcome.state;
    expect(activeState.license.planCode).toBe("pro_annual");
    expect(activeState.license.expiresAtMs).toBe(exp);
    expect(licenseLifecycleForState(activeState, NOW)).toBe("active");
    expect(effectiveTierForState(activeState, NOW, "ga")).toBe("pro");

    // Inside 3-day offline grace period: still Pro
    expect(licenseLifecycleForState(activeState, exp + 1000)).toBe("grace_period");
    expect(effectiveTierForState(activeState, exp + 1000, "ga")).toBe("pro");

    // Past 3-day grace period + past 7-day trial: downgrades to free while keeping settings & ledger
    const expiredAt = exp + LICENSE_OFFLINE_GRACE_MS + 1;
    const expiredState = { ...activeState, trialEndsAtMs: NOW - 1 };
    expect(licenseLifecycleForState(expiredState, expiredAt)).toBe("expired");
    expect(effectiveTierForState(expiredState, expiredAt, "ga")).toBe("free");
    expect(mirrorFromState(expiredState, expiredAt).enabledSites).toHaveLength(2);
    expect(expiredState.settings.enabledSites).toHaveLength(10);

    // Monotonic clock guard prevents turning system clock back after seeing a later timestamp
    const seenLater: Persisted = {
      ...expiredState,
      license: { ...expiredState.license, lastSeenNowMs: expiredAt },
    };
    expect(effectiveTierForState(seenLater, NOW, "ga")).toBe("free");

    // Network failure on refresh never downgrades
    const offlineState: Persisted = {
      ...activeState,
      trialEndsAtMs: NOW - 1,
    };
    const networkFail = await handleCommand(
      offlineState,
      { type: "refresh-license" },
      {
        nowMs: NOW + 1000,
        online: false,
        fetchImpl: async () => {
          throw new Error("offline");
        },
      },
    );
    expect(networkFail.state.license.tier).toBe("pro");

    // Renewal extends expiresAtMs via refresh-license with strict request keys
    const extendedExp = exp + 365 * dayMs;
    const renewed = await run(
      offlineState,
      { type: "refresh-license" },
      {
        ok: true,
        valid: true,
        tier: "pro",
        region: "global",
        planCode: "pro_annual",
        expiresAtMs: extendedExp,
        revoked: false,
        deviceActive: true,
      },
    );
    expect(Object.keys(renewed.calls[0]?.body ?? {}).sort()).toEqual(
      [...LICENSE_STATUS_REQUEST_KEYS].sort(),
    );
    expect(renewed.outcome.state.license.expiresAtMs).toBe(extendedExp);
    expect(renewed.outcome.state.license.tier).toBe("pro");

    // Revocation downgrades immediately
    const revoked = await run(
      offlineState,
      { type: "refresh-license" },
      {
        ok: true,
        valid: false,
        tier: "pro",
        region: "global",
        planCode: "pro_annual",
        expiresAtMs: exp,
        revoked: true,
        deviceActive: true,
      },
    );
    expect(revoked.outcome.state.license.tier).toBe("free");
    expect(revoked.outcome.state.license.revoked).toBe(true);
    expect(effectiveTierForState(revoked.outcome.state, NOW, "ga")).toBe("free");

    // Remote unbind downgrades and clears local device list
    const unbound = await run(
      offlineState,
      { type: "refresh-license" },
      {
        ok: true,
        valid: true,
        tier: "pro",
        region: "global",
        planCode: "pro_annual",
        expiresAtMs: exp,
        revoked: false,
        deviceActive: false,
      },
    );
    expect(unbound.outcome.state.license.tier).toBe("free");
    expect(unbound.outcome.state.license.devices).toEqual([]);
  });
});
