import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { DAY_MS } from "./domain/time";
import { signZpayParams, type ZpayChannel } from "./domain/zpay";
import { MemoryStorage } from "./storage/memory";
import { T0, deviceHash, feedbackIp, postJson, send, stringField } from "./test/harness";

const TEST_PID = "2026112913411623";
const TEST_KEY = "zpay-test-secret-key-8899";

function zpayHarness(options?: {
  billingEnabled?: boolean;
  pid?: string;
  key?: string;
  channels?: readonly ZpayChannel[];
  zpayFetch?: typeof fetch;
}) {
  const storage = new MemoryStorage();
  const clock = { ms: T0 };
  const app = createApp({
    storage,
    now: () => clock.ms,
    billingEnabled: options?.billingEnabled ?? true,
    zpayPid: options?.pid ?? TEST_PID,
    zpayKey: options?.key ?? TEST_KEY,
    ...(options?.channels ? { zpayChannels: options.channels } : {}),
    ...(options?.zpayFetch ? { zpayFetch: options.zpayFetch } : {}),
  });
  return { storage, clock, app };
}

describe("ZPAY checkout, webhook, and order redemption", () => {
  it("closes /v1/checkout/zpay, /v1/redeem/zpay, and /v1/webhooks/zpay when billing is disabled", async () => {
    const { app } = zpayHarness({ billingEnabled: false });

    const preflight = await app.request("/v1/checkout/zpay", { method: "OPTIONS" });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("*");

    const checkout = await postJson(app, "/v1/checkout/zpay", {
      planCode: "pro_annual",
      channel: "alipay",
    });
    expect(checkout.status).toBe(503);
    expect(checkout.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const redeem = await postJson(app, "/v1/redeem/zpay", { orderId: "20261129120000123456789012" });
    expect(redeem.status).toBe(503);
    expect(redeem.body).toEqual({ code: "BILLING_NOT_ACTIVE" });

    const webhook = await send(app, "/v1/webhooks/zpay");
    expect(webhook.status).toBe(503);
  });

  it("validates checkout payload, channel allowlist, config, and IP rate limits", async () => {
    const { app: unconfigured } = zpayHarness({ key: "" });
    const missing = await postJson(unconfigured, "/v1/checkout/zpay", {
      planCode: "pro_annual",
      channel: "alipay",
    });
    expect(missing.status).toBe(503);
    expect(missing.body).toEqual({ ok: false, errorCode: "CHECKOUT_NOT_CONFIGURED" });

    const { app } = zpayHarness();
    const bad = await postJson(app, "/v1/checkout/zpay", { planCode: "bad", channel: "alipay" });
    expect(bad.status).toBe(400);
    expect(bad.body).toEqual({ ok: false, errorCode: "PAYLOAD_REJECTED" });

    const wxDisabled = await postJson(app, "/v1/checkout/zpay", {
      planCode: "pro_annual",
      channel: "wxpay",
    });
    expect(wxDisabled.status).toBe(422);
    expect(wxDisabled.body).toEqual({ ok: false, errorCode: "CHANNEL_UNAVAILABLE" });

    for (let i = 0; i < 10; i += 1) {
      const ok = await postJson(
        app,
        "/v1/checkout/zpay",
        { planCode: "pro_quarterly", channel: "alipay" },
        feedbackIp(1),
      );
      expect(ok.status).toBe(200);
    }
    const throttled = await postJson(
      app,
      "/v1/checkout/zpay",
      { planCode: "pro_quarterly", channel: "alipay" },
      feedbackIp(1),
    );
    expect(throttled.status).toBe(429);
    expect(throttled.body).toEqual({ ok: false, errorCode: "RATE_LIMITED" });
  });

  it("creates signed ZPAY forms, verifies notify_url callbacks, and activates issued CN licenses", async () => {
    const { app, storage } = zpayHarness();
    const created = await postJson(
      app,
      "/v1/checkout/zpay",
      { planCode: "pro_annual", channel: "alipay" },
      feedbackIp(2),
    );
    expect(created.status).toBe(200);
    const orderId = stringField(created.body, "orderId");
    expect(created.body?.["money"]).toBe("59.00");
    expect(created.body?.["amountFen"]).toBe(5900);

    const submitForm = created.body?.["submitForm"] as {
      action: string;
      method: string;
      fields: Record<string, string>;
    };
    expect(submitForm.action).toBe("https://zpayz.cn/submit.php");
    expect(submitForm.method).toBe("POST");
    expect(submitForm.fields["pid"]).toBe(TEST_PID);
    expect(submitForm.fields["notify_url"]).toBe("https://api.exscind.app/v1/webhooks/zpay");
    expect(submitForm.fields["return_url"]).toBe("https://exscind.app/redeem");
    expect(submitForm.fields["notify_url"]).not.toContain("?");
    expect(submitForm.fields["return_url"]).not.toContain("?");
    expect(submitForm.fields["money"]).toBe("59.00");

    const baseNotify: Record<string, string> = {
      pid: TEST_PID,
      name: submitForm.fields["name"]!,
      money: "59.00",
      out_trade_no: orderId,
      trade_no: "2026112999887766",
      param: "pro_annual",
      trade_status: "TRADE_SUCCESS",
      type: "alipay",
      sign_type: "MD5",
    };

    const badSig = await send(
      app,
      `/v1/webhooks/zpay?${new URLSearchParams({ ...baseNotify, sign: "0".repeat(32) }).toString()}`,
    );
    expect(badSig.status).toBe(401);
    expect(badSig.text).toBe("fail");

    const tamperedMoney = { ...baseNotify, money: "0.01" };
    const tamperedQuery = new URLSearchParams({
      ...tamperedMoney,
      sign: signZpayParams(tamperedMoney, TEST_KEY),
    }).toString();
    const mismatch = await send(app, `/v1/webhooks/zpay?${tamperedQuery}`);
    expect(mismatch.status).toBe(409);
    expect(mismatch.text).toBe("fail");

    const validQuery = new URLSearchParams({
      ...baseNotify,
      sign: signZpayParams(baseNotify, TEST_KEY),
    }).toString();
    const firstNotify = await send(app, `/v1/webhooks/zpay?${validQuery}`);
    expect(firstNotify.status).toBe(200);
    expect(firstNotify.text).toBe("success");

    const repeatNotify = await send(app, `/v1/webhooks/zpay?${validQuery}`);
    expect(repeatNotify.status).toBe(200);
    expect(repeatNotify.text).toBe("success");

    const orders = storage.inspect().zpayOrders;
    expect(orders).toHaveLength(1);
    const issuedKey = orders[0]?.issuedLicenseKey;
    expect(issuedKey).toMatch(/^EXSCIND-CN-/);

    const redeemed = await postJson(app, "/v1/redeem/zpay", { orderId });
    expect(redeemed.status).toBe(200);
    expect(redeemed.body).toEqual({
      ok: true,
      licenseKey: issuedKey,
      planCode: "pro_annual",
      expiresAtMs: T0 + 365 * DAY_MS,
      region: "cn",
      orderId,
      idempotent: true,
    });

    const redeemedByTradeNo = await postJson(app, "/v1/redeem/zpay", {
      orderId: "2026112999887766",
    });
    expect(redeemedByTradeNo.status).toBe(200);
    expect(redeemedByTradeNo.body?.["licenseKey"]).toBe(issuedKey);

    const activated = await postJson(app, "/v1/license/activate", {
      licenseKey: issuedKey,
      anonymousDeviceHash: deviceHash(7),
      deviceLabel: "Edge · Windows",
      region: "cn",
    });
    expect(activated.status).toBe(200);
    expect(activated.body?.["tier"]).toBe("pro");
    expect(activated.body?.["planCode"]).toBe("pro_annual");
    expect(activated.body?.["expiresAtMs"]).toBe(T0 + 365 * DAY_MS);
  });

  it("reconciles pending orders via ZPAY api.php on /v1/redeem/zpay and rejects unpaid/mismatched orders", async () => {
    let upstreamStatus = 0;
    let upstreamMoney = "99.00";
    const { app } = zpayHarness({
      zpayFetch: async (url) => {
        const parsed = new URL(String(url));
        expect(parsed.searchParams.get("act")).toBe("order");
        expect(parsed.searchParams.get("pid")).toBe(TEST_PID);
        expect(parsed.searchParams.get("key")).toBe(TEST_KEY);
        const outTradeNo = parsed.searchParams.get("out_trade_no");
        return new Response(
          JSON.stringify({
            code: 1,
            msg: "查询订单号成功！",
            trade_no: "2026112900001234",
            out_trade_no: outTradeNo,
            type: "alipay",
            pid: TEST_PID,
            money: upstreamMoney,
            status: upstreamStatus,
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      },
    });

    const missingOrder = await postJson(app, "/v1/redeem/zpay", {
      orderId: "20261129000000000000000000",
    });
    expect(missingOrder.status).toBe(404);
    expect(missingOrder.body).toEqual({ ok: false, errorCode: "ORDER_NOT_FOUND" });

    const created = await postJson(
      app,
      "/v1/checkout/zpay",
      { planCode: "pro_lifetime_early", channel: "alipay" },
      feedbackIp(3),
    );
    const orderId = stringField(created.body, "orderId");

    const unpaid = await postJson(app, "/v1/redeem/zpay", { orderId });
    expect(unpaid.status).toBe(409);
    expect(unpaid.body).toEqual({ ok: false, errorCode: "ORDER_NOT_PAID" });

    upstreamStatus = 1;
    upstreamMoney = "19.90";
    const mismatch = await postJson(app, "/v1/redeem/zpay", { orderId });
    expect(mismatch.status).toBe(409);
    expect(mismatch.body).toEqual({ ok: false, errorCode: "ORDER_MISMATCH" });

    upstreamMoney = "99.00";
    const first = await postJson(app, "/v1/redeem/zpay", { orderId });
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({
      ok: true,
      planCode: "pro_lifetime_early",
      expiresAtMs: null,
      region: "cn",
      orderId,
      idempotent: false,
    });
    const issuedKey = stringField(first.body, "licenseKey");

    const second = await postJson(app, "/v1/redeem/zpay", { orderId });
    expect(second.status).toBe(200);
    expect(second.body).toMatchObject({
      ok: true,
      licenseKey: issuedKey,
      idempotent: true,
    });
  });
});
