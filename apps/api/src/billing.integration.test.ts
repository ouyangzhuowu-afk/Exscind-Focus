import { describe, expect, it } from "vitest";
import { billingEnabledFromEnv } from "./env";
import { KEYS, deviceHash, harness, pauseBody, postJson, seedCatalog, send } from "./test/harness";

describe("public beta billing gate", () => {
  it("treats only the string true as billing enabled", () => {
    expect(billingEnabledFromEnv(undefined)).toBe(false);
    expect(billingEnabledFromEnv("false")).toBe(false);
    expect(billingEnabledFromEnv("true")).toBe(true);
  });

  it("closes license, redeem, and webhook routes with BILLING_NOT_ACTIVE", async () => {
    const { app, storage } = harness("test-webhook-secret", false);
    await seedCatalog(storage);
    const activate = await postJson(app, "/v1/license/activate", {
      licenseKey: KEYS.cnPro,
      anonymousDeviceHash: deviceHash(1),
      region: "cn",
      deviceLabel: "Laptop",
    });
    expect(activate.status).toBe(503);
    expect(activate.body).toEqual({ code: "BILLING_NOT_ACTIVE" });
    expect(storage.inspect().licenses.find((row) => row.licenseKey === KEYS.cnPro)?.activated).toBe(false);

    const status = await postJson(app, "/v1/license/status", {
      licenseKey: KEYS.cnPro,
      anonymousDeviceHash: deviceHash(1),
      region: "cn",
    });
    expect(status.status).toBe(503);
    expect(status.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const unbind = await postJson(app, "/v1/license/unbind", {
      licenseKey: KEYS.cnPro,
      deviceId: "dev_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      region: "cn",
    });
    expect(unbind.status).toBe(503);
    expect(unbind.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const eligibility = await send(app, `/v1/license/pro-plus-eligibility?licenseKey=${KEYS.cnPro}`);
    expect(eligibility.status).toBe(503);

    const checkoutZpay = await postJson(app, "/v1/checkout/zpay", {
      planCode: "pro_annual",
      channel: "alipay",
    });
    expect(checkoutZpay.status).toBe(503);
    expect(checkoutZpay.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const redeemZpay = await postJson(app, "/v1/redeem/zpay", {
      orderId: "20261129120000123456789012",
    });
    expect(redeemZpay.status).toBe(503);
    expect(redeemZpay.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const redeemCreem = await postJson(app, "/v1/redeem/creem", {
      checkoutId: "chk_1234567890",
    });
    expect(redeemCreem.status).toBe(503);
    expect(redeemCreem.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const webhook = await app.request("/v1/webhooks/creem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    expect(webhook.status).toBe(503);
    expect(await webhook.json()).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const manifest = await send(app, "/v1/rules/manifest.json");
    expect(manifest.status).toBe(200);

    const preflight = await app.request("/v1/license/activate", { method: "OPTIONS" });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("*");
    expect(preflight.headers.get("x-content-type-options")).toBe("nosniff");
    expect(preflight.headers.get("referrer-policy")).toBe("no-referrer");
    expect(preflight.headers.get("cache-control")).toBe("no-store");
    expect(preflight.headers.get("access-control-allow-methods")).toContain("POST");

    const closed = await app.request("/v1/license/activate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        licenseKey: KEYS.cnPro,
        anonymousDeviceHash: deviceHash(1),
        region: "cn",
      }),
    });
    expect(closed.status).toBe(503);
    expect(await closed.json()).toEqual({ code: "BILLING_NOT_ACTIVE" });
    expect(closed.headers.get("access-control-allow-origin")).toBe("*");
    expect(closed.headers.get("cache-control")).toBe("no-store");

    const webhookPreflight = await app.request("/v1/webhooks/creem", { method: "OPTIONS" });
    expect(webhookPreflight.status).toBe(503);
  });

  it("keeps manifest and temp-pause open, with the public CORS headers", async () => {
    const { app } = harness("test-webhook-secret", false);
    const manifest = await app.request("/v1/rules/manifest.json");
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("access-control-allow-origin")).toBe("*");
    expect(manifest.headers.get("x-content-type-options")).toBe("nosniff");
    expect(manifest.headers.get("referrer-policy")).toBe("no-referrer");

    const preflight = await app.request("/v1/feedback/temp-pause", { method: "OPTIONS" });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("*");
    expect(preflight.headers.get("access-control-allow-methods")).toContain("POST");

    const extra = await app.request("/v1/feedback/temp-pause", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(pauseBody({ note: "secret-extra" })),
    });
    expect(extra.status).toBe(400);
    expect(extra.headers.get("access-control-allow-origin")).toBe("*");
    expect(extra.headers.get("x-content-type-options")).toBe("nosniff");
    expect(extra.headers.get("referrer-policy")).toBe("no-referrer");
    expect(await extra.text()).not.toContain("secret-extra");

    const accepted = await app.request("/v1/feedback/temp-pause", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(pauseBody()),
    });
    expect(accepted.status).toBe(200);
    expect(accepted.headers.get("access-control-allow-origin")).toBe("*");
  });
});
