import { describe, expect, it } from "vitest";
import {
  KEYS,
  WEBHOOK_SECRET,
  deviceHash,
  harness,
  hmacHex,
  lemonBody,
  postJson,
  seedCatalog,
  send,
} from "./test/harness";

async function signed(
  app: ReturnType<typeof harness>["app"],
  raw: string,
  secret = WEBHOOK_SECRET,
  signature?: string,
) {
  const header = signature ?? await hmacHex(secret, raw);
  const response = await app.request("/v1/webhooks/lemonsqueezy", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Signature": header,
    },
    body: raw,
  });
  const text = await response.text();
  let body: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      body = {};
      for (const [key, value] of Object.entries(parsed)) body[key] = value;
    }
  } catch {
    body = null;
  }
  return { status: response.status, text, body };
}

describe("POST /v1/webhooks/lemonsqueezy", () => {
  it("rejects a missing, invalid, or mismatched signature", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    const raw = lemonBody({ licenseKey: KEYS.globalPro });

    const missing = await app.request("/v1/webhooks/lemonsqueezy", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: raw,
    });
    expect(missing.status).toBe(401);

    const wrong = await signed(app, raw, WEBHOOK_SECRET, await hmacHex("other-secret", raw));
    expect(wrong.status).toBe(401);
    expect(wrong.body).toEqual({ ok: false, errorCode: "INVALID_SIGNATURE" });

    const tampered = await signed(app, `${raw} `, WEBHOOK_SECRET, await hmacHex(WEBHOOK_SECRET, raw));
    expect(tampered.status).toBe(401);
    expect(tampered.text).not.toContain("person@example.com");
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.globalPro)?.tier).toBe("pro");
  });

  it("fails closed when the webhook secret is not configured", async () => {
    const { app, storage } = harness("");
    await seedCatalog(storage);
    const raw = lemonBody({ licenseKey: KEYS.globalPro });
    const response = await signed(app, raw);
    expect(response.status).toBe(401);
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.globalPro)?.tier).toBe("pro");
  });

  it("upgrades an activated overseas pro key and ignores a replay", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    await postJson(app, "/v1/license/activate", {
      licenseKey: KEYS.globalPro,
      anonymousDeviceHash: deviceHash(1),
      region: "global",
      deviceLabel: "Laptop",
    });
    const raw = lemonBody({ licenseKey: KEYS.globalPro });
    const paid = await signed(app, raw, WEBHOOK_SECRET, `sha256=${await hmacHex(WEBHOOK_SECRET, raw)}`);
    expect(paid.status).toBe(200);
    expect(paid.body).toEqual({
      ok: true,
      tier: "pro_ai",
      region: "global",
      proPlusDiscountEligible: true,
      idempotent: false,
    });
    expect(paid.text).not.toContain("person@example.com");
    expect(paid.text).not.toContain("Private Person");
    expect(JSON.stringify(storage.inspect())).not.toContain("person@example.com");
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.globalPro)?.tier).toBe("pro_ai");

    const replay = await signed(app, raw);
    expect(replay.status).toBe(200);
    expect(replay.body).toMatchObject({ tier: "pro_ai", idempotent: true, proPlusDiscountEligible: true });

    const eligibility = await send(app, `/v1/license/pro-plus-eligibility?licenseKey=${KEYS.globalPro}`);
    expect(eligibility.body).toMatchObject({
      tier: "pro_ai",
      proPlusDiscountEligible: true,
      annualPriceUsd: 14.5,
      listPriceUsd: 29,
    });
  });

  it("does not elevate a CN key, an idle global key, or a non-$10 order", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    await postJson(app, "/v1/license/activate", {
      licenseKey: KEYS.cnPro,
      anonymousDeviceHash: deviceHash(1),
      region: "cn",
    });

    const domestic = await signed(app, lemonBody({ licenseKey: KEYS.cnPro }));
    expect(domestic.status).toBe(409);
    expect(domestic.body).toEqual({ ok: false, errorCode: "REGION_MISMATCH" });
    expect(domestic.text).not.toContain("person@example.com");
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.cnPro)?.tier).toBe("pro");

    const idle = await signed(app, lemonBody({ licenseKey: KEYS.globalIdle }));
    expect(idle.status).toBe(409);
    expect(idle.body).toEqual({ ok: false, errorCode: "LICENSE_NOT_ACTIVATED" });
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.globalIdle)?.tier).toBe("pro");

    for (const raw of [
      lemonBody({ licenseKey: KEYS.globalPro, total: 1900 }),
      lemonBody({ licenseKey: KEYS.globalPro, currency: "EUR" }),
      lemonBody({ licenseKey: KEYS.globalPro, status: "pending" }),
      lemonBody({ licenseKey: KEYS.globalPro, eventName: "order_refunded" }),
    ]) {
      const response = await signed(app, raw);
      expect(response.status).toBe(422);
      expect(response.body).toEqual({ ok: false, errorCode: "UNSUPPORTED_ORDER" });
      expect(response.text).not.toContain("person@example.com");
    }
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.globalPro)?.tier).toBe("pro");
  });

  it("treats an already pro_ai global key as an idempotent success", async () => {
    const { app, storage } = harness();
    await seedCatalog(storage);
    const response = await signed(app, lemonBody({ licenseKey: KEYS.globalAi }));
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      tier: "pro_ai",
      idempotent: true,
      proPlusDiscountEligible: true,
    });
    expect(response.text).not.toContain("person@example.com");
  });
});
