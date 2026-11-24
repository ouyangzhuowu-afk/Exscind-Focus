import {
  LICENSE_ACTIVATE_REQUEST_KEYS,
  LICENSE_UNBIND_REQUEST_KEYS,
} from "@aegis/core";
import { describe, expect, it } from "vitest";
import { handleCommand, browserDeviceLabel } from "./commands";
import { createPersisted, type Persisted } from "../shared/model";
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
    expect(kept.outcome.error).toBe("没有找到这枚授权码，请核对后重试。");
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
    expect(blocked.outcome.error).toBe("这枚授权码已绑定 3 台设备，请先解绑一台旧设备再激活。");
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
      ["INVALID_LICENSE", "没有找到这枚授权码，请检查是否输入正确。"],
      ["REGION_MISMATCH", "授权码地区与当前选择不一致，请切换后重试。"],
      ["UNKNOWN_DEVICE", "没有找到这台已绑定设备，可能已被解绑。"],
      ["UNBIND_QUOTA_EXCEEDED", "30 天内最多自助解绑 3 次，本月额度已用完。"],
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
});
