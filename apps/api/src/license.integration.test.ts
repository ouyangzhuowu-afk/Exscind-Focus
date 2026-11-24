import { LICENSE_ACTIVATE_REQUEST_KEYS, LICENSE_UNBIND_REQUEST_KEYS } from "@aegis/core";
import { describe, expect, it } from "vitest";
import { UNBIND_WINDOW_MS } from "./domain/time";
import { activateSchema, unbindSchema } from "./schemas";
import type { MaskedDeviceRecord } from "./storage/types";
import {
  KEYS,
  TOPUP,
  deviceHash,
  harness,
  postJson,
  seedCatalog,
  send,
  stringField,
} from "./test/harness";

function devicesOf(body: Record<string, unknown> | null): MaskedDeviceRecord[] {
  const value = body?.["devices"];
  if (!Array.isArray(value)) throw new Error("expected devices");
  const devices: MaskedDeviceRecord[] = [];
  for (const entry of value) {
    if (typeof entry !== "object" || entry === null) throw new Error("expected device");
    const record = entry as Record<string, unknown>;
    const deviceId = record["deviceId"];
    const label = record["label"];
    const lastActiveDate = record["lastActiveDate"];
    if (typeof deviceId !== "string" || typeof label !== "string" || typeof lastActiveDate !== "string") {
      throw new Error("expected masked device");
    }
    devices.push({ deviceId, label, lastActiveDate });
  }
  return devices;
}

async function activate(
  app: ReturnType<typeof harness>["app"],
  input: {
    licenseKey?: string;
    hash: string;
    label?: string;
    region?: "cn" | "global";
    extra?: Record<string, unknown>;
  },
) {
  return postJson(app, "/v1/license/activate", {
    licenseKey: input.licenseKey ?? KEYS.cnPro,
    anonymousDeviceHash: input.hash,
    region: input.region ?? "cn",
    ...(input.label !== undefined ? { deviceLabel: input.label } : {}),
    ...input.extra,
  });
}

