import { LICENSE_UNBIND_REQUEST_KEYS } from "@aegis/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { landingFor } from "../copy/landing";
import { submitUnbind, type WebUnbindRequest } from "./unbind";

const body: WebUnbindRequest = {
  licenseKey: "AEGIS-CN-PRO-0001",
  deviceId: `dev_${"ab".repeat(16)}`,
  region: "cn",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("submitUnbind", () => {
  it("sends the strict unbind body and maps each license error", async () => {
    const seen: unknown[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
      seen.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ ok: false, errorCode: "INVALID_LICENSE" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    }));

    const missing = await submitUnbind(body, "https://api.example");
    expect(seen[0]).toEqual(body);
    expect(Object.keys(body).sort()).toEqual([...LICENSE_UNBIND_REQUEST_KEYS].sort());
    expect(missing).toEqual({ kind: "rejected", errorCode: "INVALID_LICENSE" });

    const cases = [
      {
        payload: { ok: false, errorCode: "REGION_MISMATCH" },
        expected: { kind: "rejected", errorCode: "REGION_MISMATCH" },
      },
      {
        payload: { ok: false, errorCode: "UNKNOWN_DEVICE" },
        expected: { kind: "rejected", errorCode: "UNKNOWN_DEVICE" },
      },
      {
        payload: { ok: false, errorCode: "UNBIND_QUOTA_EXCEEDED", unbindsRemaining: 0 },
        expected: { kind: "rejected", errorCode: "UNBIND_QUOTA_EXCEEDED", unbindsRemaining: 0 },
      },
    ];
    for (const entry of cases) {
      vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(entry.payload), {
        status: 200,
        headers: { "content-type": "application/json" },
      })));
      expect(await submitUnbind(body, "https://api.example")).toEqual(entry.expected);
    }
  });

  it("leaves an unrecognized body unchanged", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      ok: false,
      errorCode: "INVALID_CODE",
    }), { status: 404 })));
    expect(await submitUnbind(body, "https://api.example")).toEqual({ kind: "unavailable" });
  });

  it("shows the four unbind results in plain language", () => {
    expect(landingFor("zh-CN").unbind.rejected).toEqual({
      INVALID_LICENSE: "没有找到这枚授权码，请检查是否输入正确。",
      REGION_MISMATCH: "授权码地区与当前选择不一致，请切换后重试。",
      UNKNOWN_DEVICE: "没有找到这台已绑定设备，可能已被解绑。",
      UNBIND_QUOTA_EXCEEDED: "30 天内最多自助解绑 3 次，本月额度已用完。",
    });
  });
});
