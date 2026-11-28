import { describe, expect, it } from "vitest";
import { DAY_MS } from "./domain/time";
import {
  CREEM_PRODUCTS,
  T0,
  WEBHOOK_SECRET,
  creemWebhookBody,
  deviceHash,
  harness,
  hmacHex,
  postJson,
} from "./test/harness";

async function signedCreem(
  app: ReturnType<typeof harness>["app"],
  raw: string,
  secret = WEBHOOK_SECRET,
  signature?: string,
) {
  const header = signature ?? (await hmacHex(secret, raw));
  const response = await app.request("/v1/webhooks/creem", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "creem-signature": header,
    },
    body: raw,
  });
  const text = await response.text();
  let body: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    body = null;
  }
  return { status: response.status, text, body };
}

describe("POST /v1/webhooks/creem & license lifecycle", () => {
  it("fails closed without secret and rejects invalid or tampered signatures", async () => {
    const noSecret = harness("");
    const raw = creemWebhookBody({
      id: "evt_no_secret",
      eventType: "checkout.completed",
      object: {
        id: "chk_001",
        product_id: CREEM_PRODUCTS.lifetimeEarly,
        order: { id: "ord_001" },
        license_keys: [{ key: "CREEM-KEY-0001-AAAA" }],
      },
    });
    const closed = await signedCreem(noSecret.app, raw);
    expect(closed.status).toBe(503);
    expect(closed.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const { app, storage } = harness();
    const missingSig = await app.request("/v1/webhooks/creem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: raw,
    });
    expect(missingSig.status).toBe(401);

    const badSig = await signedCreem(app, raw, WEBHOOK_SECRET, await hmacHex("wrong-secret", raw));
    expect(badSig.status).toBe(401);
    expect(badSig.body).toEqual({ ok: false, errorCode: "INVALID_SIGNATURE" });

    const tampered = await signedCreem(app, `${raw} `, WEBHOOK_SECRET, await hmacHex(WEBHOOK_SECRET, raw));
    expect(tampered.status).toBe(401);
    expect(storage.inspect().licenses).toHaveLength(0);
  });

  it("rejects mode=test events in production unless explicitly allowed, and rejects unknown products", async () => {
    const { app, storage } = harness(WEBHOOK_SECRET, true, { environment: "production" });
    const testEvent = creemWebhookBody({
      id: "evt_test_in_prod",
      mode: "test",
      eventType: "checkout.completed",
      object: {
        id: "chk_test_1",
        product_id: CREEM_PRODUCTS.lifetimeEarly,
        order: { id: "ord_test_1" },
        license_keys: [{ key: "CREEM-TEST-0001-AAAA" }],
      },
    });
    const rejectedTest = await signedCreem(app, testEvent);
    expect(rejectedTest.status).toBe(422);
    expect(rejectedTest.body).toEqual({ ok: false, errorCode: "TEST_EVENT_REJECTED" });
    expect(storage.inspect().licenses).toHaveLength(0);

    const unknownProduct = creemWebhookBody({
      id: "evt_unknown_prod",
      mode: "live",
      eventType: "checkout.completed",
      object: {
        id: "chk_unknown",
        product_id: "prod_unrelated_cheap_item",
        order: { id: "ord_unknown" },
        license_keys: [{ key: "CREEM-UNKN-0001-AAAA" }],
      },
    });
    const rejectedProd = await signedCreem(app, unknownProduct);
    expect(rejectedProd.status).toBe(422);
    expect(rejectedProd.body).toEqual({ ok: false, errorCode: "UNSUPPORTED_PRODUCT" });
    expect(storage.inspect().creemEventIds).toHaveLength(0);
  });

  it("syncs multi-unit buyout checkout without storing PII, supports replay idempotency, and activates devices", async () => {
    const { app, storage } = harness();
    const raw = creemWebhookBody({
      id: "evt_buyout_multi",
      eventType: "checkout.completed",
      object: {
        id: "chk_buyout_1",
        product: { id: CREEM_PRODUCTS.lifetimeEarly },
        order: { id: "ord_buyout_1" },
        customer: {
          id: "cus_secret",
          email: "buyer@secret.example",
          name: "Secret Buyer",
        },
        license_keys: [
          { key: "CREEM-BUYOUT-0001" },
          { key: "CREEM-BUYOUT-0002" },
        ],
      },
    });

    const first = await signedCreem(app, raw);
    expect(first.status).toBe(200);
    expect(first.body).toEqual({
      ok: true,
      handled: "checkout.completed",
      keysSynced: 2,
      idempotent: false,
    });
    expect(first.text).not.toContain("buyer@secret.example");
    expect(JSON.stringify(storage.inspect())).not.toContain("buyer@secret.example");
    expect(JSON.stringify(storage.inspect())).not.toContain("Secret Buyer");

    const replay = await signedCreem(app, raw);
    expect(replay.status).toBe(200);
    expect(replay.body).toEqual({
      ok: true,
      handled: "checkout.completed",
      idempotent: true,
    });

    const act1 = await postJson(app, "/v1/license/activate", {
      licenseKey: "CREEM-BUYOUT-0001",
      anonymousDeviceHash: deviceHash(1),
      deviceLabel: "Edge · Windows",
      region: "global",
    });
    expect(act1.status).toBe(200);
    expect(act1.body).toMatchObject({
      ok: true,
      tier: "pro",
      region: "global",
      planCode: "pro_lifetime_early",
      expiresAtMs: null,
      proPlusDiscountEligible: true,
    });

    const act2 = await postJson(app, "/v1/license/activate", {
      licenseKey: "CREEM-BUYOUT-0002",
      anonymousDeviceHash: deviceHash(2),
      deviceLabel: "Chrome · macOS",
      region: "global",
    });
    expect(act2.status).toBe(200);
    expect(act2.body).toMatchObject({
      ok: true,
      planCode: "pro_lifetime_early",
      expiresAtMs: null,
    });
  });

  it("handles subscription creation, monotonic renewal, expiration, status checks, and unbind detection", async () => {
    const { app, clock, storage } = harness();
    const initialEnd = T0 + 365 * DAY_MS;
    const created = await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_sub_init",
        eventType: "checkout.completed",
        object: {
          id: "chk_sub_1",
          product_id: CREEM_PRODUCTS.annual,
          order: { id: "ord_sub_1" },
          subscription: "sub_annual_001",
          current_period_end_date: new Date(initialEnd).toISOString(),
          license_key: { key: "CREEM-ANNUAL-0001" },
        },
      }),
    );
    expect(created.status).toBe(200);

    const act = await postJson(app, "/v1/license/activate", {
      licenseKey: "CREEM-ANNUAL-0001",
      anonymousDeviceHash: deviceHash(10),
      deviceLabel: "Chrome · Windows",
      region: "global",
    });
    expect(act.status).toBe(200);
    expect(act.body).toMatchObject({
      ok: true,
      planCode: "pro_annual",
      expiresAtMs: initialEnd,
    });
    const deviceId = String(act.body?.["deviceId"]);

    // Renewal extends monotonically
    const renewedEnd = initialEnd + 365 * DAY_MS;
    const renewed = await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_sub_renew",
        eventType: "subscription.paid",
        object: {
          id: "sub_annual_001",
          current_period_end_date: new Date(renewedEnd).toISOString(),
        },
      }),
    );
    expect(renewed.status).toBe(200);
    expect(renewed.body).toMatchObject({ ok: true, updated: 1 });

    // Out-of-order older renewal does not shorten expiresAtMs
    const staleRenew = await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_sub_stale_renew",
        eventType: "subscription.paid",
        object: {
          id: "sub_annual_001",
          current_period_end_date: new Date(initialEnd).toISOString(),
        },
      }),
    );
    expect(staleRenew.status).toBe(200);
    expect(
      storage.inspect().licenses.find((l) => l.licenseKey === "CREEM-ANNUAL-0001")?.expiresAtMs,
    ).toBe(renewedEnd);

    const statusOk = await postJson(app, "/v1/license/status", {
      licenseKey: "CREEM-ANNUAL-0001",
      anonymousDeviceHash: deviceHash(10),
      region: "global",
    });
    expect(statusOk.status).toBe(200);
    expect(statusOk.body).toEqual({
      ok: true,
      valid: true,
      tier: "pro",
      region: "global",
      planCode: "pro_annual",
      expiresAtMs: renewedEnd,
      revoked: false,
      deviceActive: true,
    });

    // Unbinding sets deviceActive=false on status check
    await postJson(app, "/v1/license/unbind", {
      licenseKey: "CREEM-ANNUAL-0001",
      deviceId,
      region: "global",
    });
    const statusUnbound = await postJson(app, "/v1/license/status", {
      licenseKey: "CREEM-ANNUAL-0001",
      anonymousDeviceHash: deviceHash(10),
      region: "global",
    });
    expect(statusUnbound.status).toBe(200);
    expect(statusUnbound.body).toMatchObject({
      valid: true,
      deviceActive: false,
    });

    // Subscription expiration rejects new activation with 403 LICENSE_EXPIRED
    clock.ms = T0 + 10 * DAY_MS;
    const expiredEvt = await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_sub_expired",
        eventType: "subscription.expired",
        object: {
          id: "sub_annual_001",
        },
      }),
    );
    expect(expiredEvt.status).toBe(200);

    const actExpired = await postJson(app, "/v1/license/activate", {
      licenseKey: "CREEM-ANNUAL-0001",
      anonymousDeviceHash: deviceHash(11),
      region: "global",
    });
    expect(actExpired.status).toBe(403);
    expect(actExpired.body).toEqual({ ok: false, errorCode: "LICENSE_EXPIRED" });
  });

  it("revokes license permanently on refund/dispute and refuses resurrection", async () => {
    const { app } = harness();
    await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_buy_rev",
        eventType: "checkout.completed",
        object: {
          id: "chk_rev_1",
          product_id: CREEM_PRODUCTS.quarterly,
          order: { id: "ord_rev_1" },
          subscription: "sub_rev_1",
          license_keys: [{ key: "CREEM-REV-00001" }],
        },
      }),
    );

    const refund = await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_refund_1",
        eventType: "refund.created",
        object: {
          id: "ref_1",
          order: { id: "ord_rev_1" },
        },
      }),
    );
    expect(refund.status).toBe(200);
    expect(refund.body).toMatchObject({ ok: true, revoked: 1 });

    // Attempted late checkout replay with a different event id cannot un-revoke
    await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_buy_rev_late",
        eventType: "checkout.completed",
        object: {
          id: "chk_rev_1",
          product_id: CREEM_PRODUCTS.quarterly,
          order: { id: "ord_rev_1" },
          subscription: "sub_rev_1",
          license_keys: [{ key: "CREEM-REV-00001" }],
        },
      }),
    );

    const actRevoked = await postJson(app, "/v1/license/activate", {
      licenseKey: "CREEM-REV-00001",
      anonymousDeviceHash: deviceHash(20),
      region: "global",
    });
    expect(actRevoked.status).toBe(403);
    expect(actRevoked.body).toEqual({ ok: false, errorCode: "LICENSE_REVOKED" });

    const statusRevoked = await postJson(app, "/v1/license/status", {
      licenseKey: "CREEM-REV-00001",
      anonymousDeviceHash: deviceHash(20),
      region: "global",
    });
    expect(statusRevoked.status).toBe(200);
    expect(statusRevoked.body).toMatchObject({
      ok: true,
      valid: false,
      revoked: true,
    });

    // Unknown events are ignored cleanly with 200
    const unknown = await signedCreem(
      app,
      creemWebhookBody({
        id: "evt_unknown_kind",
        eventType: "customer.updated",
        object: { id: "cus_1" },
      }),
    );
    expect(unknown.status).toBe(200);
    expect(unknown.body).toEqual({ ok: true, ignored: true });
  });

  it("supports /v1/redeem/creem from D1 cache and upstream Creem checkout lookup", async () => {
    const fetchMock: typeof fetch = async (input) => {
      expect(String(input)).toContain("/v1/checkouts?checkout_id=chk_upstream_99");
      return new Response(
        JSON.stringify({
          id: "chk_upstream_99",
          status: "completed",
          mode: "live",
          product: CREEM_PRODUCTS.lifetimeEarly,
          order: { id: "ord_upstream_99", status: "paid" },
          license_keys: [{ key: "CREEM-UPSTREAM-99" }],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };
    const { app } = harness(WEBHOOK_SECRET, true, {
      creemApiKey: "creem_api_key_test",
      creemFetch: fetchMock,
    });

    const first = await postJson(app, "/v1/redeem/creem", {
      checkoutId: "chk_upstream_99",
    });
    expect(first.status).toBe(200);
    expect(first.body).toEqual({
      ok: true,
      licenseKey: "CREEM-UPSTREAM-99",
      licenseKeys: ["CREEM-UPSTREAM-99"],
      planCode: "pro_lifetime_early",
      expiresAtMs: null,
      region: "global",
      idempotent: false,
    });

    const cached = await postJson(app, "/v1/redeem/creem", {
      checkoutId: "chk_upstream_99",
    });
    expect(cached.status).toBe(200);
    expect(cached.body).toMatchObject({
      ok: true,
      licenseKey: "CREEM-UPSTREAM-99",
      idempotent: true,
    });
  });
});