describe("license activation, unbind, CN upgrade, and Pro+ eligibility", () => {
  it("activates pro and pro_ai buyouts with lifetime Pro+ eligibility", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    const pro = await activate(app, { hash: deviceHash(1), label: "Laptop" });
    expect(pro.status).toBe(200);
    expect(pro.body).toMatchObject({
      ok: true,
      tier: "pro",
      region: "cn",
      proPlusDiscountEligible: true,
      label: "Laptop",
      lastActiveDate: "2026-11-19",
    });
    expect(stringField(pro.body, "deviceId")).toMatch(/^dev_[0-9a-f]{32}$/);
    expect(pro.text).not.toContain(deviceHash(1));

    const early = await activate(app, {
      licenseKey: KEYS.cnEarly,
      hash: deviceHash(2),
      label: "Tablet",
    });
    expect(early.body).toMatchObject({
      tier: "pro",
      region: "cn",
      proPlusDiscountEligible: true,
    });

    const ai = await activate(app, {
      licenseKey: KEYS.globalAi,
      hash: deviceHash(3),
      region: "global",
      label: "Phone",
    });
    expect(ai.status).toBe(200);
    expect(ai.body).toMatchObject({
      tier: "pro_ai",
      region: "global",
      proPlusDiscountEligible: true,
    });
  });

  it("refreshes the same device instead of taking another slot", async () => {
    const { app, storage, clock } = harness();
    await seedCatalog(storage);
    const hash = deviceHash(10);
    const first = await activate(app, { hash, label: "Laptop" });
    const deviceId = stringField(first.body, "deviceId");
    clock.ms += 24 * 60 * 60 * 1000;
    const second = await activate(app, {
      hash: hash.toUpperCase(),
      label: "Laptop",
    });
    expect(second.status).toBe(200);
    expect(stringField(second.body, "deviceId")).toBe(deviceId);
    expect(second.body?.["lastActiveDate"]).toBe("2026-11-20");
    expect(storage.inspect().devices.filter((device) => device.active)).toHaveLength(1);
  });

  it("returns 409 and a masked device list when a fourth device activates", async () => {
    const { app, storage, clock } = harness();
    await seedCatalog(storage);
    const labels = ["Laptop", "Phone", "Tablet"];
    for (let index = 0; index < 3; index += 1) {
      const label = labels[index];
      if (!label) throw new Error("missing label");
      const hash = deviceHash(index + 1);
      const response = await activate(app, { hash, label });
      expect(response.status).toBe(200);
      clock.ms += 1;
    }
    const blocked = await activate(app, { hash: deviceHash(4), label: "Desk" });
    expect(blocked.status).toBe(409);
    expect(blocked.body?.["errorCode"]).toBe("DEVICE_LIMIT_REACHED");
    const devices = devicesOf(blocked.body);
    expect(devices.map((device) => device.label)).toEqual(labels);
    for (const device of devices) {
      expect(Object.keys(device).sort()).toEqual(["deviceId", "label", "lastActiveDate"]);
      expect(device.lastActiveDate).toBe("2026-11-19");
      expect(device.deviceId).toMatch(/^dev_[0-9a-f]{32}$/);
    }
    expect(blocked.text).not.toContain(deviceHash(1));
    expect(blocked.text).not.toContain(deviceHash(2));
    expect(blocked.text).not.toContain(deviceHash(3));
    expect(blocked.text).not.toContain(deviceHash(4));
    expect(blocked.text).not.toContain("anonymousDeviceHash");
    expect(storage.inspect().devices.filter((device) => device.active)).toHaveLength(3);
  });

  it("isolates cn and global licenses and rejects unknown, free, and dirty payloads", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    const mismatch = await activate(app, {
      licenseKey: KEYS.cnPro,
      hash: deviceHash(1),
      region: "global",
    });
    expect(mismatch.status).toBe(409);
    expect(mismatch.body).toEqual({ ok: false, errorCode: "REGION_MISMATCH" });
    expect(storage.inspect().devices).toEqual([]);

    const otherWay = await activate(app, {
      licenseKey: KEYS.globalPro,
      hash: deviceHash(2),
      region: "cn",
    });
    expect(otherWay.body).toEqual({ ok: false, errorCode: "REGION_MISMATCH" });

    const missing = await activate(app, { licenseKey: "AEGIS-NO-SUCH-01", hash: deviceHash(3) });
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ ok: false, errorCode: "INVALID_LICENSE" });

    const free = await activate(app, { licenseKey: KEYS.cnFree, hash: deviceHash(4) });
    expect(free.status).toBe(404);
    expect(free.body).toEqual({ ok: false, errorCode: "INVALID_LICENSE" });

    const dirty = await activate(app, {
      hash: deviceHash(5),
      extra: { fingerprint: "raw-fingerprint-secret.example", url: "https://secret.example/a" },
    });
    expect(dirty.status).toBe(400);
    expect(dirty.body).toEqual({ ok: false, errorCode: "PAYLOAD_REJECTED" });
    expect(dirty.text).not.toContain("secret.example");
    expect(dirty.text).not.toContain("raw-fingerprint");
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.cnPro)?.activated).toBe(false);
  });

  it("unbinds a device, frees the slot, and caps self-service unbinds at 3 per 30 days", async () => {
    const { app, storage, clock } = harness();
    await seedCatalog(storage);
    const ids: string[] = [];
    for (let index = 1; index <= 3; index += 1) {
      const response = await activate(app, { hash: deviceHash(index), label: `D${index}` });
      ids.push(stringField(response.body, "deviceId"));
    }
    const fourth = await activate(app, { hash: deviceHash(4), label: "D4" });
    expect(fourth.status).toBe(409);

    const removed = ids[0];
    if (!removed) throw new Error("missing device");
    const unbound = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: removed,
      region: "cn",
    });
    expect(unbound.status).toBe(200);
    expect(unbound.body).toEqual({ ok: true, unbindsRemaining: 2 });

    const replacement = await activate(app, { hash: deviceHash(4), label: "D4" });
    expect(replacement.status).toBe(200);

    const secondId = ids[1];
    const thirdId = ids[2];
    const replacementId = stringField(replacement.body, "deviceId");
    if (!secondId || !thirdId) throw new Error("missing device");
    expect((await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: secondId,
      region: "cn",
    })).body).toEqual({ ok: true, unbindsRemaining: 1 });
    expect((await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: thirdId,
      region: "cn",
    })).body).toEqual({ ok: true, unbindsRemaining: 0 });

    const blocked = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: replacementId,
      region: "cn",
    });
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      ok: false,
      errorCode: "UNBIND_QUOTA_EXCEEDED",
      unbindsRemaining: 0,
    });
    expect(storage.inspect().devices.find((device) => device.deviceId === replacementId)?.active).toBe(true);

    clock.ms += UNBIND_WINDOW_MS + 1;
    const restored = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: replacementId,
      region: "cn",
    });
    expect(restored.status).toBe(200);
    expect(restored.body).toEqual({ ok: true, unbindsRemaining: 2 });
  });

  it("does not spend unbind quota on a region mismatch or an unknown device", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    const created = await activate(app, { hash: deviceHash(1), label: "Laptop" });
    const deviceId = stringField(created.body, "deviceId");
    const mismatch = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId,
      region: "global",
    });
    expect(mismatch.status).toBe(409);
    expect(mismatch.body).toEqual({ ok: false, errorCode: "REGION_MISMATCH" });

    const unknown = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: `dev_${"ab".repeat(16)}`,
      region: "cn",
    });
    expect(unknown.status).toBe(404);
    expect(unknown.body).toEqual({ ok: false, errorCode: "UNKNOWN_DEVICE" });

    const unbound = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId,
      region: "cn",
    });
    expect(unbound.body).toEqual({ ok: true, unbindsRemaining: 2 });
    expect(storage.inspect().unbindCount).toBe(1);
  });

  it("upgrades an activated domestic pro license and keeps Pro+ eligibility", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    await activate(app, { licenseKey: KEYS.cnPro, hash: deviceHash(1), label: "Laptop" });
    const upgraded = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnPro,
      topUpCode: TOPUP.fresh,
      region: "cn",
    });
    expect(upgraded.status).toBe(200);
    expect(upgraded.body).toEqual({
      ok: true,
      tier: "pro_ai",
      region: "cn",
      proPlusDiscountEligible: true,
    });
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.cnPro)?.tier).toBe("pro_ai");
    expect(storage.inspect().topUps.find((row) => row.code === TOPUP.fresh)?.redeemed).toBe(true);

    const eligibility = await send(app, `/v1/license/pro-plus-eligibility?licenseKey=${KEYS.cnPro}`);
    expect(eligibility.body).toEqual({
      ok: true,
      tier: "pro_ai",
      proPlusDiscountEligible: true,
      lifetime: true,
      annualPriceUsd: 14.5,
      listPriceUsd: 29,
    });
  });

  it("rejects CN upgrade edge cases without spending the top-up code", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);

    const idle = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnIdle,
      topUpCode: TOPUP.fresh,
      region: "cn",
    });
    expect(idle.status).toBe(409);
    expect(idle.body).toEqual({ ok: false, errorCode: "LICENSE_NOT_ACTIVATED" });

    const global = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.globalPro,
      topUpCode: TOPUP.fresh,
      region: "cn",
    });
    expect(global.status).toBe(409);
    expect(global.body).toEqual({ ok: false, errorCode: "REGION_MISMATCH" });

    const wrongChannel = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnPro,
      topUpCode: TOPUP.fresh,
      region: "global",
    });
    expect(wrongChannel.status).toBe(409);
    expect(wrongChannel.body).toEqual({ ok: false, errorCode: "REGION_MISMATCH" });

    const free = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnFree,
      topUpCode: TOPUP.fresh,
      region: "cn",
    });
    expect(free.status).toBe(409);
    expect(free.body).toEqual({ ok: false, errorCode: "LICENSE_NOT_PRO" });

    const missing = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: "AEGIS-NO-SUCH-01",
      topUpCode: TOPUP.fresh,
      region: "cn",
    });
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ ok: false, errorCode: "INVALID_LICENSE" });

    expect(storage.inspect().topUps.find((row) => row.code === TOPUP.fresh)?.redeemed).toBe(false);
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.cnIdle)?.tier).toBe("pro");
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.globalPro)?.tier).toBe("pro");

    await activate(app, { licenseKey: KEYS.cnPro, hash: deviceHash(1) });
    const redeemed = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnPro,
      topUpCode: TOPUP.used,
      region: "cn",
    });
    expect(redeemed.status).toBe(409);
    expect(redeemed.body).toEqual({ ok: false, errorCode: "TOP_UP_ALREADY_REDEEMED" });
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.cnPro)?.tier).toBe("pro");

    const unknownCode = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnPro,
      topUpCode: "CN40-TOPUP-9999",
      region: "cn",
    });
    expect(unknownCode.status).toBe(404);
    expect(unknownCode.body).toEqual({ ok: false, errorCode: "INVALID_TOP_UP" });

    const already = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnAi,
      topUpCode: TOPUP.spare,
      region: "cn",
    });
    expect(already.status).toBe(409);
    expect(already.body).toEqual({ ok: false, errorCode: "ALREADY_UPGRADED" });
    expect(storage.inspect().topUps.find((row) => row.code === TOPUP.spare)?.redeemed).toBe(false);

    const dirty = await postJson(app, "/v1/license/upgrade-cn", {
      licenseKey: KEYS.cnPro,
      topUpCode: TOPUP.fresh,
      region: "cn",
      userId: "secret.example",
    });
    expect(dirty.status).toBe(400);
    expect(dirty.text).not.toContain("secret.example");
    expect(storage.inspect().topUps.find((row) => row.code === TOPUP.fresh)?.redeemed).toBe(false);
  });

  it("prices Pro+ at $14.5 for every pro and pro_ai buyout and $29 otherwise", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    for (const licenseKey of [KEYS.cnEarly, KEYS.cnPro, KEYS.globalPro, KEYS.globalAi, KEYS.cnAi]) {
      const response = await send(
        app,
        `/v1/license/pro-plus-eligibility?licenseKey=${licenseKey}`,
      );
      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        ok: true,
        proPlusDiscountEligible: true,
        lifetime: true,
        annualPriceUsd: 14.5,
        listPriceUsd: 29,
      });
    }

    const unknown = await send(app, "/v1/license/pro-plus-eligibility?licenseKey=AEGIS-NO-SUCH-01");
    expect(unknown.body).toEqual({
      ok: true,
      proPlusDiscountEligible: false,
      lifetime: false,
      annualPriceUsd: 29,
      listPriceUsd: 29,
    });

    const free = await send(app, `/v1/license/pro-plus-eligibility?licenseKey=${KEYS.cnFree}`);
    expect(free.body).toMatchObject({
      tier: "free",
      proPlusDiscountEligible: false,
      annualPriceUsd: 29,
      listPriceUsd: 29,
    });

    const leaked = await send(
      app,
      "/v1/license/pro-plus-eligibility?licenseKey=person@secret.example&fingerprint=raw",
    );
    expect(leaked.status).toBe(400);
    expect(leaked.text).not.toContain("secret.example");
    expect(leaked.text).not.toContain("fingerprint");
  });

  it("accepts the shared activate and unbind bodies and rejects the old field names", () => {
    const activateBody = {
      licenseKey: KEYS.cnPro,
      anonymousDeviceHash: deviceHash(1),
      deviceLabel: "Chrome · Windows",
      region: "cn" as const,
    };
    expect(Object.keys(activateBody).sort()).toEqual([...LICENSE_ACTIVATE_REQUEST_KEYS].sort());
    expect(activateSchema.safeParse(activateBody).success).toBe(true);
    expect(activateSchema.safeParse({
      licenseKey: activateBody.licenseKey,
      anonymousDeviceHash: activateBody.anonymousDeviceHash,
      region: activateBody.region,
    }).success).toBe(true);
    expect(activateSchema.safeParse({
      code: KEYS.cnPro,
      deviceHash: deviceHash(1),
      region: "cn",
    }).success).toBe(false);
    expect(activateSchema.safeParse({ ...activateBody, fingerprint: "raw" }).success).toBe(false);

    const unbindBody = {
      licenseKey: KEYS.cnPro,
      deviceId: `dev_${"ab".repeat(16)}`,
      region: "cn" as const,
    };
    expect(Object.keys(unbindBody).sort()).toEqual([...LICENSE_UNBIND_REQUEST_KEYS].sort());
    expect(unbindSchema.safeParse(unbindBody).success).toBe(true);
    expect(unbindSchema.safeParse({
      code: KEYS.cnPro,
      deviceAlias: "Laptop",
    }).success).toBe(false);
    expect(unbindSchema.safeParse({ ...unbindBody, alias: "Laptop" }).success).toBe(false);
  });

  it("answers license preflight and license JSON with the public CORS headers", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    const routes = [
      ["/v1/license/activate", "POST"],
      ["/v1/license/unbind", "POST"],
      ["/v1/license/upgrade-cn", "POST"],
      ["/v1/license/pro-plus-eligibility", "GET"],
    ] as const;
    for (const [path, method] of routes) {
      const preflight = await app.request(path, { method: "OPTIONS" });
      expect(preflight.status).toBe(204);
      expectLicenseCors(preflight.headers);
      expect(preflight.headers.get("access-control-allow-methods")).toContain(method);
      expect(preflight.headers.get("access-control-allow-headers")?.toLowerCase()).toContain("content-type");
    }

    const activated = await app.request("/v1/license/activate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        licenseKey: KEYS.cnPro,
        anonymousDeviceHash: deviceHash(1),
        deviceLabel: "Laptop",
        region: "cn",
      }),
    });
    expect(activated.status).toBe(200);
    expectLicenseCors(activated.headers);
    const body = await activated.json() as { ok?: boolean; deviceId?: string };
    expect(body.ok).toBe(true);

    const rejected = await app.request("/v1/license/unbind", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        licenseKey: KEYS.cnPro,
        deviceId: body.deviceId,
        region: "cn",
        alias: "Laptop",
      }),
    });
    expect(rejected.status).toBe(400);
    expect(await rejected.json()).toEqual({ ok: false, errorCode: "PAYLOAD_REJECTED" });
    expectLicenseCors(rejected.headers);
  });
});

function expectLicenseCors(headers: Headers): void {
  expect(headers.get("access-control-allow-origin")).toBe("*");
  expect(headers.get("x-content-type-options")).toBe("nosniff");
  expect(headers.get("referrer-policy")).toBe("no-referrer");
  expect(headers.get("cache-control")).toBe("no-store");
}
