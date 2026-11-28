import { LICENSE_UNBIND_REQUEST_KEYS } from "@aegis/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { zhModals } from "../copy/zhModals";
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
    expect(zhModals.unbind.rejected).toEqual({
      INVALID_LICENSE: "没找到这个激活码，请检查有没有写错或多了空格。",
      REGION_MISMATCH: "激活码的购买地区和你选的不一样，切换一下地区再试。",
      UNKNOWN_DEVICE: "没找到这台旧设备，可能之前已经解绑过了。",
      UNBIND_QUOTA_EXCEEDED: "每 30 天最多自助解绑 3 次，本月次数已经用完了。",
    });
  });
});
